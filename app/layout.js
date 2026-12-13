import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import SessionProvider from "@/components/SessionProvider";

import Footer from '@/components/Footer';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap'
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'FixFast | Book a device repair',
    template: '%s | FixFast'
  },
  description: 'Book a repair for your phone, laptop, tablet, appliance, and more. Describe the issue, verify your email, and manage your booking online.',
  keywords: ['electronics repair', 'phone repair', 'laptop repair', 'appliance service', 'technician booking', 'fast repair'],
  openGraph: {
    title: 'FixFast | Book a device repair',
    description: 'Book a repair for your phone, laptop, tablet, appliance, and more.',
    url: '/',
    siteName: 'FixFast',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'FixFast Repair Services',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FixFast | Book a device repair',
    description: 'Book a repair for your phone, laptop, tablet, appliance, and more.',
    images: ['/og-image.jpg'],
  },
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({ children }) {
  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <html lang="en">
      
      <body className={`${inter.variable} min-h-screen flex flex-col`}>
      <SessionProvider>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        </SessionProvider>
        {googleMapsApiKey ? (
          <script
            src={`https://maps.googleapis.com/maps/api/js?key=${googleMapsApiKey}&libraries=places`}
            async
            defer
          />
        ) : null}
      </body>
    </html>
  );
}