import { Briefcase } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo & Description */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className="text-red-500" size={28} />
              <span className="text-xl font-bold">
                Jagir<span className="text-red-500">Khoj</span> Nepal
              </span>
            </div>
            <p className="text-gray-400 text-sm">
              Nepal's leading job portal connecting job seekers and employers. 
              Find your dream job or the perfect candidate today.
            </p>
          </div>

          {/* For Job Seekers */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Job Seekers</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link href="/jobs" className="hover:text-red-400">Browse Jobs</Link></li>
              <li><Link href="/register" className="hover:text-red-400">Create Account</Link></li>
              <li><Link href="/dashboard" className="hover:text-red-400">My Dashboard</Link></li>
            </ul>
          </div>

          {/* For Employers */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Employers</h3>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link href="/post-job" className="hover:text-red-400">Post a Job</Link></li>
              <li><Link href="/register" className="hover:text-red-400">Register Company</Link></li>
              <li><Link href="/dashboard" className="hover:text-red-400">Employer Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400 text-sm">
          © 2026 JagirKhoj Nepal. All rights reserved.
        </div>
      </div>
    </footer>
  );
}