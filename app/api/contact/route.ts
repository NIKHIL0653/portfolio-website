import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { escapeHtml, sanitizeHeaderValue, validateContactPayload } from '@/lib/contact'
import { SITE_EMAIL } from '@/lib/site-config'

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX_REQUESTS = 5
// shortcut: in-memory per-instance limiter resets on serverless cold starts; add Vercel Firewall/Upstash if spam grows
const requestCounts = new Map<string, { count: number; resetAt: number }>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  if (requestCounts.size > 1000) {
    for (const [key, entry] of requestCounts) {
      if (entry.resetAt <= now) requestCounts.delete(key)
    }
  }
  const entry = requestCounts.get(ip)
  if (!entry || entry.resetAt <= now) {
    requestCounts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return false
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true
  }
  entry.count += 1
  return false
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    let rawBody: unknown
    try {
      rawBody = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const validation = validateContactPayload(rawBody)
    if (!validation.ok) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      )
    }

    const gmailUser = process.env.GMAIL_USER
    const gmailPass = process.env.GMAIL_APP_PASSWORD
    if (!gmailUser || !gmailPass) {
      console.error('Contact API missing Gmail credentials')
      return NextResponse.json(
        { error: 'Email service is temporarily unavailable' },
        { status: 503 }
      )
    }

    const { firstName, phone, email, message } = validation.data
    const safeHeaderName = sanitizeHeaderValue(firstName)
    const safeHtmlName = escapeHtml(firstName)
    const safeHtmlEmail = escapeHtml(email)
    const safeHtmlPhone = escapeHtml(phone)
    const safeHtmlMessage = escapeHtml(message).replace(/\r?\n/g, '<br>')

    // Create transporter with Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
      connectionTimeout: 10000,
      socketTimeout: 15000,
    })

    // Email content
    const mailOptions = {
      from: `"${safeHeaderName}" <${gmailUser}>`,
      to: SITE_EMAIL,
      replyTo: email,
      subject: `Portfolio Contact: Message from ${safeHeaderName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #333; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>

          <div style="margin: 20px 0;">
            <h3 style="color: #555; margin-bottom: 15px;">Contact Details:</h3>
            <p><strong>Name:</strong> ${safeHtmlName}</p>
            <p><strong>Email:</strong> <a href="mailto:${safeHtmlEmail}" style="color: #007bff;">${safeHtmlEmail}</a></p>
            ${phone ? `<p><strong>Phone:</strong> ${safeHtmlPhone}</p>` : ''}
          </div>

          <div style="margin: 20px 0;">
            <h3 style="color: #555; margin-bottom: 15px;">Message:</h3>
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #007bff;">
              ${safeHtmlMessage}
            </div>
          </div>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px;">
            <p>This message was sent from your portfolio contact form.</p>
            <p><strong>Reply to this email to respond directly to ${safeHtmlName}.</strong></p>
          </div>
        </div>
      `,
      text: `
New Contact Form Submission

Contact Details:
Name: ${firstName}
Email: ${email}
${phone ? `Phone: ${phone}` : ''}

Message:
${message}

---
This message was sent from your portfolio contact form.
Reply to this email to respond directly to ${firstName}.
      `,
    }

    // Send email
    await transporter.sendMail(mailOptions)

    return NextResponse.json(
      { message: 'Email sent successfully' },
      { status: 200 }
    )

  } catch (error) {
    console.error('Error sending email:', error)
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    )
  }
}