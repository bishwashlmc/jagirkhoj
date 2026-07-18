'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X, Briefcase, LogOut, ChevronDown, FileText, Settings } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState('');
  const [userName, setUserName] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedRole = localStorage.getItem('role');
    const userId = localStorage.getItem('user_id');
    setCurrentPath(window.location.pathname);

    if (token) {
      setIsLoggedIn(true);
      setRole(savedRole || '');
      if (userId) fetchUserName(savedRole || '', userId);
    }

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchUserName = async (userRole: string, uid: string) => {
    try {
      const url = userRole === 'employer'
        ? `http://127.0.0.1:8000/employers/${uid}`
        : `http://127.0.0.1:8000/users/${uid}`;
      const res = await fetch(url);
      const data = await res.json();
      const name = userRole === 'employer' ? data.company_name : data.full_name;
      setUserName(name || '');
    } catch (err) {
      console.error('Failed to fetch name');
    }
  };

  const getInitials = (name: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  const isActive = (path: string) => currentPath === path;

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'shadow-md' : ''}`}
      style={{ background: 'var(--surface-2)', borderBottom: '0.5px solid var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div style={{ background: '#E63946', borderRadius: '8px', padding: '6px', display: 'flex' }}>
              <Briefcase size={16} color="white" />
            </div>
            <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>
              Jagir<span style={{ color: '#E63946' }}>Khoj</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400, marginLeft: '4px' }}>Nepal</span>
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            {role !== 'employer' && (
              <Link href="/jobs" style={{
                fontSize: '13px',
                fontWeight: 500,
                color: isActive('/jobs') ? '#E63946' : 'var(--text-secondary)',
                borderBottom: isActive('/jobs') ? '2px solid #E63946' : '2px solid transparent',
                paddingBottom: '2px',
                transition: 'all 0.15s'
              }}>
                Browse jobs
              </Link>
            )}

            {!isLoggedIn ? (
              <>
                <Link href="/login" style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Sign in
                </Link>
                <Link href="/register" style={{
                  fontSize: '13px',
                  background: '#E63946',
                  color: 'white',
                  padding: '7px 16px',
                  borderRadius: '8px',
                  fontWeight: 500,
                  textDecoration: 'none'
                }}>
                  Get started
                </Link>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Notification bell */}
                <button style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  position: 'relative'
                }}>
                  🔔
                  <span style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    width: '8px',
                    height: '8px',
                    background: '#E63946',
                    borderRadius: '50%',
                    border: '1.5px solid var(--surface-2)'
                  }}></span>
                </button>

                {/* Avatar dropdown */}
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'var(--surface-1)',
                      border: '0.5px solid var(--border)',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: '#FCEBEB',
                      color: '#A32D2D',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      fontWeight: 500,
                      flexShrink: 0
                    }}>
                      {getInitials(userName)}
                    </div>
                    <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500 }}>
                      {userName ? userName.split(' ')[0] : role}
                    </span>
                    <ChevronDown size={14} color="var(--text-muted)" />
                  </button>

                  {dropdownOpen && (
                    <div style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: '200px',
                      background: 'var(--surface-2)',
                      border: '0.5px solid var(--border)',
                      borderRadius: '12px',
                      padding: '8px',
                      zIndex: 100,
                      boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
                    }}>
                      {/* User info */}
                      <div style={{ padding: '8px 12px 10px', borderBottom: '0.5px solid var(--border)', marginBottom: '6px' }}>
                        <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>{userName}</p>
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{role}</p>
                      </div>

                      <Link href="/dashboard" onClick={() => setDropdownOpen(false)} style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '8px 12px', borderRadius: '6px', color: 'var(--text-primary)',
                        fontSize: '13px', textDecoration: 'none'
                      }}
                        className="hover:bg-gray-50">
                        📊 Dashboard
                      </Link>

                      <Link href="/profile" onClick={() => setDropdownOpen(false)} style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '8px 12px', borderRadius: '6px', color: 'var(--text-primary)',
                        fontSize: '13px', textDecoration: 'none'
                      }}>
                        <Settings size={14} /> Profile & settings
                      </Link>

                      {role === 'employer' && (
                        <>
                          <Link href="/post-job" onClick={() => setDropdownOpen(false)} style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '8px 12px', borderRadius: '6px', color: 'var(--text-primary)',
                            fontSize: '13px', textDecoration: 'none'
                          }}>
                            <Briefcase size={14} /> Post a job
                          </Link>
                          <Link href="/employer/applications" onClick={() => setDropdownOpen(false)} style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '8px 12px', borderRadius: '6px', color: 'var(--text-primary)',
                            fontSize: '13px', textDecoration: 'none'
                          }}>
                            <FileText size={14} /> Applications
                          </Link>
                        </>
                      )}

                      <div style={{ borderTop: '0.5px solid var(--border)', marginTop: '6px', paddingTop: '6px' }}>
                        <button onClick={handleLogout} style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          padding: '8px 12px', borderRadius: '6px', color: '#A32D2D',
                          fontSize: '13px', background: 'none', border: 'none',
                          cursor: 'pointer', width: '100%'
                        }}>
                          <LogOut size={14} /> Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}>
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div style={{ borderTop: '0.5px solid var(--border)', padding: '12px 0' }}
            className="md:hidden flex flex-col gap-2">
            {role !== 'employer' && (
              <Link href="/jobs" style={{ fontSize: '14px', color: 'var(--text-primary)', padding: '8px 0' }}>
                Browse jobs
              </Link>
            )}
            {!isLoggedIn ? (
              <>
                <Link href="/login" style={{ fontSize: '14px', color: 'var(--text-primary)', padding: '8px 0' }}>Sign in</Link>
                <Link href="/register" style={{ fontSize: '14px', color: '#E63946', padding: '8px 0', fontWeight: 500 }}>Get started</Link>
              </>
            ) : (
              <>
                <Link href="/dashboard" style={{ fontSize: '14px', color: 'var(--text-primary)', padding: '8px 0' }}>Dashboard</Link>
                <Link href="/profile" style={{ fontSize: '14px', color: 'var(--text-primary)', padding: '8px 0' }}>Profile</Link>
                {role === 'employer' && (
                  <>
                    <Link href="/post-job" style={{ fontSize: '14px', color: 'var(--text-primary)', padding: '8px 0' }}>Post a job</Link>
                    <Link href="/employer/applications" style={{ fontSize: '14px', color: 'var(--text-primary)', padding: '8px 0' }}>Applications</Link>
                  </>
                )}
                <button onClick={handleLogout} style={{ fontSize: '14px', color: '#A32D2D', padding: '8px 0', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}>
                  Sign out
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}