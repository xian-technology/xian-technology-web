// Handling one contact-form submission: validate, rate-limit, then mail it to the foundation.

import { validate, type Submission } from "../lib/contact-rules";
import { composeEmail, type Letter } from "./mail";
import { clientKey, type RateLimiter } from "./rate-limit";
import type { ContactSettings } from "./settings";

export const SEND_FAILED =
  "Message failed to send. Please try again later or email info@xian.technology.";
export const TOO_MANY = "Too many messages right now. Please try again later.";

export interface Outcome {
  sent: boolean;
  formError: string;
  emailError: string;
  messageError: string;
  /** What the visitor typed, to fill the form again when it is not sent. */
  values: Submission;
}

export interface Incoming {
  form: FormData;
  peer: string;
  forwardedFor: string | null;
}

export interface Services {
  settings: ContactSettings;
  limiter: RateLimiter;
  send: (letter: Letter) => Promise<void>;
  logError: (message: string, error: unknown) => void;
}

const field = (form: FormData, name: keyof Submission): string => {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
};

export async function handleSubmission({ form, peer, forwardedFor }: Incoming, services: Services): Promise<Outcome> {
  const values: Submission = {
    name: field(form, "name"),
    email: field(form, "email"),
    organization: field(form, "organization"),
    topic: field(form, "topic"),
    message: field(form, "message"),
  };
  const outcome = (formError: string, extra: Partial<Outcome> = {}): Outcome =>
    ({ sent: false, formError, emailError: "", messageError: "", values, ...extra });

  const validation = validate(values);
  if (validation.formError) return outcome(validation.formError, validation);

  const { settings, limiter } = services;
  if (!limiter.allow(clientKey(peer, forwardedFor, settings.trustedProxyHops))) return outcome(TOO_MANY);

  const { subject, body } = composeEmail(values);
  try {
    await services.send({ subject, body, sender: settings.sender, recipient: settings.recipient, replyTo: values.email });
  } catch (error) {
    // SMTP errors can carry relay hostnames and server replies: they go to the server log,
    // and visitors see a generic message.
    services.logError("Contact form email delivery failed", error);
    return outcome(SEND_FAILED);
  }
  return outcome("", { sent: true });
}
