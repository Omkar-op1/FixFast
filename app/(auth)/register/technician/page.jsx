'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Wrench } from 'lucide-react';

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
};

export default function TechnicianRegisterPage() {
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          firstname: formData.firstName,
          lastname: formData.lastName,
          phone: formData.phone,
          userType: 'technician',
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Registration failed. Please try again.');
      router.push('/login?registered=technician');
    } catch (requestError) {
      setError(requestError.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass = 'mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-500';
  const labelClass = 'block text-sm font-semibold text-slate-700';

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-14 sm:px-6">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,.08)] sm:p-9">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Wrench className="h-6 w-6" /></span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Technician account</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Create your sign-in</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600">Use your contact details to create a technician account. Booking requests assigned to your account will appear in the technician workspace.</p>
          <p className="mt-4 text-sm text-slate-600">Already registered? <Link href="/login" className="font-semibold text-blue-700 hover:text-blue-900">Sign in</Link></p>
        </div>

        {error && <p className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">{error}</p>}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className={labelClass}>First name</label>
              <input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required maxLength={80} autoComplete="given-name" className={inputClass} />
            </div>
            <div>
              <label htmlFor="lastName" className={labelClass}>Last name</label>
              <input id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} required maxLength={80} autoComplete="family-name" className={inputClass} />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>Email address</label>
              <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required autoComplete="email" className={inputClass} />
            </div>
            <div>
              <label htmlFor="phone" className={labelClass}>Phone number</label>
              <input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} required maxLength={32} autoComplete="tel" className={inputClass} />
            </div>
            <div>
              <label htmlFor="password" className={labelClass}>Password</label>
              <input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required minLength={8} maxLength={128} autoComplete="new-password" className={inputClass} />
            </div>
            <div>
              <label htmlFor="confirmPassword" className={labelClass}>Confirm password</label>
              <input id="confirmPassword" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} required minLength={8} maxLength={128} autoComplete="new-password" className={inputClass} />
            </div>
          </div>
          <button type="submit" disabled={isLoading} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading ? 'Creating account…' : 'Create technician account'} {!isLoading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <p className="mt-5 text-center text-xs leading-5 text-slate-500">
          Need a customer account instead? <Link href="/register" className="font-semibold text-blue-700 hover:text-blue-900">Register here</Link>
        </p>
      </div>
    </div>
  );
}
