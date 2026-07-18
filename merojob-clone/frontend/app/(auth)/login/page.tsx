'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Briefcase, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [role, setRole] = useState<'jobseeker' | 'employer'>('jobseeker');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/auth/${role}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.detail || 'Login failed'); return; }
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('user_id', data.user_id);
      toast.success('Welcome back!');
      setTimeout(() => window.location.href = '/dashboard', 500);
    } catch {
      toast.error('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '1rem',
      background: 'var(--surface-0)'
    }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
            <div style={{ background: '#E63946', borderRadius: '8px', padding: '7px', display: 'flex' }}>
              <Briefcase size={18} color="white" />
            </div>
            <span style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text-primary)' }}>
              Jagir<span style={{ color: '#E63946' }}>Khoj</span>
            </span>
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface-2)', border: '0.5px solid var(--border)',
          borderRadius: '12px', padding: '1.5rem'
        }}>
          <h1 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '4px' }}>
            Welcome back
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Sign in to your account
          </p>

          {/* Role toggle */}
          <div style={{
            display: 'flex', background: 'var(--surface-1)',
            borderRadius: '8px', padding: '3px', gap: '3px', marginBottom: '1rem'
          }}>
            {(['jobseeker', 'employer'] as const).map((r) => (
              <button key={r} onClick={() => setRole(r)} style={{
                flex: 1, padding: '7px',
                background: role === r ? 'var(--surface-2)' : 'transparent',
                border: role === r ? '0.5px solid var(--border)' : 'none',
                borderRadius: '6px', fontSize: '13px', fontWeight: 500,
                color: role === r ? '#E63946' : 'var(--text-secondary)',
                cursor: 'pointer', transition: 'all 0.15s'
              }}>
                {r === 'jobseeker' ? 'Job seeker' : 'Employer'}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleLogin}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '1rem' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '5px' }}>
                  Email
                </label>
                <input
                  type="email" required value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '5px' }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'} required value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    style={{ width: '100%', paddingRight: '40px' }}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                    position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'var(--text-muted)', display: 'flex'
                  }}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '10px',
              background: loading ? '#ccc' : '#E63946',
              color: 'white', border: 'none', borderRadius: '8px',
              fontSize: '14px', fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer'
            }}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {/* Test accounts */}
          <div style={{
            marginTop: '1rem', padding: '10px 12px',
            background: 'var(--surface-1)', borderRadius: '8px'
          }}>
            <p style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '4px' }}>Test accounts</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Job seeker: bishwash@test.com / test1234</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Employer: worldlink@test.com / test1234</p>
          </div>

          <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>
            Don't have an account?{' '}
            <Link href="/register" style={{ color: '#E63946', textDecoration: 'none', fontWeight: 500 }}>
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}