import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Sign in to view your bookings.' }, { status: 401 });
    }
    if (session.user.role !== 'customer') {
      return NextResponse.json({ error: 'Booking history is available to customer accounts.' }, { status: 403 });
    }

    const bookings = await prisma.booking.findMany({
      where: { customerId: session.user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        bookingNumber: true,
        status: true,
        paymentStatus: true,
        createdAt: true,
        deviceModel: true,
        issueDescription: true,
        preferredTime: true,
        service: { select: { name: true, price: true } },
        payment: { select: { amount: true } },
      },
    });

    return NextResponse.json(
      {
        bookings: bookings.map((booking) => ({
          bookingNumber: booking.bookingNumber,
          status: booking.status,
          paymentStatus: booking.paymentStatus,
          createdAt: booking.createdAt,
          device: booking.deviceModel || booking.service.name,
          issue: booking.issueDescription || '',
          preferredTime: booking.preferredTime,
          service: booking.service.name,
          amount: booking.payment?.amount ?? booking.service.price,
        })),
      },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch (error) {
    console.error('Error fetching customer bookings:', error);
    return NextResponse.json({ error: 'Unable to load your bookings right now.' }, { status: 500 });
  }
}
