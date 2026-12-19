import { describe, expect, it, vi } from "vitest";
import { EMAIL_PATTERN, emailError, MAX_LENGTH, messageError, MISSING_EMAIL, INVALID_EMAIL, MISSING_MESSAGE, validate, type Submission } from "../src/lib/contact-rules";
import { handleSubmission, SEND_FAILED, TOO_MANY, type Services } from "../src/server/contact";
import { composeEmail, headerValue, type Letter } from "../src/server/mail";
import { clientKey, RateLimiter, type Limits } from "../src/server/rate-limit";
import { contactSettings, positiveNumber } from "../src/server/settings";

class Clock {
  now = 1000;
  read = () => this.now;
}

const limiter = (clock: Clock, overrides: Partial<Limits> = {}, maxTracked = 100) =>
  new RateLimiter({ perClient: 2, perClientWindowSeconds: 60, global: 5, globalWindowSeconds: 60, ...overrides }, maxTracked, clock.read);

describe("rate limiter", () => {
  it("blocks a client until its tokens refill", () => {
    const clock = new Clock();
    const guard = limiter(clock);
    expect([guard.allow("1.1.1.1"), guard.allow("1.1.1.1"), guard.allow("1.1.1.1")]).toEqual([true, true, false]);
    expect(guard.allow("2.2.2.2")).toBe(true); // another client keeps its own budget
    clock.now += 30; // half a window refills one token
    expect(guard.allow("1.1.1.1")).toBe(true);
    expect(guard.allow("1.1.1.1")).toBe(false);
  });

  it("counts windows in seconds with the default clock", () => {
    vi.useFakeTimers({ toFake: ["performance"] });
    try {
      const guard = new RateLimiter({ perClient: 1, perClientWindowSeconds: 1, global: 100, globalWindowSeconds: 1 });
      expect([guard.allow("a"), guard.allow("a")]).toEqual([true, false]);
      vi.advanceTimersByTime(500);
      expect(guard.allow("a")).toBe(false);
      vi.advanceTimersByTime(500);
      expect(guard.allow("a")).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("caps total submissions across clients", () => {
    const guard = limiter(new Clock());
    const allowed = Array.from({ length: 8 }, (_, index) => guard.allow(`10.0.0.${index}`));
    expect(allowed).toEqual([...Array(5).fill(true), ...Array(3).fill(false)]);
  });

  it("refills the global bucket at limit per window", () => {
    const clock = new Clock();
    const guard = limiter(clock);
    for (let index = 0; index < 5; index++) expect(guard.allow(`c${index}`)).toBe(true);
    clock.now += 12; // 5 per 60 s refills one token every 12 s
    expect(guard.allow("x")).toBe(true);
    expect(guard.allow("y")).toBe(false);
  });

  it("does not let a rejected client spend the global budget", () => {
    const guard = limiter(new Clock(), { global: 3 });
    expect(guard.allow("a") && guard.allow("a")).toBe(true);
    for (let index = 0; index < 10; index++) expect(guard.allow("a")).toBe(false);
    expect(guard.allow("b")).toBe(true);
  });

  it("does not let a global rejection spend the client budget", () => {
    const clock = new Clock();
    const guard = limiter(clock, { global: 2, perClientWindowSeconds: 6000 });
    expect(guard.allow("a") && guard.allow("a")).toBe(true);
    expect(guard.allow("b")).toBe(false); // global budget exhausted
    clock.now += 60; // the global bucket refills; client buckets barely move
    expect(guard.allow("b") && guard.allow("b")).toBe(true);
  });

  it("bounds the number of tracked clients", () => {
    const guard = limiter(new Clock(), { global: 10_000 }, 3);
    for (let index = 0; index < 50; index++) guard.allow(`client-${index}`);
    expect(guard.trackedClients()).toBe(3);
  });

  it("evicts the least recently seen client", () => {
    const guard = limiter(new Clock(), { global: 10_000 }, 2);
    expect(guard.allow("a") && guard.allow("a")).toBe(true);
    guard.allow("b");
    expect(guard.allow("a")).toBe(false); // a is now the most recently seen
    guard.allow("c"); // evicts b, not the exhausted a
    expect(guard.allow("a")).toBe(false);
    expect(guard.allow("b") && guard.allow("b")).toBe(true); // b restarts with a full bucket
  });
});

describe("client key", () => {
  it("uses the socket peer and ignores a spoofable X-Forwarded-For", () => {
    expect(clientKey("203.0.113.9", "1.2.3.4", 0)).toBe("203.0.113.9");
  });

  it("takes the address appended by trusted proxies", () => {
    // One trusted proxy appended the real client as the right-most entry; anything left of
    // it is client-controlled.
    const forwarded = "6.6.6.6, 198.51.100.7";
    expect(clientKey("10.0.0.2", forwarded, 1)).toBe("198.51.100.7");
    expect(clientKey("10.0.0.2", forwarded, 2)).toBe("6.6.6.6");
    expect(clientKey("10.0.0.2", forwarded, 3)).toBe("10.0.0.2");
    expect(clientKey("", null, 0)).toBe("unknown");
  });
});

describe("settings", () => {
  it.each([["", 7], ["5", 5], ["1", 1], ["0", 7], ["-1", 7], ["abc", 7], ["inf", 7], ["Infinity", 7], ["1e309", 7]])(
    "reads %j as %d", (raw, expected) => expect(positiveNumber(raw, 7)).toBe(expected));

  it("falls back to working limits for non-finite values", () => {
    const { limits } = contactSettings({ CONTACT_RATE_PER_CLIENT: "inf", CONTACT_RATE_GLOBAL: "1e309" });
    expect([limits.perClient, limits.global]).toEqual([3, 30]);
    expect(new RateLimiter(limits).allow("client")).toBe(true);
  });

  it.each([["", 0], ["2", 2], ["x", 0], ["-1", 0]])("reads proxy hops %j as %d", (raw, expected) =>
    expect(contactSettings({ CONTACT_TRUSTED_PROXY_HOPS: raw }).trustedProxyHops).toBe(expected));

  it.each([["", 30], ["NaN", 30], ["1.5", 30], ["12", 12], ["0", 0], ["-4", 0]])("reads cooldown %j as %d", (raw, expected) =>
    expect(contactSettings({ CONTACT_SUBMISSION_COOLDOWN_SECONDS: raw }).cooldownSeconds).toBe(expected));

  it("sends from the configured sender, the SMTP user or the recipient", () => {
    expect(contactSettings({}).sender).toBe("info@xian.technology");
    expect(contactSettings({ SMTP_USERNAME: "relay@example.com" }).sender).toBe("relay@example.com");
    expect(contactSettings({ SMTP_USERNAME: "relay@example.com", CONTACT_EMAIL_FROM: "web@example.com" }).sender).toBe("web@example.com");
  });
});

const blank: Submission = { name: "", email: "ada@example.com", organization: "", topic: "", message: "hello" };

describe("validation", () => {
  it.each(["name", "organization", "topic", "message"] as const)("caps the length of %s", field => {
    const limit = MAX_LENGTH[field];
    expect(validate({ ...blank, [field]: "x".repeat(limit) }).formError).toBe("");
    const over = validate({ ...blank, [field]: "x".repeat(limit + 1) });
    expect(over.formError).not.toBe("");
    if (field === "message") expect(over.messageError).toBe("Keep this under 5,000 characters.");
    else expect(over.formError).toBe(`Please shorten these fields: ${field}.`);
  });

  it("reports missing and malformed addresses and messages", () => {
    expect([emailError(""), emailError("not-an-email"), emailError("ada@example.com")]).toEqual([MISSING_EMAIL, INVALID_EMAIL, ""]);
    expect([messageError(""), messageError("Hello")]).toEqual([MISSING_MESSAGE, ""]);
    const bad = validate({ ...blank, email: "nope", message: "" });
    expect(bad.emailError && bad.messageError).toBeTruthy();
    expect(bad.formError).toBe("Please fix the highlighted fields below.");
  });

  it("gives browsers the same email pattern, in a form they can compile", () => {
    // A browser compiles the input's pattern attribute as ^(?:pattern)$ with the v flag.
    const browser = new RegExp(`^(?:${EMAIL_PATTERN.source})$`, "v");
    for (const email of ["ada@example.com", "A.b-c+d@sub.Example.org"]) expect([browser.test(email), emailError(email)]).toEqual([true, ""]);
    for (const email of ["nope", "a@b", "@example.com", "a@-example.com"]) expect(browser.test(email)).toBe(false);
  });

  it("composes the mail", () => {
    const ok = { name: "Ada", email: "ada@example.com", organization: "", topic: "Grants", message: "Hello" };
    expect(validate(ok).formError).toBe("");
    expect(composeEmail(ok)).toEqual({ subject: "Grants - Ada", body: "Name: Ada\nEmail: ada@example.com\nTopic: Grants\n\nHello" });
    expect(composeEmail({ ...blank, organization: "DAO", message: "Hi" }).subject).toBe("Foundation contact - ada@example.com");
  });

  it("keeps visitor text from starting a new mail header", () => {
    expect(headerValue("Hi\r\nBcc: victim@example.com")).toBe("Hi  Bcc: victim@example.com");
  });
});

describe("submission", () => {
  const FORM = { name: "Ada", email: "ada@example.com", topic: "Hi", message: "Hello" };
  const formData = (fields: Record<string, string>) => {
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) form.set(key, value);
    return form;
  };
  const services = (overrides: Partial<Services> = {}) => {
    const sent: Letter[] = [];
    const errors: string[] = [];
    const settings = contactSettings({});
    const value: Services = {
      settings,
      limiter: new RateLimiter(settings.limits),
      send: async letter => void sent.push(letter),
      logError: (message, error) => void errors.push(`${message}: ${error}`),
      ...overrides,
    };
    return { value, sent, errors };
  };
  const submit = (fields: Record<string, string>, using: Services, peer = "203.0.113.5") =>
    handleSubmission({ form: formData(fields), peer, forwardedFor: null }, using);

  it("sends a valid message from the visitor's address", async () => {
    const { value, sent } = services();
    const outcome = await submit({ ...FORM, email: " ada@example.com " }, value);
    expect(outcome.sent).toBe(true);
    expect(sent).toEqual([{ subject: "Hi - Ada", body: "Name: Ada\nEmail: ada@example.com\nTopic: Hi\n\nHello",
      sender: "info@xian.technology", recipient: "info@xian.technology", replyTo: "ada@example.com" }]);
  });

  it("holds the server-side limit across requests from one address", async () => {
    const { value, sent } = services({
      limiter: new RateLimiter({ perClient: 1, perClientWindowSeconds: 600, global: 100, globalWindowSeconds: 600 }),
    });
    expect((await submit(FORM, value)).sent).toBe(true);
    const second = await submit(FORM, value);
    expect(sent).toHaveLength(1);
    expect(second.sent).toBe(false);
    expect(second.formError).toBe(TOO_MANY);
    expect(second.values.message).toBe("Hello");
  });

  it("rejects an oversized message without sending", async () => {
    const { value, sent } = services();
    const outcome = await submit({ ...FORM, message: "x".repeat(MAX_LENGTH.message + 1) }, value);
    expect(sent).toEqual([]);
    expect(outcome.sent).toBe(false);
    expect(outcome.messageError).not.toBe("");
  });

  it("logs SMTP failures and shows a generic message", async () => {
    const { value, errors } = services({
      send: async () => { throw new Error("535 auth failed for smtp.internal.example user=relay"); },
    });
    const outcome = await submit(FORM, value, "198.51.100.2");
    expect(outcome.sent).toBe(false);
    expect(outcome.formError).toBe(SEND_FAILED);
    expect(outcome.formError).not.toMatch(/smtp\.internal|535/);
    expect(errors.join()).toContain("smtp.internal.example");
  });

  it("reports the same field errors the live hints show", async () => {
    for (const [email, message] of [["  ", "x".repeat(MAX_LENGTH.message + 1)], ["not-an-email", "  "]] as const) {
      const outcome = await submit({ ...FORM, email, message }, services().value);
      expect(outcome.formError).toBe("Please fix the highlighted fields below.");
      expect([outcome.emailError, outcome.messageError]).toEqual([emailError(email.trim()), messageError(message.trim())]);
    }
  });
});
