// File: /app/api/orders/[id]/cancel/route.js
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

export async function POST(request, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    const orderId = (await params)?.id
    const booking = await prisma.booking.findUnique({
      where: /^[a-f0-9]{24}$/i.test(orderId)
        ? { id: orderId }
        : { bookingNumber: orderId },
    })
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }
    if (booking.customerId !== session.user.id) {
      return NextResponse.json({ error: 'You are not allowed to cancel this booking' }, { status: 403 })
    }
    if (booking.paymentStatus !== 'Paid' || booking.status === 'Completed' || booking.status === 'Cancelled') {
      return NextResponse.json({ error: 'This booking cannot be cancelled' }, { status: 409 })
    }

    const updatedOrder = await prisma.booking.update({
      where: { id: booking.id },
      data: { 
        status: 'Cancelled',
      },
      include: {
        service: true,
        technician: true
      }
    })

    return NextResponse.json({
      id: updatedOrder.id,
      status: updatedOrder.status,
    })

  } catch (error) {
    console.error('Error cancelling order:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}