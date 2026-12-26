const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const CONTACT_LIMITS = {
  firstName: 100,
  email: 254,
  phone: 30,
  message: 5000,
} as const

export type ValidContactPayload = {
  firstName: string
  email: string
  phone: string
  message: string
}

export type ValidationResult =
  | { ok: true; data: ValidContactPayload }
  | { ok: false; error: string }

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n"\s]+/g, " ").trim()
}

export function validateContactPayload(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request payload" }
  }

  const body = raw as Record<string, unknown>
  const firstName = typeof body.firstName === "string" ? body.firstName.trim() : ""
  const email = typeof body.email === "string" ? body.email.trim() : ""
  const phone = typeof body.phone === "string" ? body.phone.trim() : ""
  const message = typeof body.message === "string" ? body.message.trim() : ""

  if (!firstName || !email || !message) {
    return { ok: false, error: "Missing required fields" }
  }

  if (
    firstName.length > CONTACT_LIMITS.firstName ||
    email.length > CONTACT_LIMITS.email ||
    phone.length > CONTACT_LIMITS.phone ||
    message.length > CONTACT_LIMITS.message
  ) {
    return { ok: false, error: "Input exceeds maximum allowed length" }
  }

  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, error: "Invalid email format" }
  }

  return { ok: true, data: { firstName, email, phone, message } }
}
