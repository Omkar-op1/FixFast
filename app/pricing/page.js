import Link from 'next/link';
import { ArrowRight, BadgeInfo, CreditCard, ShieldCheck } from 'lucide-react';

export default function PricingPage() {
  return (
    <div className="bg-white">
      <section className="bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-300">Pricing</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Know what checkout charges before you book.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">The current online booking flow has one clear payment amount. Repair estimates are not listed by device on this website.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_.8fr] lg:px-8">
        <div className="rounded-3xl border border-blue-100 bg-blue-50/70 p-8 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm"><CreditCard className="h-6 w-6" /></div>
          <p className="mt-8 text-sm font-bold uppercase tracking-[0.14em] text-blue-800">Online booking payment</p>
          <p className="mt-2 text-5xl font-bold tracking-tight text-slate-950">₹200</p>
          <p className="mt-4 max-w-xl leading-7 text-slate-700">This is the amount currently used by the online checkout before any valid promotion. The final amount is shown before you continue to Razorpay.</p>
          <Link href="/Book" className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700">
            Start a booking <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex flex-col justify-center rounded-3xl border border-slate-200 bg-white p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="h-5 w-5" /></div>
          <h2 className="mt-5 text-2xl font-bold text-slate-950">Repair costs depend on the diagnosis</h2>
          <p className="mt-3 leading-7 text-slate-600">This website does not publish device-specific parts or labor estimates. The online payment amount should not be treated as a quoted total for every possible repair. Confirm any additional work and its cost before proceeding with a technician.</p>
          <p className="mt-5 flex items-start gap-2 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            <BadgeInfo className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
            Any active promo code and its discount are reflected in checkout before payment.
          </p>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-950">What happens after payment?</h2>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {[
              ['Confirmation', 'A successful payment is verified before the booking is marked confirmed.'],
              ['Reference', 'Your booking receives a readable reference such as FF-2026-000123.'],
              ['Details', 'Sign in and open My bookings to review the saved booking information.'],
            ].map(([title, detail]) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-bold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
