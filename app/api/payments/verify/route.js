import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Sign in to verify this payment.' }, { status: 401 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json({ error: 'Online payments are not configured yet.' }, { status: 503 });
    }

    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } =
      await request.json();
    if (
      typeof orderId !== 'string' ||
      typeof paymentId !== 'string' ||
      typeof signature !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(signature)
    ) {
      return NextResponse.json({ error: 'Payment confirmation is invalid.' }, { status: 400 });
    }

    const expected = createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`).digest();
    const received = Buffer.from(signature, 'hex');
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      return NextResponse.json({ error: 'Payment could not be verified.' }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({
      where: { providerOrderId: orderId },
      include: { booking: { include: { service: true, customer: true } } },
    });
    if (!payment?.booking?.customer || payment.booking.customer.email !== session.user.email) {
      return NextResponse.json({ error: 'No matching booking was found for this payment.' }, { status: 404 });
    }

    const providerResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      },
    });
    const providerPayment = await providerResponse.json();
    if (!providerResponse.ok) {
      console.error('Razorpay payment lookup failed:', providerPayment);
      return NextResponse.json({ error: 'Unable to confirm your payment with the payment provider.' }, { status: 502 });
    }
    if (
      providerPayment.order_id !== orderId ||
      providerPayment.currency !== 'INR' ||
      providerPayment.amount !== Math.round(payment.amount * 100) ||
      providerPayment.status !== 'captured'
    ) {
      return NextResponse.json({ error: 'Payment is not captured for this booking yet.' }, { status: 409 });
    }

    const confirmation = await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.payment.updateMany({
        where: { id: payment.id, status: 'Pending' },
        data: { status: 'Paid', providerPaymentId: paymentId },
      });
      if (claimed.count === 1) {
        await transaction.booking.update({
          where: { id: payment.bookingId },
          data: { paymentStatus: 'Paid' },
        });
        return { status: 'Paid', providerPaymentId: paymentId };
      }
      return transaction.payment.findUnique({
        where: { id: payment.id },
        select: { status: true, providerPaymentId: true },
      });
    });
    if (confirmation?.status !== 'Paid' || confirmation.providerPaymentId !== paymentId) {
      return NextResponse.json({ error: 'A different payment has already been recorded.' }, { status: 409 });
    }

    return NextResponse.json({
      success: true,
      booking: {
        id: payment.booking.id,
        bookingNumber: payment.booking.bookingNumber,
        status: payment.booking.status,
        paymentStatus: 'Paid',
        service: payment.booking.service.name,
        device: payment.booking.deviceModel,
        issue: payment.booking.issueDescription,
        preferredTime: payment.booking.preferredTime,
        amount: payment.amount,
        currency: 'INR',
        address: payment.booking.customer.address,
        email: payment.booking.customer.email,
        phone: payment.booking.customer.phone,
      },
    });
  } catch (error) {
    console.error('Error verifying Razorpay payment:', error);
    return NextResponse.json({ error: 'Unable to confirm your payment right now.' }, { status: 500 });
  }
}
