// File: /app/api/orders/[id]/route.js
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    const orderId = (await params)?.id

    const order = await prisma.booking.findUnique({
      where: /^[a-f0-9]{24}$/i.test(orderId)
        ? { id: orderId }
        : { bookingNumber: orderId },
      include: {
        service: true,
        technician: true,
        customer: true,
        payment: true,
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    if (order.customerId !== session.user.id && order.technicianId !== session.user.id) {
      return NextResponse.json({ error: 'You are not allowed to view this booking' }, { status: 403 })
    }

    const responseData = {
      id: order.id,
      bookingNumber: order.bookingNumber,
      service: order.service.name,
      device: order.deviceModel || 'Not specified',
      issue: order.issueDescription || 'Not specified',
      status: order.status,
      price: order.payment?.amount ?? order.service.price,
      paid: order.paymentStatus === 'Paid',
      timeSlot: order.preferredTime === 'ASAP' ? 'As soon as possible' : order.preferredTime,
      address: order.customer.address,
      email: order.customer.email,
      phone: order.customer.phone,
      createdAt: order.createdAt,
      paymentStatus: order.paymentStatus,
      technician: order.technician ? {
        name: `${order.technician.firstname} ${order.technician.lastname}`.trim(),
        phone: order.technician.phone,
      } : null,
      steps: getOrderSteps(order),
    }

    return NextResponse.json(responseData)

  } catch (error) {
    console.error('Error fetching order:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function getOrderSteps(order) {
  const paid = order.paymentStatus === 'Paid'
  const assigned = Boolean(order.technicianId)
  const started = order.status === 'In Progress' || order.status === 'Completed'
  const completed = order.status === 'Completed'
  const cancelled = order.status === 'Cancelled'
  const baseSteps = [
    { id: 1, name: 'Booking received', status: 'complete' },
    { id: 2, name: 'Payment confirmed', status: paid ? 'complete' : cancelled ? 'upcoming' : 'current' },
    { id: 3, name: 'Technician assigned', status: assigned ? 'complete' : 'upcoming' },
    { id: 4, name: 'Repair in progress', status: completed ? 'complete' : started ? 'current' : 'upcoming' },
    { id: 5, name: 'Repair completed', status: completed ? 'complete' : 'upcoming' }
  ]

  if (order.createdAt) baseSteps[0].time = new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (order.assignedAt) baseSteps[2].time = new Date(order.assignedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return baseSteps
}