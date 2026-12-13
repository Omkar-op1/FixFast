// File: /app/api/Book-repair/route.js
import { NextResponse } from 'next/server';
import { randomBytes, randomUUID } from 'crypto';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { nextBookingNumber } from '@/lib/booking-number';

export const runtime = 'nodejs';

const PRICE_IN_RUPEES = 200;
const promoDiscounts = { FASTFIX20: 20, SUMMER15: 15, QUICK10: 10 };

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Verify your email before booking.' }, { status: 401 });
    }
    if (
      session.user.authMethod !== 'email-otp' ||
      !session.user.emailOtpVerifiedAt ||
      Date.now() - session.user.emailOtpVerifiedAt > 10 * 60 * 1000
    ) {
      return NextResponse.json({ error: 'Verify your email code again before starting payment.' }, { status: 401 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json({ error: 'Online payments are not configured yet.' }, { status: 503 });
    }

    const data = await request.json();
    const device = String(data.device || '').trim();
    const issue = String(data.issue || '').trim();
    const preferredTime = String(data.preferredTime || 'ASAP').trim();
    const promoCode = String(data.promoCode || '').trim().toUpperCase();
    const customer = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!customer || customer.role !== 'customer') {
      return NextResponse.json({ error: 'A customer account is required to book a repair.' }, { status: 403 });
    }
    if (!device || !issue || !customer.phone || !customer.address) {
      return NextResponse.json({ error: 'Complete your repair details and verify your email first.' }, { status: 400 });
    }

    const discount = promoCode ? promoDiscounts[promoCode] : 0;
    if (promoCode && !discount) {
      return NextResponse.json({ error: 'That promo code is not valid.' }, { status: 400 });
    }
    const amount = Math.round(PRICE_IN_RUPEES * (100 - discount));
    const bookingId = data.bookingId || randomBytes(12).toString('hex');
    const existingBooking = data.bookingId
      ? await prisma.booking.findFirst({
          where: { id: bookingId, customerId: customer.id, paymentStatus: 'Pending' },
          include: { payment: true },
        })
      : null;
    if (data.bookingId && !existingBooking) {
      return NextResponse.json({ error: 'This pending booking could not be found.' }, { status: 404 });
    }

    const razorpayResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency: 'INR',
        receipt: randomUUID(),
        notes: { bookingId, customerId: customer.id },
      }),
    });
    const razorpayOrder = await razorpayResponse.json();
    if (!razorpayResponse.ok) {
      console.error('Razorpay order creation failed:', razorpayOrder);
      return NextResponse.json({ error: 'Unable to start payment. Please try again.' }, { status: 502 });
    }

    const bookingNumber = existingBooking?.bookingNumber || await nextBookingNumber();
    const booking = await prisma.$transaction(async (transaction) => {
      let service = await transaction.service.findFirst({
        where: { name: `${device} Repair`, category: device },
      });
      if (!service) {
        service = await transaction.service.create({
          data: {
            name: `${device} Repair`,
            description: `Repair service for ${device}`,
            price: PRICE_IN_RUPEES,
            category: device,
            estimatedTime: '1-2 hours',
          },
        });
      }

      if (existingBooking) {
        await transaction.payment.update({
          where: { bookingId },
          data: { amount: amount / 100, status: 'Pending', method: 'Razorpay', providerOrderId: razorpayOrder.id },
        });
        return transaction.booking.update({
          where: { id: bookingId },
          data: { bookingNumber, serviceId: service.id, deviceModel: device, issueDescription: issue, preferredTime },
        });
      }

      const created = await transaction.booking.create({
        data: {
          id: bookingId,
          bookingNumber,
          customerId: customer.id,
          serviceId: service.id,
          status: 'Pending',
          paymentStatus: 'Pending',
          paymentMethod: 'Razorpay',
          customerLat: 0,
          customerLng: 0,
          deviceModel: device,
          issueDescription: issue,
          preferredTime,
        },
      });
      await transaction.payment.create({
        data: {
          bookingId,
          customerId: customer.id,
          amount: amount / 100,
          status: 'Pending',
          method: 'Razorpay',
          providerOrderId: razorpayOrder.id,
        },
      });
      return created;
    });

    return NextResponse.json({
      success: true,
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      razorpayOrderId: razorpayOrder.id,
      keyId,
      customer: { name: `${customer.firstname} ${customer.lastname}`.trim(), email: customer.email, phone: customer.phone },
    });
  } catch (error) {
    console.error('Error creating payment order:', error);
    return NextResponse.json({ error: 'Unable to create your booking payment.' }, { status: 500 });
  }
}

