import { NextResponse } from 'next/server';
import { sendContactInquiry } from '@/lib/email';

export const runtime = 'nodejs';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Please submit a valid message.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Please submit a valid message.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (
    !name || name.length > 100 ||
    !email || email.length > 254 || !emailPattern.test(email) ||
    phone.length > 32 ||
    !message || message.length > 3000
  ) {
    return NextResponse.json(
      { error: 'Enter a name, valid email, and message. Keep the message under 3,000 characters.' },
      { status: 400 },
    );
  }

  try {
    await sendContactInquiry({ name, email, phone, message });
    return NextResponse.json({ success: true, message: 'Your message has been sent. We will reply to the email you provided.' });
  } catch (error) {
    console.error('Unable to send contact inquiry:', error);
    return NextResponse.json(
      { error: 'We could not send your message right now. Please try again later.' },
      { status: 503 },
    );
  }
}
