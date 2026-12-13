import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { ArrowRight, CalendarDays, MapPin, Wrench } from 'lucide-react';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export default async function TechnicianDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/login');
  if (session.user.role !== 'technician') redirect('/');

  const bookings = await prisma.booking.findMany({
    where: { technicianId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      customer: { select: { firstname: true, lastname: true, phone: true, address: true } },
      service: { select: { name: true } },
      payment: { select: { amount: true, status: true } },
    },
  });

  const activeCount = bookings.filter((booking) => ['Assigned', 'In Progress'].includes(booking.status)).length;
  const completedCount = bookings.filter((booking) => booking.status === 'Completed').length;

  return (
    <div className="min-h-[70vh] bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Technician workspace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Your assigned repair requests</h1>
            <p className="mt-2 text-slate-600">Requests assigned to your account appear here.</p>
          </div>
          <Link href="/contactUs" className="inline-flex h-11 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-blue-200 hover:text-blue-700 md:self-auto">
            Need help? Contact us <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ['Assigned requests', activeCount],
            ['Completed requests', completedCount],
            ['All assigned', bookings.length],
          ].map(([label, count]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{count}</p>
            </div>
          ))}
        </div>

        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-950">Bookings</h2>
            <span className="text-sm text-slate-500">{bookings.length} total</span>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Wrench className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-bold text-slate-950">No requests assigned yet</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">When a booking is assigned to your account, its reference and service details will show up here.</p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {bookings.map((booking) => (
                <article key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-700">{booking.bookingNumber}</p>
                      <h3 className="mt-2 text-lg font-bold text-slate-950">{booking.service.name}</h3>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{booking.status}</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{booking.issueDescription || booking.deviceModel || 'Repair request'}</p>
                  <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600 sm:grid-cols-2">
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-slate-900">Customer</span>
                      <span>{booking.customer.firstname} {booking.customer.lastname}</span>
                    </div>
                    {booking.customer.phone && <div className="flex items-center gap-2"><span className="font-medium text-slate-900">Phone</span><a className="text-blue-700 hover:underline" href={`tel:${booking.customer.phone}`}>{booking.customer.phone}</a></div>}
                    <div className="flex items-start gap-2 sm:col-span-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /><span>{booking.customer.address || 'No address provided'}</span></div>
                    <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-slate-400" /><span>{dateFormatter.format(booking.createdAt)}</span></div>
                    <div><span className="font-medium text-slate-900">Payment</span><span className="ml-2">{booking.payment?.status || booking.paymentStatus}{booking.payment?.amount ? ` · ₹${booking.payment.amount}` : ''}</span></div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
