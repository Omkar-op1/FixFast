'use client';

import { Menu, X, UserRound, Wrench } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';

export default function Header() {
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/aboutUs', label: 'About Us' },
    { href: '/contactUs', label: 'Contact' },
    ...(session?.user?.role === 'customer' ? [{ href: '/order', label: 'My bookings' }] : []),
    ...(session?.user?.role === 'technician' ? [{ href: '/tech', label: 'Technician workspace' }] : []),
  ];

  const NavLinks = ({ mobile = false }) =>
    navLinks.map((item) => {
      const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
      return (
        <Link
          key={item.href}
          href={item.href}
          className={`${mobile ? 'rounded-xl px-4 py-3' : 'px-1 py-2'} text-sm font-semibold ${
            active ? 'text-blue-600' : 'text-slate-600 hover:text-slate-950'
          } ${mobile && active ? 'bg-blue-50' : ''}`}
          onClick={() => mobile && setMobileMenuOpen(false)}
        >
          {item.label}
        </Link>
      );
    });

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <Wrench className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-950">FixFast</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLinks />
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {session ? (
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700" title={session.user?.name}>
                <UserRound className="h-4 w-4" />
              </span>
              <button
                onClick={() => signOut()}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Login
            </Link>
          )}

          <Link
            href="/Book"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
          >
            Book Now
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-xl md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1">
            <NavLinks mobile />
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
              <Link
                href={session ? '/' : '/login'}
                className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700"
                onClick={() => session ? signOut() : setMobileMenuOpen(false)}
              >
                {session ? 'Logout' : 'Login'}
              </Link>
              <Link
                href="/Book"
                className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                Book Now
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
