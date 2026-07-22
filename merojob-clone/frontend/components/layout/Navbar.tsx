'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Menu, X, Briefcase, LogOut, ChevronDown, FileText, User, Bell, Plus, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const currentPath = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  
  const [theme, setTheme] = useState('light');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') || 'light';
      setTheme(savedTheme);
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const getInitials = () => {
    if (!user) return '?';
    const name = user.role === 'employer' ? user.company_name : user.full_name;
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const getUserDisplayName = () => {
    if (!user) return '';
    const name = user.role === 'employer' ? user.company_name : user.full_name;
    if (!name) return '';
    return name.split(' ')[0];
  };

  const isActive = (path: string) => currentPath === path;

  return (
    <nav className={`sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200/85 dark:border-gray-750 transition-all duration-300 ${scrolled ? 'shadow-xs py-1' : 'py-2'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">

          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-[#E63946] rounded-lg p-1.5 flex items-center justify-center group-hover:bg-[#c1121f] transition-colors">
              <Briefcase size={16} className="text-white" />
            </div>
            <span className="text-base font-semibold text-gray-900 dark:text-white">
              Jagir<span className="text-[#E63946]">Khoj</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-550 font-normal ml-1">Nepal</span>
            </span>
          </Link>

          {/* UPGRADED: Desktop Navigation with Role-Specific Direct Actions [2] */}
          <div className="hidden md:flex items-center gap-6">
            
            {/* If Guest (Not Logged In) [2] */}
            {!user && (
              <>
                <Link 
                  href="/jobs" 
                  className={`text-xs font-semibold transition-colors ${
                    isActive('/jobs') ? 'text-[#E63946]' : 'text-gray-600 dark:text-gray-300 hover:text-[#E63946]'
                  }`}
                >
                  Browse Jobs
                </Link>
                <Link 
                  href="/career-guide" 
                  className={`text-xs font-semibold transition-colors ${
                    isActive('/career-guide') ? 'text-[#E63946]' : 'text-gray-600 dark:text-gray-300 hover:text-[#E63946]'
                  }`}
                >
                  Career Guide
                </Link>
              </>
            )}

            {/* If Authenticated Job Seeker (Candidate) [2] */}
            {user && user.role === 'jobseeker' && (
              <>
                <Link 
                  href="/dashboard" 
                  className={`text-xs font-semibold transition-colors ${
                    isActive('/dashboard') ? 'text-[#E63946]' : 'text-gray-600 dark:text-gray-300 hover:text-[#E63946]'
                  }`}
                >
                  My Applications
                </Link>
                <Link 
                  href="/jobs" 
                  className={`text-xs font-semibold transition-colors ${
                    isActive('/jobs') ? 'text-[#E63946]' : 'text-gray-600 dark:text-gray-300 hover:text-[#E63946]'
                  }`}
                >
                  Browse Jobs
                </Link>
                <Link 
                  href="/career-guide" 
                  className={`text-xs font-semibold transition-colors ${
                    isActive('/career-guide') ? 'text-[#E63946]' : 'text-gray-600 dark:text-gray-300 hover:text-[#E63946]'
                  }`}
                >
                  Career Guide
                </Link>
              </>
            )}

            {/* If Authenticated Corporate Employer - COMPLETELY CLEAN OF CANDIDATE CLUTTER [2] */}
            {user && user.role === 'employer' && (
              <>
                <Link 
                  href="/dashboard" 
                  className={`text-xs font-semibold transition-colors ${
                    isActive('/dashboard') ? 'text-[#E63946]' : 'text-gray-600 dark:text-gray-300 hover:text-[#E63946]'
                  }`}
                >
                  Employer Panel
                </Link>
                <Link 
                  href="/employer/applications" 
                  className={`text-xs font-semibold transition-colors ${
                    isActive('/employer/applications') ? 'text-[#E63946]' : 'text-gray-600 dark:text-gray-300 hover:text-[#E63946]'
                  }`}
                >
                  Applications Manager
                </Link>
                <Link 
                  href="/post-job" 
                  className={`text-xs font-semibold transition-colors ${
                    isActive('/post-job') ? 'text-[#E63946]' : 'text-gray-600 dark:text-gray-300 hover:text-[#E63946]'
                  }`}
                >
                  Post a Job
                </Link>
              </>
            )}

            {/* Theme Switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-500 hover:text-[#E63946] dark:text-gray-400 dark:hover:text-red-400 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all"
              aria-label="Toggle dark mode"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {loading ? (
              <div className="w-20 h-6 bg-gray-150 dark:bg-gray-700 animate-pulse rounded-lg"></div>
            ) : !user ? (
              <div className="flex items-center gap-4">
                <Link href="/login" className="text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-gray-900 transition-colors">
                  Sign in
                </Link>
                <Link href="/register?role=employer" className="text-xs font-semibold px-4 py-2 border border-[#E63946] text-[#E63946] hover:bg-red-50/50 rounded-lg transition-colors flex items-center gap-1">
                  <Plus size={12} /> Post a Job
                </Link>
                <Link href="/register?role=jobseeker" className="text-xs font-semibold px-4 py-2 bg-[#E63946] hover:bg-[#c1121f] text-white rounded-lg transition-colors">
                  Join as Candidate
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                
                {/* Notification Bell */}
                <button className="relative p-1.5 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 rounded-lg cursor-pointer">
                  <Bell size={18} />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-[#E63946] rounded-full ring-2 ring-white dark:ring-gray-800"></span>
                </button>

                {/* Profile Interactive Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-750 px-3 py-1.5 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-6 h-6 rounded-full bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center text-[10px] font-semibold border border-red-100 dark:border-red-500/10">
                      {getInitials()}
                    </div>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                      {getUserDisplayName() || user.role}
                    </span>
                    <ChevronDown size={12} className="text-gray-400" />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg p-1.5 z-50">
                      <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700 mb-1.5">
                        <p className="text-xs font-bold text-gray-900 dark:text-white truncate text-ellipsis overflow-hidden">
                          {user.role === 'employer' ? user.company_name : user.full_name}
                        </p>
                        <p className="text-[10px] text-gray-400 dark:text-gray-555 capitalize">{user.role}</p>
                      </div>

                      <Link href="/dashboard" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-755 rounded-lg">
                        📊 Dashboard
                      </Link>

                      <Link href="/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-755 rounded-lg">
                        <User size={13} /> Edit Profile
                      </Link>

                      {user.role === 'employer' && (
                        <>
                          <Link href="/post-job" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-755 rounded-lg">
                            <Briefcase size={13} /> Post a Job
                          </Link>
                          <Link href="/employer/applications" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-755 rounded-lg">
                            <FileText size={13} /> View Applications
                          </Link>
                        </>
                      )}

                      <div className="border-t border-gray-100 dark:border-gray-700 mt-1.5 pt-1.5">
                        <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#E63946] hover:bg-red-50/50 dark:hover:bg-red-500/10 rounded-lg text-left cursor-pointer">
                          <LogOut size={13} /> Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>

          {/* Mobile responsive toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <button onClick={toggleTheme} className="p-2 text-gray-500 dark:text-gray-300">
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="p-1 text-gray-500 hover:text-gray-750 dark:text-gray-300 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Sidebar Menu */}
        {isOpen && (
          <div className="md:hidden py-3 border-t border-gray-100 dark:border-gray-700 flex flex-col gap-2">
            
            {/* If Guest [2] */}
            {!user && (
              <>
                <Link href="/jobs" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Browse Jobs
                </Link>
                <Link href="/career-guide" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Career Guide
                </Link>
                <Link href="/login" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Sign in
                </Link>
                <Link href="/register?role=employer" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-[#E63946] py-1.5">
                  Post a Job
                </Link>
                <Link href="/register?role=jobseeker" onClick={() => setIsOpen(false)} className="text-xs font-bold text-[#E63946] py-1.5">
                  Join as Candidate
                </Link>
              </>
            )}

            {/* If Candidate [2] */}
            {user && user.role === 'jobseeker' && (
              <>
                <Link href="/dashboard" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  My Applications
                </Link>
                <Link href="/jobs" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Browse Jobs
                </Link>
                <Link href="/career-guide" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Career Guide
                </Link>
                <Link href="/profile" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  My Profile
                </Link>
                <button onClick={() => { logout(); setIsOpen(false); }} className="text-xs font-bold text-[#E63946] py-1.5 text-left cursor-pointer border-0 bg-transparent">
                  Sign out
                </button>
              </>
            )}

            {/* If Employer [2] */}
            {user && user.role === 'employer' && (
              <>
                <Link href="/dashboard" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Employer Panel
                </Link>
                <Link href="/employer/applications" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Applications Manager
                </Link>
                <Link href="/post-job" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Post a Job
                </Link>
                <Link href="/profile" onClick={() => setIsOpen(false)} className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5">
                  Company Settings
                </Link>
                <button onClick={() => { logout(); setIsOpen(false); }} className="text-xs font-bold text-[#E63946] py-1.5 text-left cursor-pointer border-0 bg-transparent">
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