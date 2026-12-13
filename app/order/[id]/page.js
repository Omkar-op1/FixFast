'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  CreditCard,
  MapPin,
  Phone,
  UserRound,
  Wrench,
} from 'lucide-react';

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeStyle: 'short' }).format(date);
}

function statusStyle(status) {
  if (status === 'Completed') return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (status === 'Cancelled') return 'bg-rose-50 text-rose-700 ring-rose-200';
  if (status === 'Pending') return 'bg-amber-50 text-amber-800 ring-amber-200';
  return 'bg-blue-50 text-blue-700 ring-blue-200';
}

export default function BookingDetailsPage() {
  const params = useParams();
  const bookingRef = Array.isArray(params.id) ? params.id[0] : params.id;
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingRef) return undefined;
    const controller = new AbortController();

    const loadBooking = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(bookingRef)}`, { signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to load booking details.');
        setBooking(result);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Unable to load booking details.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadBooking();
    return () => controller.abort();
  }, [bookingRef]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" role="status" aria-live="polite">
        <div className="h-48 animate-pulse rounded-3xl bg-slate-200" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
          <div className="h-72 animate-pulse rounded-3xl bg-slate-200" />
        </div>
        <span className="sr-only">Loading booking details</span>
      </div>
    );
  }

  if (error || !booking) {
    const needsSignIn = error === 'Authentication required';
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><Wrench className="h-6 w-6" /></span>
          <h1 className="mt-5 text-2xl font-bold text-slate-950">{needsSignIn ? 'Sign in to view this booking' : 'Booking details unavailable'}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{error || 'We could not find this booking.'}</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={needsSignIn ? '/login' : '/order'} className="inline-flex h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700">
              {needsSignIn ? 'Sign in' : 'My bookings'}
            </Link>
            <Link href="/Book" className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Book a repair
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const paid = booking.paymentStatus === 'Paid';

  return (
    <div className="min-h-full bg-slate-50">
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link href="/order" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700">
              <ArrowLeft className="h-4 w-4" /> My bookings
            </Link>
            <Link href="/Book" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Book another repair <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 flex flex-col gap-5 border-b border-slate-100 pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Booking {booking.bookingNumber || booking.id}</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{booking.service}</h1>
              <p className="mt-2 text-sm text-slate-600">{booking.device}{booking.issue ? ` · ${booking.issue}` : ''}</p>
            </div>
            <span className={`inline-flex w-fit items-center rounded-full px-3.5 py-2 text-sm font-semibold ring-1 ring-inset ${statusStyle(booking.status)}`}>
              {booking.status}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.4fr_0.8fr] lg:px-8">
        <div className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Wrench className="h-5 w-5" /></span>
              <div>
                <h2 className="text-lg font-bold text-slate-950">Repair progress</h2>
                <p className="mt-1 text-sm text-slate-500">We’ll keep this timeline up to date as your repair moves forward.</p>
              </div>
            </div>
            {booking.status === 'Cancelled' && (
              <p className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800">
                This booking was cancelled. Contact support if you need help with its payment or refund status.
              </p>
            )}
            <ol className="mt-7 space-y-0">
              {booking.steps?.map((step, index) => {
                const complete = step.status === 'complete';
                const current = step.status === 'current';
                return (
                  <li key={step.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        complete ? 'bg-emerald-100 text-emerald-700' : current ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {complete ? <Check className="h-4 w-4" /> : <span className="text-sm font-bold">{index + 1}</span>}
                      </span>
                      {index < booking.steps.length - 1 && <span className={`my-1 min-h-8 w-px ${complete ? 'bg-emerald-200' : 'bg-slate-200'}`} />}
                    </div>
                    <div className="pb-6 pt-1">
                      <p className={`text-sm font-semibold ${current ? 'text-blue-700' : complete ? 'text-slate-900' : 'text-slate-500'}`}>{step.name}</p>
                      {step.time && <p className="mt-1 text-xs text-slate-500">{step.time}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><CalendarDays className="h-5 w-5" /></span>
              <h2 className="text-lg font-bold text-slate-950">Appointment details</h2>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Booked on</p>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{formatDate(booking.createdAt)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Preferred time</p>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{booking.timeSlot || 'Not specified'}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Service address</p>
                <p className="mt-1.5 flex items-start gap-2 text-sm leading-6 text-slate-900">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-blue-600" /> {booking.address}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contact email</p>
                <p className="mt-1.5 break-all text-sm font-medium text-slate-900">{booking.email}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contact phone</p>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{booking.phone}</p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><UserRound className="h-5 w-5" /></span>
              <h2 className="text-lg font-bold text-slate-950">Technician</h2>
            </div>
            {booking.technician ? (
              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-950">{booking.technician.name}</p>
                  <p className="mt-1 text-sm text-slate-500">Assigned technician</p>
                </div>
                {booking.technician.phone && (
                  <a href={`tel:${booking.technician.phone}`} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <Phone className="h-4 w-4" /> Call technician
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm leading-6 text-slate-600">Your technician’s details will appear here once one is assigned to this repair.</p>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Payment summary</h2>
            <div className="mt-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <span className="text-sm text-slate-600">Online booking payment</span>
              <span className="font-semibold text-slate-950">₹{booking.price}</span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-slate-600">Payment status</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${paid ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                {booking.paymentStatus}
              </span>
            </div>
            {!paid && (
              <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
                If you already completed payment, contact support before attempting another payment.
              </p>
            )}
          </section>

          <section className="rounded-3xl bg-slate-950 p-5 text-white shadow-sm sm:p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-blue-200"><CreditCard className="h-5 w-5" /></span>
            <h2 className="mt-4 text-lg font-bold">Need a hand?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">Our support team can help with scheduling, payment questions, or changes to your repair.</p>
            <Link href="/contactUs" className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-blue-50">
              Contact support <ArrowUpRight className="h-4 w-4" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
