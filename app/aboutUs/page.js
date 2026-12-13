import Link from 'next/link';
import { ArrowRight, ClipboardCheck, Eye, Layers3 } from 'lucide-react';

const principles = [
  { icon: Eye, title: 'Clear expectations', text: 'Show the booking steps and the checkout amount before asking you to pay.' },
  { icon: ClipboardCheck, title: 'Useful details', text: 'Collect the device, issue, contact, and visit information needed to create a repair request.' },
  { icon: Layers3, title: 'A record you can return to', text: 'Keep confirmed booking details accessible from your customer account.' },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-300">About FixFast</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Repair booking should feel simple, not uncertain.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">FixFast helps customers submit repair requests and manage the booking online, from describing an issue through payment confirmation.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-700">Our approach</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">Useful information at every step.</h2>
          </div>
          <div className="space-y-5">
            {principles.map(({ icon: Icon, title, text }) => (
              <article key={title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Icon className="h-5 w-5" /></span>
                <div><h3 className="font-bold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-blue-700 p-8 text-white sm:p-10 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">Have a device that needs attention?</h2>
            <p className="mt-2 text-blue-100">Start a repair request or get in touch with the FixFast team.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/Book" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-blue-800 hover:bg-blue-50">Book a repair <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/contactUs" className="inline-flex h-11 items-center rounded-xl border border-white/40 px-4 text-sm font-semibold text-white hover:bg-white/10">Contact</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
