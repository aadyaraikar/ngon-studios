import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const rateLimitByIp = new Map();
let nextRateLimitCleanup = 0;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const genericErrorMessage = 'Something went wrong. Please try again.';

// Vercel overwrites X-Forwarded-For; self-hosted deployments must use a trusted proxy.
// This only works per instance; use Upstash Ratelimit for production deployments.
function isRateLimited(ip) {
  const now = Date.now();
  if (now >= nextRateLimitCleanup) {
    for (const [knownIp, limit] of rateLimitByIp) {
      if (limit.resetAt <= now) rateLimitByIp.delete(knownIp);
    }
    nextRateLimitCleanup = now + RATE_LIMIT_WINDOW_MS;
  }

  const current = rateLimitByIp.get(ip);

  if (!current || current.resetAt <= now) {
    rateLimitByIp.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (current.count >= MAX_REQUESTS) return true;

  current.count += 1;
  return false;
}

function escapeHtml(value) {
  const entities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (
    body.website !== undefined &&
    body.website !== null &&
    (typeof body.website !== 'string' || body.website.trim())
  ) {
    return Response.json({ success: true });
  }

  const forwardedFor = request.headers.get('x-forwarded-for');
  const clientIp = forwardedFor?.split(',')[0].trim() || 'unknown';
  if (isRateLimited(clientIp)) {
    return Response.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  const { firstName, lastName, email, message } = body;
  if (
    typeof firstName !== 'string' ||
    typeof email !== 'string' ||
    typeof message !== 'string' ||
    (lastName !== undefined && typeof lastName !== 'string')
  ) {
    return Response.json({ error: 'Missing or invalid required fields.' }, { status: 400 });
  }

  const trimmedFirstName = firstName.trim();
  const trimmedLastName = lastName?.trim() || '';
  const senderEmail = email.trim();
  const trimmedMessage = message.trim();

  if (!trimmedFirstName || !senderEmail || !trimmedMessage) {
    return Response.json({ error: 'Missing required fields.' }, { status: 400 });
  }

  if (
    trimmedFirstName.length > 100 ||
    trimmedLastName.length > 100 ||
    senderEmail.length > 254 ||
    trimmedMessage.length > 5000
  ) {
    return Response.json({ error: 'One or more fields exceed the maximum length.' }, { status: 400 });
  }

  if (!emailPattern.test(senderEmail)) {
    return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  if (senderEmail.toLowerCase() === 'ngonstudios.indie@gmail.com') {
    return Response.json(
      { error: 'Please enter a different email address.' },
      { status: 400 }
    );
  }

  const escapedFirstName = escapeHtml(trimmedFirstName);
  const escapedLastName = escapeHtml(trimmedLastName);
  const escapedEmail = escapeHtml(senderEmail);
  const escapedMessage = escapeHtml(trimmedMessage).replace(/\r\n|\r|\n/g, '<br/>');

  try {
    const data = await resend.emails.send({
      from: 'NGON Studios <contact@ngonstudios.in>',
      to: ['ngonstudios.indie@gmail.com'],
      subject: `New Contact Form Submission from ${trimmedFirstName} ${trimmedLastName}`.trim(),
      replyTo: senderEmail,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #000; border-bottom: 2px solid #eee; padding-bottom: 10px;">
            New Website Contact Message
          </h2>
          <p><strong>Name:</strong> ${escapedFirstName} ${escapedLastName}</p>
          <p><strong>Email:</strong> <a href="mailto:${escapedEmail}">${escapedEmail}</a></p>
          <p><strong>Message:</strong></p>
          <blockquote style="background: #f9f9f9; padding: 15px; border-left: 4px solid #333; margin: 10px 0;">
            ${escapedMessage}
          </blockquote>
        </div>
      `,
    });

    if (data.error) {
      console.error('Resend API Error:', data.error);
      return Response.json({ error: genericErrorMessage }, { status: 500 });
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.error('Resend API Error:', error);
    return Response.json({ error: genericErrorMessage }, { status: 500 });
  }
}
