// Contact form rules shared by the browser (live hints) and the server (the real check).

export const MAX_LENGTH = {
  name: 200,
  email: 254,
  organization: 200,
  topic: 200,
  message: 5000,
} as const;

// The email input uses this source as its pattern attribute, which browsers compile with the
// v flag: hence explicit letter cases and escaped hyphens inside character classes.
export const EMAIL_PATTERN = new RegExp(
  String.raw`^(?=.{3,254}$)(?=.{1,64}@)[A-Za-z0-9](?:[A-Za-z0-9._%+\-]{0,62}[A-Za-z0-9])?@` +
    String.raw`(?:[A-Za-z0-9](?:[A-Za-z0-9\-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$`,
);

export const MISSING_EMAIL = "Email is required.";
export const INVALID_EMAIL = "Enter a valid email address (example: name@domain.com).";
export const MISSING_MESSAGE = "Please include a message so we can help.";

export const tooLong = (limit: number): string => `Keep this under ${limit.toLocaleString("en-US")} characters.`;

/** What is wrong with a (trimmed) email address, or "". */
export function emailError(email: string): string {
  if (!email) return MISSING_EMAIL;
  return EMAIL_PATTERN.test(email) ? "" : INVALID_EMAIL;
}

/** What is wrong with a (trimmed) message, or "". */
export function messageError(message: string): string {
  if (!message) return MISSING_MESSAGE;
  return message.length > MAX_LENGTH.message ? tooLong(MAX_LENGTH.message) : "";
}

export interface Submission {
  name: string;
  email: string;
  organization: string;
  topic: string;
  message: string;
}

export interface Validation {
  emailError: string;
  messageError: string;
  /** A summary for the whole form; "" when the submission can be sent. */
  formError: string;
}

const CAPPED = ["name", "organization", "topic"] as const;

/** Check the required fields, the email shape and the length caps. */
export function validate(submission: Submission): Validation {
  const email = emailError(submission.email);
  const message = messageError(submission.message);
  const tooLongFields = CAPPED.filter(field => submission[field].length > MAX_LENGTH[field]);
  let formError = "";
  if (tooLongFields.length) formError = `Please shorten these fields: ${tooLongFields.join(", ")}.`;
  else if (email || message) formError = "Please fix the highlighted fields below.";
  return { emailError: email, messageError: message, formError };
}
