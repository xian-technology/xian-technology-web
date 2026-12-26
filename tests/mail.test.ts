import net from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { sendEmail, type Letter } from "../src/server/mail";
import { smtpSettings } from "../src/server/settings";

/** A minimal SMTP server on a free local port that keeps the commands and message it gets. */
async function sink({ offerTls = false } = {}) {
  const received = { commands: [] as string[], message: "" };
  const server = net.createServer(socket => {
    let inData = false;
    socket.write("220 sink\r\n");
    socket.on("data", chunk => {
      for (const line of chunk.toString().split("\r\n")) {
        if (inData) {
          if (line === ".") {
            inData = false;
            socket.write("250 queued\r\n");
          } else received.message += `${line}\n`;
          continue;
        }
        if (!line) continue;
        received.commands.push(line);
        const verb = line.slice(0, 4).toUpperCase();
        if (verb === "EHLO") socket.write(`250-sink\r\n${offerTls ? "250-STARTTLS\r\n" : ""}250 AUTH PLAIN\r\n`);
        else if (verb === "AUTH") socket.write("235 ok\r\n");
        else if (verb === "STAR") socket.write("502 no TLS here\r\n");
        else if (verb === "DATA") {
          inData = true;
          socket.write("354 go\r\n");
        } else if (verb === "QUIT") socket.end("221 bye\r\n");
        else socket.write("250 ok\r\n");
      }
    });
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  return { received, server, port: (server.address() as net.AddressInfo).port };
}

const letter: Letter = {
  subject: "Grants - Ada\r\nBcc: victim@example.com",
  body: "Hello",
  sender: "relay@example.com",
  recipient: "info@xian.technology",
  replyTo: "ada@example.com",
};

let open: net.Server | undefined;
afterEach(() => open?.close());

describe("SMTP delivery", () => {
  it("delivers the letter with safe headers", async () => {
    const { received, server, port } = await sink();
    open = server;
    const smtp = smtpSettings({ SMTP_HOST: "127.0.0.1", SMTP_PORT: String(port), SMTP_USE_TLS: "false",
      SMTP_USERNAME: "relay@example.com", SMTP_PASSWORD: "secret" });
    await sendEmail(smtp, letter);
    expect(received.commands).toContain("MAIL FROM:<relay@example.com>");
    expect(received.commands).toContain("RCPT TO:<info@xian.technology>");
    expect(received.commands.some(command => command.startsWith("AUTH PLAIN"))).toBe(true);
    expect(received.message).toContain("Subject: Grants - Ada  Bcc: victim@example.com\n");
    expect(received.message).not.toMatch(/^Bcc:/m);
    expect(received.message).toContain("Reply-To: ada@example.com\n");
    expect(received.message).toMatch(/^Message-ID: <[\w-]+@127\.0\.0\.1>$/m);
    expect(received.message.trimEnd().endsWith("Hello")).toBe(true);
  });

  it("sends in the clear when TLS is off, even if the server offers it", async () => {
    const { received, server, port } = await sink({ offerTls: true });
    open = server;
    await sendEmail(smtpSettings({ SMTP_HOST: "127.0.0.1", SMTP_PORT: String(port), SMTP_USE_TLS: "false" }), letter);
    expect(received.commands).not.toContain("STARTTLS");
    expect(received.message).toContain("Hello");
  });

  it.each(["", "ture", "enabled"])("does not send a password in the clear when SMTP_USE_TLS is %j", async (value) => {
    const { received, server, port } = await sink();
    open = server;
    const smtp = smtpSettings({ SMTP_HOST: "127.0.0.1", SMTP_PORT: String(port), SMTP_USE_TLS: value,
      SMTP_USERNAME: "relay@example.com", SMTP_PASSWORD: "secret" });
    await expect(sendEmail(smtp, letter)).rejects.toThrow();
    expect(received.commands.some(command => command.startsWith("AUTH"))).toBe(false);
  });

  it("refuses to send without a host or with a username but no password", async () => {
    await expect(sendEmail(smtpSettings({}), letter)).rejects.toThrow("SMTP_HOST is not configured.");
    await expect(sendEmail(smtpSettings({ SMTP_HOST: "mail.example", SMTP_USERNAME: "relay" }), letter))
      .rejects.toThrow("SMTP_PASSWORD is required");
  });

  it("requires STARTTLS by default", async () => {
    const { received, server, port } = await sink();
    open = server;
    await expect(sendEmail(smtpSettings({ SMTP_HOST: "127.0.0.1", SMTP_PORT: String(port) }), letter)).rejects.toThrow();
    expect(received.commands).toContain("STARTTLS");
    expect(received.commands).not.toContain("DATA");
    expect(received.message).toBe("");
  });
});
