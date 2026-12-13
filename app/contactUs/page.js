'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Mail, MessageSquareText, ShieldCheck } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitMessage(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send your message.');
      setNotice(result.message);
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (requestError) {
      setError(requestError.message || 'Unable to send your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-slate-50">
      <section className="bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-16 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-300">Contact</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">How can we help?</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">Send a message to the FixFast team or review a booking from your account.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_.7fr] lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><MessageSquareText className="h-5 w-5" /></span>
            <div>
              <h2 className="text-xl font-bold text-slate-950">Send us a message</h2>
              <p className="mt-1 text-sm text-slate-500">We will reply to the email address you provide.</p>
            </div>
          </div>

          <form onSubmit={submitMessage} className="mt-7 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold text-slate-700">Name</label>
                <input id="contact-name" name="name" value={form.name} onChange={updateField} required maxLength={100} autoComplete="name" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-500" />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
                <input id="contact-email" name="email" type="email" value={form.email} onChange={updateField} required maxLength={254} autoComplete="email" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-500" />
              </div>
            </div>
            <div>
              <label htmlFor="contact-phone" className="mb-2 block text-sm font-semibold text-slate-700">Phone <span className="font-normal text-slate-400">(optional)</span></label>
              <input id="contact-phone" name="phone" type="tel" value={form.phone} onChange={updateField} maxLength={32} autoComplete="tel" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold text-slate-700">Message</label>
              <textarea id="contact-message" name="message" value={form.message} onChange={updateField} required maxLength={3000} rows={5} className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm leading-6 text-slate-950 outline-none transition focus:border-blue-500" />
              <p className="mt-2 text-right text-xs text-slate-400">{form.message.length}/3000</p>
            </div>

            {error && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800" role="alert">{error}</p>}
            {notice && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{notice}</p>}

            <button type="submit" disabled={submitting} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
              {submitting ? 'Sending…' : 'Send message'} <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        <aside className="space-y-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-5 w-5" /></span>
            <h2 className="mt-5 text-lg font-bold text-slate-950">Need booking help?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Sign in to find your booking reference, payment status, and saved repair details.</p>
            <Link href="/order" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900">Go to My bookings <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-700"><Mail className="h-5 w-5" /></span>
            <h2 className="mt-5 text-lg font-bold text-slate-950">Email delivery</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Contact messages are sent to the configured support mailbox. If delivery is temporarily unavailable, the form will show an error so you can try again.</p>
          </div>
        </aside>
      </section>
    </div>
  );
}
