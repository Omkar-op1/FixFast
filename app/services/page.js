import Link from 'next/link';
import {
  AirVent,
  ArrowRight,
  Gamepad2,
  Headphones,
  Laptop,
  Printer,
  Smartphone,
  Tablet,
  Tv,
  Watch,
} from 'lucide-react';

const categories = [
  { name: 'Smartphone', detail: 'Screen, battery, charging, water damage and software issues.', icon: Smartphone, tone: 'bg-blue-50 text-blue-700' },
  { name: 'Laptop', detail: 'Keyboard, overheating, performance, display and startup issues.', icon: Laptop, tone: 'bg-violet-50 text-violet-700' },
  { name: 'Tablet', detail: 'Cracked screens, battery concerns, charging and software issues.', icon: Tablet, tone: 'bg-cyan-50 text-cyan-700' },
  { name: 'Smart Watch', detail: 'Screen, battery, pairing and charging problems.', icon: Watch, tone: 'bg-rose-50 text-rose-700' },
  { name: 'Air Conditioner', detail: 'Cooling, leakage, noise, remote and odor concerns.', icon: AirVent, tone: 'bg-sky-50 text-sky-700' },
  { name: 'Television', detail: 'Picture, sound, power and connectivity issues.', icon: Tv, tone: 'bg-amber-50 text-amber-700' },
  { name: 'Gaming Console', detail: 'Overheating, controller, startup and software issues.', icon: Gamepad2, tone: 'bg-indigo-50 text-indigo-700' },
  { name: 'Headphones', detail: 'Sound, battery, Bluetooth and cable problems.', icon: Headphones, tone: 'bg-fuchsia-50 text-fuchsia-700' },
  { name: 'Printer', detail: 'Paper jams, printing, connection and ink or toner issues.', icon: Printer, tone: 'bg-emerald-50 text-emerald-700' },
];

export default function ServicesPage() {
  return (
    <div className="bg-white">
      <section className="bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-300">Services</p>
          <div className="mt-4 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">One place to request a device repair.</h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
                Pick the device, choose the closest issue, and share the details needed to create your booking.
              </p>
            </div>
            <Link href="/Book" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 text-sm font-bold text-white hover:bg-blue-400">
              Start a booking <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-9">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">Choose your device</h2>
          <p className="mt-2 text-slate-600">These categories and issue options are available in the online booking flow.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(({ name, detail, icon: Icon, tone }) => (
            <Link key={name} href={`/Book?service=${encodeURIComponent(name)}`} className="group rounded-3xl border border-slate-200 bg-white p-6 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/60">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-xl font-bold text-slate-950">{name}</h3>
              <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{detail}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Choose device <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
          {[
            ['Describe', 'Tell us the device and issue so the request has the right context.'],
            ['Verify', 'Confirm the email address with a one-time verification code.'],
            ['Manage', 'After payment confirmation, find the booking reference and details in My bookings.'],
          ].map(([title, detail], index) => (
            <div key={title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-blue-700 shadow-sm">{String(index + 1).padStart(2, '0')}</span>
              <div><h3 className="font-bold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
