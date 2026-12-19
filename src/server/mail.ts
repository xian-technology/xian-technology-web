// Contact-form delivery over SMTP.

import nodemailer from "nodemailer";
import type { Submission } from "../lib/contact-rules";
import type { SmtpSettings } from "./settings";

/** The subject and plain-text body for a validated submission. */
export function composeEmail(submission: Submission): { subject: string; body: string } {
  const subject = [submission.topic || "Foundation contact", submission.name || submission.email].join(" - ");
  const labelled: [string, string][] = [
    ["Name", submission.name],
    ["Email", submission.email],
    ["Organization", submission.organization],
    ["Topic", submission.topic],
  ];
  const lines = labelled.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return { subject, body: [...lines, "", submission.message].join("\n") };
}

/** Header values come from visitors: a line break must never start a new header. */
export const headerValue = (value: string): string => value.replace(/[\r\n]/g, " ").trim();

export interface Letter {
  subject: string;
  body: string;
  sender: string;
  recipient: string;
  replyTo?: string;
}

export async function sendEmail(smtp: SmtpSettings, letter: Letter): Promise<void> {
  if (!smtp.host) throw new Error("SMTP_HOST is not configured.");
  if (smtp.username && !smtp.password) throw new Error("SMTP_PASSWORD is required when SMTP_USERNAME is set.");
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.useSsl,
    // STARTTLS only applies to plain connections, so with SMTPS these two have no effect.
    requireTLS: smtp.useTls,
    ignoreTLS: !smtp.useTls,
    auth: smtp.username ? { user: smtp.username, pass: smtp.password } : undefined,
  });
  await transport.sendMail({
    messageId: `<${crypto.randomUUID()}@${smtp.host}>`,
    subject: headerValue(letter.subject),
    from: headerValue(letter.sender),
    to: headerValue(letter.recipient),
    replyTo: letter.replyTo ? headerValue(letter.replyTo) : undefined,
    text: letter.body,
  });
}
