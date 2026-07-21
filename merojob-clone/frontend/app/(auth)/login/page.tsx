'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Briefcase, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth(); // Import reactive login context
  const [role, setRole] = useState<'jobseeker' | 'employer'>('jobseeker');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Axios POST wrapper
      const res = await api.post(`/auth/${role}/login`, { email, password });
      const data = res.data;
      
      // Update global context & trigger reactive states
      await login(data.access_token, data.role, data.user_id);
      
      toast.success('Welcome back!');
      router.push('/dashboard');
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Login failed';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-12">
      <div className="w-full max-w-md">
        
        {/* Logo Header */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center justify-center gap-2 mb-2">
            <div className="bg-[#E63946] rounded-lg p-2 flex items-center justify-center shadow-sm">
              <Briefcase size={20} className="text-white" />
            </div>
            <span className="text-xl font-semibold text-gray-900 dark:text-white">
              Jagir<span className="text-[#E63946]">Khoj</span>
            </span>
          </Link>
        </div>

        {/* Auth Card Container */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm p-8">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
            Welcome back
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Sign in to your account to continue
          </p>

          {/* Role selector Toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-700/50 rounded-xl p-1 gap-1 mb-6">
            {(['jobseeker', 'employer'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
                  role === r
                    ? 'bg-white dark:bg-gray-800 text-[#E63946] shadow-sm border border-gray-200/50 dark:border-gray-700'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                }`}
              >
                {r === 'jobseeker' ? 'Job Seeker' : 'Employer'}
              </button>
            ))}
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@email.com"
                className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#E63946] hover:bg-[#c1121f] disabled:bg-gray-300 text-white font-medium rounded-xl text-sm transition-all shadow-sm shadow-red-500/10 cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Test Accounts Reference Box */}
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-xl">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
              Available Sandbox Accounts
            </p>
            <div className="space-y-1 font-mono text-[10px] text-gray-400 dark:text-gray-500">
              <p>Job Seeker: <span className="text-gray-600 dark:text-gray-300">bishwash@test.com / test1234</span></p>
              <p>Employer: <span className="text-gray-600 dark:text-gray-300">worldlink@test.com / test1234</span></p>
            </div>
          </div>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Don't have an account?{' '}
            <Link href="/register" className="text-[#E63946] hover:underline font-semibold">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}