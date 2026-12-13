import prisma from '@/lib/prisma';

export async function nextBookingNumber() {
  const year = new Date().getUTCFullYear();
  const id = String(year);
  let sequence;

  try {
    sequence = await prisma.bookingSequence.upsert({
      where: { id },
      create: { id, value: 1 },
      update: { value: { increment: 1 } },
      select: { value: true },
    });
  } catch (error) {
    if (error?.code !== 'P2002') throw error;
    sequence = await prisma.bookingSequence.update({
      where: { id },
      data: { value: { increment: 1 } },
      select: { value: true },
    });
  }

  return `FF-${year}-${String(sequence.value).padStart(6, '0')}`;
}
