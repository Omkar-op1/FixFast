"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  CreditCard,
  Laptop,
  MailCheck,
  ShieldCheck,
  Smartphone,
  Tablet,
  Tv,
  Wrench,
} from "lucide-react";

const services = [
  { name: "Smartphone", detail: "Screens, batteries, charging and more", icon: Smartphone, tone: "bg-blue-50 text-blue-700" },
  { name: "Laptop", detail: "Performance, display and hardware issues", icon: Laptop, tone: "bg-violet-50 text-violet-700" },
  { name: "Tablet", detail: "Display, charging and software concerns", icon: Tablet, tone: "bg-cyan-50 text-cyan-700" },
  { name: "Television", detail: "Picture, sound and connectivity issues", icon: Tv, tone: "bg-amber-50 text-amber-700" },
];

const steps = [
  { icon: Wrench, number: "01", title: "Describe the repair", text: "Choose a device and tell us what is going wrong." },
  { icon: MailCheck, number: "02", title: "Verify your email", text: "Confirm your email address with a one-time code." },
  { icon: CreditCard, number: "03", title: "Confirm your booking", text: "Complete the secure online payment and keep your booking reference." },
];

export default function Home() {
  const [query, setQuery] = useState("");

  function handleSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("issue", query.trim());
    window.location.href = `/Book${params.size ? `?${params.toString()}` : ""}`;
  }

  return (
    <div className="overflow-hidden bg-white">
      <section className="relative isolate">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_15%,rgba(96,165,250,.20),transparent_35%),linear-gradient(135deg,#f8fafc_0%,#eff6ff_58%,#f8fafc_100%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-sm font-semibold text-blue-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Device repair bookings, made clearer
            </div>
            <h1 className="mt-6 max-w-3xl text-5xl font-bold leading-[1.04] tracking-[-0.05em] text-slate-950 sm:text-6xl lg:text-[68px]">
              Get your device back to <span className="text-blue-600">doing its thing.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Request a repair for your phone, laptop, tablet, TV, and more. Share the issue, verify your email, and manage the booking online.
            </p>

            <form
              className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_18px_50px_rgba(15,23,42,.10)] sm:flex-row"
              onSubmit={handleSearch}
            >
              <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Wrench className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-12 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  placeholder="Describe the issue, e.g. phone won't charge"
                  aria-label="Describe your repair issue"
                />
              </label>
              <button className="flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">
                Start a booking <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-600">
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Email verification before payment</span>
              <span className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Booking reference after confirmation</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -inset-8 -z-10 rounded-full bg-blue-200/50 blur-3xl" />
            <div className="rounded-[30px] border border-white bg-white p-4 shadow-[0_24px_80px_rgba(30,64,175,.15)]">
              <div className="rounded-[24px] bg-slate-950 p-6 text-white sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">A simpler process</p>
                    <h2 className="mt-3 text-2xl font-bold">Your repair, step by step</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-300">Know what to expect before you get started.</p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600"><ShieldCheck className="h-6 w-6" /></span>
                </div>
                <div className="mt-8 space-y-3">
                  {steps.map(({ icon: Icon, number, title }) => (
                    <div key={number} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-200"><Icon className="h-5 w-5" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-400">{number}</p>
                        <p className="mt-1 font-semibold">{title}</p>
                      </div>
                      <Check className="h-4 w-4 text-emerald-400" />
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-xs leading-5 text-slate-400">Payment is handled securely through Razorpay. Your booking details are available after confirmation.</p>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-xl sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-5 w-5" /></span>
              <div><p className="text-xs text-slate-500">Account</p><p className="text-sm font-bold text-slate-900">Bookings in one place</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-600">Repair categories</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">What needs attention?</h2>
            <p className="mt-3 max-w-2xl text-slate-600">Choose a device to see the issue options available in the booking flow.</p>
          </div>
          <Link href="/services" className="hidden items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900 sm:flex">
            All services <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ name, detail, icon: Icon, tone }) => (
            <Link key={name} href={`/Book?service=${encodeURIComponent(name)}`} className="group rounded-3xl border border-slate-200 bg-white p-6 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/60">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-xl font-bold text-slate-950">{name}</h3>
              <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{detail}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-700">Book this device <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-600">How it works</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">A straightforward booking journey</h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map(({ number, title, text }) => (
              <div key={number} className="rounded-3xl border border-slate-200 bg-white p-7">
                <span className="text-sm font-bold text-blue-700">{number}</span>
                <h3 className="mt-5 text-xl font-bold text-slate-950">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-[32px] bg-blue-700 p-8 text-white sm:p-12">
          <div className="flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-200">Ready when you are</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">Start with what’s not working.</h2>
              <p className="mt-4 text-lg leading-7 text-blue-100">Create a repair request and keep the booking reference handy for updates.</p>
            </div>
            <Link href="/Book" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-blue-800 shadow-lg hover:bg-blue-50">
              Book a repair <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
