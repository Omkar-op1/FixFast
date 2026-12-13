import { createHash, randomInt } from 'crypto';
import prisma from '@/lib/prisma';
import { sendBookingOtp } from '@/lib/email';

export class OtpRateLimitError extends Error {}

export async function sendOtpChallenge({ email, purpose, firstname = '', lastname = '', phone = '', address = '' }) {
  const recent = await prisma.emailOtp.findMany({
    where: { email, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { createdAt: true },
  });
  if (recent.length >= 5 || (recent[0] && Date.now() - recent[0].createdAt.getTime() < 60_000)) {
    throw new OtpRateLimitError('Please wait before requesting another code.');
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const challenge = await prisma.emailOtp.create({
    data: {
      email,
      purpose,
      codeHash: createHash('sha256').update(code).digest('hex'),
      firstname,
      lastname,
      phone,
      address,
      consumedAt: null,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
    select: { id: true },
  });

  try {
    await sendBookingOtp(email, code);
  } catch (error) {
    try {
      await prisma.emailOtp.delete({ where: { id: challenge.id } });
    } catch (cleanupError) {
      console.error('Unable to remove unsent email OTP:', cleanupError);
    }
    throw error;
  }
}
