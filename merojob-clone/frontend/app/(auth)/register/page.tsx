'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Briefcase } from 'lucide-react';

export default function RegisterPage() {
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const body = role === 'jobseeker'
      ? { full_name: form.full_name, email: form.email, password: form.password, phone: form.phone }
      : { company_name: form.company_name, email: form.email, password: form.password, phone: form.phone, location: form.location, industry: form.industry };

    try {
      const res = await fetch(`http://127.0.0.1:8000/auth/${role}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || 'Registration failed');
        return;
      }

      localStorage.setItem('token', data.access_token);
localStorage.setItem('role', data.role);
localStorage.setItem('user_id', data.user_id);
setSuccess('Registration successful! Redirecting...');
setTimeout(() => window.location.href = '/dashboard', 1500);

    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Briefcase className="text-red-500" size={32} />
            <span className="text-2xl font-bold">
              Jagir<span className="text-red-500">Khoj</span>
            </span>
          </div>
          <p className="text-gray-500">Create your account</p>
        </div>

        {/* Role Toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
          <button
            onClick={() => setRole('jobseeker')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              role === 'jobseeker' ? 'bg-white text-red-500 shadow' : 'text-gray-500'
            }`}
          >
            Job Seeker
          </button>
          <button
            onClick={() => setRole('employer')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              role === 'employer' ? 'bg-white text-red-500 shadow' : 'text-gray-500'
            }`}
          >
            Employer
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-4">

          {/* Job Seeker Fields */}
          {role === 'jobseeker' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                name="full_name"
                required
                value={form.full_name}
                onChange={handleChange}
                className="w-full border rounded-lg px-4 py-2 outline-none focus:border-red-400 text-gray-700"
                placeholder="Bishwash Lamichhane"
              />
            </div>
          )}

          {/* Employer Fields */}
          {role === 'employer' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                <input
                  type="text"
                  name="company_name"
                  required
                  value={form.company_name}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-4 py-2 outline-none focus:border-red-400 text-gray-700"
                  placeholder="Your Company Ltd."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                <select
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-4 py-2 outline-none focus:border-red-400 text-gray-700"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-4 py-2 outline-none focus:border-red-400 text-gray-700"
                  placeholder="Kathmandu"
                />
              </div>
            </>
          )}

          {/* Common Fields */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-red-400 text-gray-700"
              placeholder="your@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-red-400 text-gray-700"
              placeholder="98XXXXXXXX"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              required
              value={form.password}
              onChange={handleChange}
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-red-400 text-gray-700"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-green-500 text-sm">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-all disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-red-500 font-medium hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}