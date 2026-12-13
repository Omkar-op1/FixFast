import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { SmtpAuthenticationError } from '@/lib/email';
import { OtpRateLimitError, sendOtpChallenge } from '@/lib/otp';

export const runtime = 'nodejs';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').trim().toLowerCase();
    if (!emailPattern.test(email) || email.length > 254) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (user) {
      await sendOtpChallenge({ email, purpose: 'login' });
    }

    return NextResponse.json({
      success: true,
      message: 'If an account exists for this address, a sign-in code has been sent.',
    });
  } catch (error) {
    if (error instanceof OtpRateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    if (error instanceof SmtpAuthenticationError) {
      console.error('Sign-in OTP email authentication failed.');
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error('Unable to send sign-in code:', error);
    return NextResponse.json({ error: 'Unable to send a sign-in code right now.' }, { status: 503 });
  }
}
