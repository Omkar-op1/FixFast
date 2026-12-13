'use client';

import { getSession, signIn } from 'next-auth/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AirVent,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  CreditCard,
  Gamepad2,
  Headphones,
  Laptop,
  LoaderCircle,
  Mail,
  MapPin,
  Printer,
  ShieldCheck,
  Smartphone,
  Tablet,
  Tv,
  Watch,
  Wrench,
} from 'lucide-react';

const devices = [
  { name: 'Smartphone', icon: Smartphone },
  { name: 'Laptop', icon: Laptop },
  { name: 'Tablet', icon: Tablet },
  { name: 'Smart Watch', icon: Watch },
  { name: 'Air Conditioner', icon: AirVent },
  { name: 'Television', icon: Tv },
  { name: 'Gaming Console', icon: Gamepad2 },
  { name: 'Headphones', icon: Headphones },
  { name: 'Printer', icon: Printer },
];

const commonIssues = {
  Smartphone: ['Screen cracked', 'Battery draining fast', 'Not charging', 'Water damage', 'Software issues'],
  Laptop: ['Keyboard not working', 'Overheating', 'Slow performance', 'Screen issues', "Won't turn on"],
  'Air Conditioner': ['Not cooling', 'Water leakage', 'Strange noises', 'Remote not working', 'Bad odor'],
  Tablet: ['Cracked screen', 'Battery issue', 'Charging problem', 'Software issue'],
  'Smart Watch': ['Cracked screen', 'Battery issue', 'Pairing problem', 'Not charging'],
  Television: ['No picture', 'No sound', 'Won’t turn on', 'Connectivity issue'],
  'Gaming Console': ['Overheating', 'Controller issue', 'Won’t turn on', 'Software issue'],
  Headphones: ['No sound', 'Battery issue', 'Bluetooth issue', 'Damaged cable'],
  Printer: ['Paper jam', 'Not printing', 'Connection issue', 'Ink or toner issue'],
};

const promos = { FASTFIX20: 20, SUMMER15: 15, QUICK10: 10 };
const basePrice = 200;
const steps = ['Device', 'Issue', 'Details', 'Email code', 'Payment'];

async function loadRazorpay() {
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [issue, setIssue] = useState('');
  const [bookingDetails, setBookingDetails] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    preferredTime: 'ASAP',
  });
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [otp, setOtp] = useState('');
  const [pendingBookingId, setPendingBookingId] = useState('');
  const [pendingPaymentResponse, setPendingPaymentResponse] = useState(null);
  const [bookingResult, setBookingResult] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const service = params.get('service') || '';
    const serviceDevice = devices.find(({ name }) => service.toLowerCase().includes(name.toLowerCase()));
    const queryIssue = params.get('issue');
    if (serviceDevice) setSelectedDevice(serviceDevice.name);
    if (queryIssue) setIssue(queryIssue);
    if (serviceDevice && queryIssue) setStep(3);
    else if (serviceDevice) setStep(2);
  }, []);

  const total = Math.round(basePrice * (100 - discount)) / 100;
  const updateDetails = (field, value) => {
    setBookingDetails((details) => ({ ...details, [field]: value }));
  };

  const sendOtp = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const response = await fetch('/api/auth/booking-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingDetails),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send the email code.');
      setNotice(`A 6-digit code has been sent to ${bookingDetails.email}.`);
      setStep(4);
    } catch (requestError) {
      setError(requestError.message || 'Unable to send the email code.');
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await signIn('email-otp', {
        redirect: false,
        email: bookingDetails.email,
        code: otp,
      });
      if (!result?.ok || result.error) {
        throw new Error(
          result?.status === 401
            ? 'That code was not accepted. Check the email address and latest 6-digit code, then try again.'
            : 'Email verification could not be completed. Please try again.',
        );
      }
      await getSession();
      setNotice('Email verified. You’re signed in and ready to book.');
      setStep(5);
    } catch (verificationError) {
      setError(verificationError.message || 'Unable to verify your email.');
    } finally {
      setBusy(false);
    }
  };

  const verifyPayment = async (paymentResponse) => {
    setPendingPaymentResponse(paymentResponse);
    setBusy(true);
    setError('');
    try {
      const verificationResponse = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentResponse),
      });
      const verification = await verificationResponse.json();
      if (!verificationResponse.ok) {
        throw new Error(verification.error || 'We could not confirm your payment yet.');
      }
      setPendingPaymentResponse(null);
      setBookingResult(verification.booking);
      setStep(6);
    } catch (verificationError) {
      setError(
        `${verificationError.message || 'Unable to confirm your payment.'} Your payment may have succeeded. Retry confirmation below; do not pay again.`,
      );
    } finally {
      setBusy(false);
    }
  };

  const startPayment = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Payment checkout could not load. Check your connection and try again.');

      const response = await fetch('/api/Book-repair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device: selectedDevice,
          issue,
          preferredTime: bookingDetails.preferredTime,
          promoCode: discount ? promoCode : '',
          bookingId: pendingBookingId || undefined,
        }),
      });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error || 'Unable to start your payment.');
      setPendingBookingId(order.bookingId);

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'FixFast',
        description: `${selectedDevice} repair`,
        order_id: order.razorpayOrderId,
        prefill: order.customer,
        theme: { color: '#2563eb' },
        handler: verifyPayment,
        modal: {
          ondismiss: () => {
            setBusy(false);
            setNotice('Payment was not completed. Your booking is saved as pending.');
          },
        },
      });
      checkout.open();
    } catch (paymentError) {
      setError(paymentError.message || 'Unable to start your payment.');
      setBusy(false);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <Wrench className="h-6 w-6" />
          </span>
          <p className="mt-5 text-sm font-bold uppercase tracking-[0.16em] text-blue-600">Repair request</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Book your repair</h1>
          <p className="mt-3 text-slate-600">Share the issue, verify your email, and confirm the online booking payment.</p>
        </div>

        {step < 6 && (
          <div className="mx-auto mt-10 flex max-w-3xl items-center">
            {steps.map((label, index) => {
              const number = index + 1;
              const complete = step > number;
              return (
                <div key={label} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                      complete ? 'bg-emerald-500 text-white' : step === number ? 'bg-blue-600 text-white' : 'bg-white text-slate-400 ring-1 ring-slate-200'
                    }`}>
                      {complete ? <Check className="h-4 w-4" /> : number}
                    </span>
                    <span className={`mt-2 hidden text-xs font-semibold sm:block ${step >= number ? 'text-slate-800' : 'text-slate-400'}`}>{label}</span>
                  </div>
                  {index < steps.length - 1 && <span className={`mx-2 mb-5 h-px flex-1 sm:mx-4 ${step > number ? 'bg-emerald-300' : 'bg-slate-200'}`} />}
                </div>
              );
            })}
          </div>
        )}

        <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          {error && <div role="alert" aria-live="assertive" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          {notice && <div role="status" className="mb-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">{notice}</div>}

          {step === 1 && (
            <section>
              <h2 className="text-xl font-bold text-slate-950">What needs fixing?</h2>
              <p className="mt-1 text-sm text-slate-500">Choose the device you need help with.</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {devices.map(({ name, icon: Icon }) => (
                  <button
                    type="button"
                    key={name}
                    onClick={() => { setSelectedDevice(name); setStep(2); setError(''); }}
                    className="group rounded-2xl border border-slate-200 p-4 text-left hover:border-blue-300 hover:bg-blue-50/60"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600"><Icon className="h-5 w-5" /></span>
                    <span className="mt-3 block text-sm font-semibold text-slate-800">{name}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <button onClick={() => setStep(1)} className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-blue-600"><ArrowLeft className="h-4 w-4" /> Devices</button>
              <h2 className="text-xl font-bold text-slate-950">What’s wrong with your {selectedDevice.toLowerCase()}?</h2>
              <p className="mt-1 text-sm text-slate-500">Choose a common issue or describe it in your own words.</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {(commonIssues[selectedDevice] || []).map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => { setIssue(item); setError(''); }}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-medium ${issue === item ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-700 hover:border-blue-200'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <label className="mt-6 block text-sm font-semibold text-slate-700">
                Describe the issue
                <textarea
                  rows={3}
                  value={issue}
                  onChange={(event) => setIssue(event.target.value)}
                  placeholder="Add any useful details for your technician..."
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </label>
              <button
                onClick={() => issue.trim() ? setStep(3) : setError('Choose an issue or add a short description.')}
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 font-semibold text-white hover:bg-blue-700 sm:w-auto"
              >
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            </section>
          )}

          {step === 3 && (
            <section>
              <button onClick={() => setStep(2)} className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-blue-600"><ArrowLeft className="h-4 w-4" /> Issue</button>
              <h2 className="text-xl font-bold text-slate-950">Where should we meet you?</h2>
              <p className="mt-1 text-sm text-slate-500">We’ll use your email to verify and create your customer account.</p>
              <form onSubmit={sendOtp} className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  ['name', 'Full name', 'text', 'Jane Smith'],
                  ['email', 'Email address', 'email', 'you@example.com'],
                  ['phone', 'Phone number', 'tel', '+91 98765 43210'],
                ].map(([field, label, type, placeholder]) => (
                  <label key={field} className={`text-sm font-semibold text-slate-700 ${field === 'name' ? 'sm:col-span-2' : ''}`}>
                    {label}
                    <input
                      type={type}
                      required
                      autoComplete={field === 'name' ? 'name' : field}
                      value={bookingDetails[field]}
                      onChange={(event) => updateDetails(field, event.target.value)}
                      placeholder={placeholder}
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </label>
                ))}
                <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
                  Service address
                  <textarea
                    required
                    rows={2}
                    value={bookingDetails.address}
                    onChange={(event) => updateDetails('address', event.target.value)}
                    placeholder="House, street, city and postal code"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
                  Preferred time
                  <select
                    value={bookingDetails.preferredTime}
                    onChange={(event) => updateDetails('preferredTime', event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  >
                    <option value="ASAP">As soon as possible</option>
                    <option value="MORNING">Morning (9 AM–12 PM)</option>
                    <option value="AFTERNOON">Afternoon (12–4 PM)</option>
                    <option value="EVENING">Evening (4–8 PM)</option>
                  </select>
                </label>
                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Promo code (optional)</label>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={promoCode}
                      onChange={(event) => { setPromoCode(event.target.value.toUpperCase()); setDiscount(0); }}
                      placeholder="FASTFIX20"
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextDiscount = promos[promoCode.trim().toUpperCase()];
                        setDiscount(nextDiscount || 0);
                        setNotice(nextDiscount ? `${nextDiscount}% discount applied.` : promoCode ? 'That promo code is not valid.' : '');
                      }}
                      className="rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Apply
                    </button>
                  </div>
                </div>
                <button disabled={busy} className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70 sm:col-span-2">
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  Email me a verification code
                </button>
              </form>
            </section>
          )}

          {step === 4 && (
            <form onSubmit={verifyOtp} className="mx-auto max-w-md py-4 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Mail className="h-6 w-6" /></span>
              <h2 className="mt-5 text-xl font-bold text-slate-950">Check your inbox</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">Enter the 6-digit code we sent to <strong>{bookingDetails.email}</strong>. It expires in 10 minutes.</p>
              <label className="sr-only" htmlFor="booking-otp">Verification code</label>
              <input
                id="booking-otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                pattern="[0-9]{6}"
                required
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="mx-auto mt-6 block w-full max-w-xs rounded-xl border border-slate-200 px-4 py-4 text-center text-2xl font-bold tracking-[0.4em] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
              <button disabled={busy} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70">
                {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                Verify email & sign in
              </button>
              <button type="button" onClick={() => { setOtp(''); setStep(3); setNotice(''); }} className="mt-4 text-sm font-semibold text-slate-500 hover:text-blue-600">Change details or request another code</button>
            </form>
          )}

          {step === 5 && (
            <section>
              <h2 className="text-xl font-bold text-slate-950">Review and pay</h2>
              <p className="mt-1 text-sm text-slate-500">Your account is verified. Payment is securely processed by Razorpay.</p>
              <div className="mt-6 grid gap-5 md:grid-cols-[1fr_260px]">
                <div className="space-y-4">
                  <div className="rounded-2xl bg-slate-50 p-5">
                    <h3 className="font-bold text-slate-900">{selectedDevice} repair</h3>
                    <p className="mt-1 text-sm text-slate-600">{issue}</p>
                    <p className="mt-4 flex items-center gap-2 text-sm text-slate-600"><Clock3 className="h-4 w-4 text-blue-600" /> {bookingDetails.preferredTime === 'ASAP' ? 'As soon as possible' : bookingDetails.preferredTime}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-5">
                    <h3 className="font-bold text-slate-900">Service address</h3>
                    <p className="mt-2 text-sm text-slate-600">{bookingDetails.name} · {bookingDetails.phone}</p>
                    <p className="mt-1 flex gap-2 text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />{bookingDetails.address}</p>
                  </div>
                </div>
                <aside className="rounded-2xl border border-slate-200 p-5">
                  <h3 className="font-bold text-slate-900">Payment summary</h3>
                  <div className="mt-4 flex justify-between text-sm text-slate-600"><span>Online booking payment</span><span>₹{basePrice}</span></div>
                  {discount > 0 && <div className="mt-2 flex justify-between text-sm text-emerald-700"><span>Discount ({discount}%)</span><span>−₹{basePrice - total}</span></div>}
                  <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 font-bold text-slate-950"><span>Total</span><span>₹{total}</span></div>
                  <p className="mt-4 text-xs leading-5 text-slate-500">This online payment is not a device-specific repair estimate. Confirm any additional work and its cost before proceeding.</p>
                  {pendingPaymentResponse ? (
                    <button onClick={() => verifyPayment(pendingPaymentResponse)} disabled={busy} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70">
                      {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                      {busy ? 'Confirming payment…' : 'Retry payment confirmation'}
                    </button>
                  ) : (
                    <button onClick={startPayment} disabled={busy} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70">
                      {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
                      Pay ₹{total}
                    </button>
                  )}
                  {!pendingPaymentResponse && <button onClick={() => setStep(3)} className="mt-3 w-full text-sm font-semibold text-slate-500 hover:text-blue-600">Edit details</button>}
                </aside>
              </div>
            </section>
          )}

          {step === 6 && bookingResult && (
            <section className="mx-auto max-w-xl py-4">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check className="h-8 w-8" /></span>
              <p className="mt-5 text-center text-sm font-bold uppercase tracking-[0.16em] text-emerald-600">Payment confirmed</p>
              <h2 className="mt-2 text-center text-2xl font-bold text-slate-950">Your repair is booked</h2>
              <p className="mt-2 text-center text-sm text-slate-600">We’ve sent your booking confirmation to {bookingResult.email}.</p>
              <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Booking number</p><p className="mt-1 break-all font-mono text-sm font-bold text-slate-950">{bookingResult.bookingNumber}</p></div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">Paid</span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                  <div><dt className="text-slate-500">Service</dt><dd className="mt-1 font-semibold text-slate-900">{bookingResult.service}</dd></div>
                  <div><dt className="text-slate-500">Amount paid</dt><dd className="mt-1 font-semibold text-slate-900">₹{bookingResult.amount}</dd></div>
                  <div><dt className="text-slate-500">Issue</dt><dd className="mt-1 font-semibold text-slate-900">{bookingResult.issue}</dd></div>
                  <div><dt className="text-slate-500">Preferred time</dt><dd className="mt-1 font-semibold text-slate-900">{bookingResult.preferredTime === 'ASAP' ? 'As soon as possible' : bookingResult.preferredTime}</dd></div>
                  <div className="col-span-2"><dt className="text-slate-500">Service address</dt><dd className="mt-1 font-semibold text-slate-900">{bookingResult.address}</dd></div>
                </dl>
              </div>
              <Link href={`/order/${bookingResult.bookingNumber}`} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 font-semibold text-white hover:bg-blue-700">
                View booking details <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          )}
        </div>

        {step < 6 && <p className="mx-auto mt-5 flex max-w-3xl items-center justify-center gap-2 text-center text-xs text-slate-500"><ShieldCheck className="h-4 w-4 text-emerald-500" />Your contact details are used to verify and manage this repair request.</p>}
      </div>
    </div>
  );
}
