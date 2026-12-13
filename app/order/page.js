'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  CreditCard,
  Plus,
  RefreshCw,
  Search,
  Wrench,
} from 'lucide-react';

const filters = ['All bookings', 'Active', 'Completed', 'Cancelled'];

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(date);
}

function formatAmount(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function statusStyle(status) {
  if (status === 'Completed') return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (status === 'Cancelled') return 'bg-rose-50 text-rose-700 ring-rose-200';
  if (status === 'Pending') return 'bg-amber-50 text-amber-800 ring-amber-200';
  return 'bg-blue-50 text-blue-700 ring-blue-200';
}

function LoadingState() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" role="status" aria-live="polite">
      <div className="h-40 animate-pulse rounded-3xl bg-slate-200" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
      <div className="mt-8 h-64 animate-pulse rounded-3xl bg-slate-200" />
      <span className="sr-only">Loading your bookings</span>
    </div>
  );
}

export default function MyBookingsPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All bookings');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (sessionStatus !== 'authenticated') return undefined;

    const controller = new AbortController();
    const loadBookings = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/orders', { signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Unable to load your bookings.');
        setBookings(result.bookings);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Unable to load your bookings.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadBookings();
    return () => controller.abort();
  }, [sessionStatus, refreshKey]);

  const filteredBookings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const isTerminal = booking.status === 'Completed' || booking.status === 'Cancelled';
      const matchesFilter = filter === 'All bookings'
        || (filter === 'Active' && !isTerminal)
        || booking.status === filter;
      const searchable = [
        booking.bookingNumber,
        booking.service,
        booking.device,
        booking.issue,
      ].join(' ').toLowerCase();
      return matchesFilter && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [bookings, filter, query]);

  if (sessionStatus === 'loading' || (sessionStatus === 'authenticated' && loading)) {
    return <LoadingState />;
  }

  if (sessionStatus === 'unauthenticated') {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <ClipboardList className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">Your bookings, all in one place</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Sign in to see repair status, payment details, and your booking references.</p>
          <Link href="/login" className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700">
            Sign in to continue
          </Link>
        </div>
      </section>
    );
  }

  if (session?.user?.role !== 'customer') {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-16">
        <div className="max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-slate-950">Customer booking history</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">This page is available to customer accounts. Switch to a customer account to see repair bookings.</p>
        </div>
      </section>
    );
  }

  const activeCount = bookings.filter((booking) => !['Completed', 'Cancelled'].includes(booking.status)).length;
  const completedCount = bookings.filter((booking) => booking.status === 'Completed').length;
  const paymentDueCount = bookings.filter((booking) => booking.paymentStatus !== 'Paid' && booking.status !== 'Cancelled').length;
  const stats = [
    { label: 'Total bookings', value: bookings.length, icon: ClipboardList, iconStyle: 'bg-blue-50 text-blue-600' },
    { label: 'In progress', value: activeCount, icon: Clock3, iconStyle: 'bg-amber-50 text-amber-600' },
    { label: 'Completed', value: completedCount, icon: CheckCircle2, iconStyle: 'bg-emerald-50 text-emerald-600' },
    { label: 'Payment due', value: paymentDueCount, icon: CreditCard, iconStyle: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <div className="min-h-full bg-slate-50">
      <section className="relative overflow-hidden bg-slate-950">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 left-1/4 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">Customer dashboard</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">Your repairs, in good hands.</h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Follow every booking from confirmation to completion, with clear status and payment details along the way.
            </p>
          </div>
          <Link href="/Book" className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 hover:bg-blue-400">
            <Plus className="h-4 w-4" /> Book a repair
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <article key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconStyle}`}><Icon className="h-5 w-5" /></span>
                </div>
                <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">{stat.value}</p>
              </article>
            );
          })}
        </div>

        <section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-950">Booking history</h2>
              <p className="mt-1 text-sm text-slate-500">Search by reference, service, device, or issue.</p>
            </div>
            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 lg:self-auto"
              aria-label="Refresh bookings"
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
          </div>

          <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search bookings"
                aria-label="Search bookings"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter bookings">
              {filters.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setFilter(item)}
                  aria-pressed={filter === item}
                  className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    filter === item
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mx-5 mb-5 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:mx-6 sm:flex-row sm:items-center sm:justify-between">
              <p role="alert">{error}</p>
              <button type="button" onClick={() => setRefreshKey((key) => key + 1)} className="font-semibold underline underline-offset-2">Try again</button>
            </div>
          )}

          {!error && bookings.length === 0 && (
            <div className="px-6 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Wrench className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-bold text-slate-950">No bookings yet</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">When you book a repair, you’ll find its progress and details here.</p>
              <Link href="/Book" className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700">
                Book your first repair <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {!error && bookings.length > 0 && filteredBookings.length === 0 && (
            <div className="px-6 py-14 text-center">
              <Search className="mx-auto h-7 w-7 text-slate-400" />
              <h3 className="mt-4 font-bold text-slate-900">No matching bookings</h3>
              <p className="mt-1 text-sm text-slate-500">Try another search or choose a different status filter.</p>
            </div>
          )}

          {!error && filteredBookings.length > 0 && (
            <div className="divide-y divide-slate-100 border-t border-slate-100">
              {filteredBookings.map((booking) => (
                <article key={booking.bookingNumber} className="p-5 transition hover:bg-slate-50/70 sm:p-6">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 gap-4">
                      <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 sm:flex">
                        <Wrench className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-base font-bold text-slate-950">{booking.service}</h3>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyle(booking.status)}`}>{booking.status}</span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{booking.device}{booking.issue ? ` · ${booking.issue}` : ''}</p>
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{formatDate(booking.createdAt)}</span>
                          <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" />{booking.preferredTime === 'ASAP' ? 'As soon as possible' : booking.preferredTime}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between sm:pl-16 lg:border-0 lg:pt-0 lg:pl-0">
                      <div>
                        <p className="font-mono text-xs font-semibold tracking-wide text-slate-500">{booking.bookingNumber}</p>
                        <p className="mt-1 text-lg font-bold text-slate-950">{formatAmount(booking.amount)}</p>
                        <p className={`mt-1 text-xs font-semibold ${booking.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {booking.paymentStatus === 'Paid' ? 'Payment complete' : 'Payment pending'}
                        </p>
                      </div>
                      <Link href={`/order/${booking.bookingNumber}`} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
                        View details <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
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
