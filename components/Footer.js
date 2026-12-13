import Link from 'next/link';
import { ArrowUpRight, Wrench } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600"><Wrench className="h-5 w-5" /></span>
              <span className="text-xl font-bold">FixFast</span>
            </div>
            <p className="max-w-xs text-sm leading-6 text-slate-400">
              A clearer way to request device repairs and keep track of your booking.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Services</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/services" className="text-slate-400 hover:text-white">Smartphone repair</Link></li>
              <li><Link href="/services" className="text-slate-400 hover:text-white">Laptop repair</Link></li>
              <li><Link href="/services" className="text-slate-400 hover:text-white">TV repair</Link></li>
              <li><Link href="/services" className="text-slate-400 hover:text-white">AC service</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/aboutUs" className="text-slate-400 hover:text-white">About us</Link></li>
              <li><Link href="/pricing" className="text-slate-400 hover:text-white">Pricing</Link></li>
              <li><Link href="/contactUs" className="text-slate-400 hover:text-white">Contact</Link></li>
              <li><Link href="/register/technician" className="inline-flex items-center gap-1 text-slate-400 hover:text-white">Become a technician <ArrowUpRight className="h-3.5 w-3.5" /></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Support</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/contactUs" className="text-slate-400 hover:text-white">Contact us</Link></li>
              <li><Link href="/Book" className="text-slate-400 hover:text-white">Book a repair</Link></li>
              <li><Link href="/order" className="text-slate-400 hover:text-white">My bookings</Link></li>
              <li><Link href="/pricing" className="text-slate-400 hover:text-white">Pricing details</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-7 text-center text-sm text-slate-500">
          <p>© {new Date().getFullYear()} FixFast. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}