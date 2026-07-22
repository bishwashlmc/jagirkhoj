'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Briefcase } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  
  const [role, setRole] = useState<'jobseeker' | 'employer'>('jobseeker');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    full_name: '',
    company_name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    industry: '',
  });

  const [emailTouched, setEmailTouched] = useState(false);
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'employer' || roleParam === 'jobseeker') {
      setRole(roleParam);
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const checkPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, text: '', color: 'bg-transparent' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[a-zA-Z]/.test(pass) && /[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score, text: 'Weak', color: 'bg-red-500 w-1/3' };
    if (score === 3) return { score, text: 'Medium', color: 'bg-amber-500 w-2/3' };
    return { score, text: 'Strong', color: 'bg-green-500 w-full' };
  };

  const pwdStrength = checkPasswordStrength(form.password);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isEmailValid) {
      setError('Please enter a valid email address format.');
      return;
    }

    if (pwdStrength.score <= 2) {
      setError('Please choose a stronger password before continuing.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    const body = role === 'jobseeker'
      ? { full_name: form.full_name, email: form.email, password: form.password, phone: form.phone }
      : { company_name: form.company_name, email: form.email, password: form.password, phone: form.phone, location: form.location, industry: form.industry };

    try {
      const res = await api.post(`/auth/${role}/register`, body);
      const data = res.data;

      await login(data.access_token, data.role, data.user_id);
      
      setSuccess('Registration successful! Redirecting...');
      setTimeout(() => router.push('/dashboard'), 1200);
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Registration failed';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4 py-12">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-8 rounded-2xl shadow-sm w-full max-w-md">

        {/* Logo Brand */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="bg-[#E63946] rounded-lg p-1.5 flex items-center justify-center shadow-sm">
              <Briefcase className="text-white" size={20} />
            </div>
            <span className="text-xl font-semibold text-gray-900 dark:text-white">
              Jagir<span className="text-[#E63946]">Khoj</span>
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Create your credentials to get started</p>
        </div>

        {/* Dynamic Role Toggle Switches */}
        <div className="flex bg-gray-100 dark:bg-gray-700/50 rounded-xl p-1 gap-1 mb-6">
          <button
            type="button"
            onClick={() => { setRole('jobseeker'); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
              role === 'jobseeker'
                ? 'bg-white dark:bg-gray-800 text-[#E63946] shadow-sm border border-gray-200/50 dark:border-gray-700'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            Job Seeker
          </button>
          <button
            type="button"
            onClick={() => { setRole('employer'); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
              role === 'employer'
                ? 'bg-white dark:bg-gray-800 text-[#E63946] shadow-sm border border-gray-200/50 dark:border-gray-700'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}
          >
            Employer
          </button>
        </div>

        {/* Dynamic Form Container */}
        <form onSubmit={handleRegister}>
          {/* Upgraded: Added HTML fieldset block to freeze inputs on loading state */}
          <fieldset disabled={loading} className="space-y-4">
            
            {role === 'jobseeker' && (
              <div>
                <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  required
                  value={form.full_name}
                  onChange={handleChange}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                  placeholder="Bishwash Lamichhane"
                />
              </div>
            )}

            {role === 'employer' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Company Name</label>
                  <input
                    type="text"
                    name="company_name"
                    required
                    value={form.company_name}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                    placeholder="Company Name Pvt. Ltd."
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Industry Sector</label>
                  <select
                    name="industry"
                    value={form.industry}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-3 py-2.5 outline-none focus:border-[#E63946] text-sm text-gray-800 dark:text-white bg-white dark:bg-gray-900"
                  >
                    <option value="">Select Industry</option>
                    <option>IT & Technology</option>
                    <option>Education</option>
                    <option>Finance</option>
                    <option>Healthcare</option>
                    <option>Hospitality</option>
                    <option>Engineering</option>
                    <option>NGO/INGO</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                    placeholder="Kathmandu"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Email Address</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onBlur={() => setEmailTouched(true)}
                onChange={handleChange}
                className={`w-full border rounded-xl px-4 py-2.5 outline-none focus:ring-2 text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all ${
                  emailTouched && !isEmailValid
                    ? 'border-red-500 focus:ring-red-500/10 focus:border-red-500'
                    : 'border-gray-300 dark:border-gray-600 focus:ring-red-500/20 focus:border-[#E63946]'
                }`}
                placeholder="name@email.com"
              />
              {emailTouched && !isEmailValid && (
                <p className="text-[10px] text-red-500 mt-1 font-medium">Please enter a valid email address structure.</p>
              )}
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                placeholder="98XXXXXXXX"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Password</label>
              <input
                type="password"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                placeholder="••••••••"
              />
              
              {form.password && (
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    <span>Strength:</span>
                    <span className={
                      pwdStrength.text === 'Weak' ? 'text-red-500' :
                      pwdStrength.text === 'Medium' ? 'text-amber-500' : 'text-green-500'
                    }>{pwdStrength.text}</span>
                  </div>
                  
                  <div className="h-1 bg-gray-150 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${pwdStrength.color}`}></div>
                  </div>
                  
                  {pwdStrength.score <= 2 && (
                    <p className="text-[9px] text-gray-400 dark:text-gray-500 leading-normal">
                      Password must be at least 6 characters and contain a mix of letters and numbers.
                    </p>
                  )}
                </div>
              )}
            </div>

            {error && <p className="text-red-500 text-xs font-medium bg-red-50/50 dark:bg-red-500/10 p-2.5 rounded-lg border border-red-200/30">{error}</p>}
            {success && <p className="text-green-600 text-xs font-medium bg-green-50/50 dark:bg-green-500/10 p-2.5 rounded-lg border border-green-200/30">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 bg-[#E63946] hover:bg-[#c1121f] disabled:bg-gray-300 text-white font-semibold rounded-xl text-sm transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </fieldset>
      </form>
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-[#E63946] font-semibold hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-gray-400 animate-pulse">Loading onboarding session...</div>}>
      <RegisterFormContent />
    </Suspense>
  );
}