import { NextResponse } from 'next/server';
import { SmtpAuthenticationError } from '@/lib/email';
import { OtpRateLimitError, sendOtpChallenge } from '@/lib/otp';

export const runtime = 'nodejs';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const fullName = String(body?.name || '').trim().replace(/\s+/g, ' ');
    const phone = String(body?.phone || '').trim();
    const address = String(body?.address || '').trim();

    if (
      !emailPattern.test(email) ||
      email.length > 254 ||
      !fullName ||
      fullName.length > 100 ||
      !phone ||
      phone.length > 32 ||
      !address ||
      address.length > 500
    ) {
      return NextResponse.json(
        { error: 'Enter a valid email, full name, phone number, and service address.' },
        { status: 400 },
      );
    }

    const [firstname, ...lastNameParts] = fullName.split(' ');
    await sendOtpChallenge({
      email,
      purpose: 'booking',
      firstname,
      lastname: lastNameParts.join(' ') || firstname,
      phone,
      address,
    });
    return NextResponse.json({ success: true, message: 'Verification code sent.' });
  } catch (error) {
    if (error instanceof OtpRateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    if (error instanceof SmtpAuthenticationError) {
      console.error('Booking OTP email authentication failed.');
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error('Unable to send booking verification code:', error);
    return NextResponse.json(
      { error: 'Unable to send a verification email right now. Please try again later.' },
      { status: 503 },
    );
  }
}
