const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.$runCommandRaw({
    count: 'Booking',
    query: { bookingNumber: { $exists: true } },
  });
  if (existing.n !== 0) {
    throw new Error('Booking numbers already exist; refusing to overwrite existing references.');
  }

  const bookings = await prisma.booking.findMany({
    select: { id: true, createdAt: true },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
  const sequenceByYear = new Map();
  const updates = bookings.map((booking) => {
    const year = booking.createdAt.getUTCFullYear();
    const sequence = (sequenceByYear.get(year) || 0) + 1;
    sequenceByYear.set(year, sequence);
    return {
      q: { _id: { $oid: booking.id }, bookingNumber: { $exists: false } },
      u: { $set: { bookingNumber: `FF-${year}-${String(sequence).padStart(6, '0')}` } },
      upsert: false,
      multi: false,
    };
  });

  for (let offset = 0; offset < updates.length; offset += 500) {
    const batch = updates.slice(offset, offset + 500);
    const result = await prisma.$runCommandRaw({ update: 'Booking', updates: batch });
    if (result.n !== batch.length) {
      throw new Error('Not all existing bookings received a booking number.');
    }
  }

  for (const [year, value] of sequenceByYear) {
    await prisma.$runCommandRaw({
      update: 'BookingSequence',
      updates: [{
        q: { _id: String(year) },
        u: { $max: { value: { $numberInt: String(value) } } },
        upsert: true,
        multi: false,
      }],
    });
  }

  console.log(`Assigned sequential booking numbers to ${bookings.length} existing bookings.`);
}

main()
  .catch((error) => {
    console.error('Unable to backfill booking numbers:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
