'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Search, MapPin, ArrowRight, CheckCircle, FileText, UploadCloud, Users, Briefcase, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const CATEGORIES = [
  { name: 'IT & Technology', count: '1,200+', emoji: '💻', color: 'bg-blue-50/70 hover:bg-blue-100/70 border-blue-100/50 dark:bg-blue-950/10 dark:hover:bg-blue-900/20' },
  { name: 'Education', count: '800+', emoji: '📚', color: 'bg-green-50/70 hover:bg-green-100/70 border-green-100/50 dark:bg-green-950/10 dark:hover:bg-green-900/20' },
  { name: 'Finance', count: '600+', emoji: '💰', color: 'bg-amber-50/70 hover:bg-amber-100/70 border-amber-100/50 dark:bg-amber-950/10 dark:hover:bg-amber-900/20' },
  { name: 'Healthcare', count: '500+', emoji: '🏥', color: 'bg-red-50/70 hover:bg-red-100/70 border-red-100/50 dark:bg-red-950/10 dark:hover:bg-red-900/20' },
  { name: 'Marketing', count: '400+', emoji: '📢', color: 'bg-purple-50/70 hover:bg-purple-100/70 border-purple-100/50 dark:bg-purple-950/10 dark:hover:bg-purple-900/20' },
  { name: 'Engineering', count: '700+', emoji: '⚙️', color: 'bg-orange-50/70 hover:bg-orange-100/70 border-orange-100/50 dark:bg-orange-950/10 dark:hover:bg-orange-900/20' },
  { name: 'Hospitality', count: '300+', emoji: '🏨', color: 'bg-pink-50/70 hover:bg-pink-100/70 border-pink-100/50 dark:bg-pink-950/10 dark:hover:bg-pink-900/20' },
  { name: 'NGO/INGO', count: '250+', emoji: '🌍', color: 'bg-teal-50/70 hover:bg-teal-100/70 border-teal-100/50 dark:bg-teal-950/10 dark:hover:bg-teal-900/20' },
];

export default function Home() {
  const { user, loading } = useAuth();
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/jobs?search=${search}&location=${location}`);
  };

  return (
    <div className="bg-white dark:bg-gray-900 overflow-x-hidden">
      
      {/* Premium Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 bg-radial from-[#1d3557]/15 via-transparent to-transparent">
        <div className="absolute top-1/4 left-10 w-72 h-72 bg-red-500/5 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -z-10"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="inline-flex items-center gap-1.5 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 px-3.5 py-1.5 rounded-full text-xs font-bold text-[#E63946] mb-6">
            <Sparkles size={13} /> Nepal's Premium Job Directory
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-gray-950 dark:text-white leading-tight tracking-tight mb-6">
            Find Your Next Job & <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-[#E63946] to-[#c1121f] bg-clip-text text-transparent">Land Your Dream Career</span>
          </h1>
          
          <p className="text-base sm:text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            Join thousands of professionals across Kathmandu, Lalitpur, and greater Nepal connecting with top-tier technology, finance, and educational employers.
          </p>

          {/* Interactive Search Grid */}
          <form onSubmit={handleSearch} className="bg-white dark:bg-gray-850 border border-gray-200/80 dark:border-gray-700/80 rounded-2xl md:rounded-full p-2 flex flex-col md:flex-row gap-2 max-w-4xl mx-auto shadow-md">
            <div className="flex items-center gap-2 flex-1 px-4 py-2.5">
              <Search size={18} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Job title, skills, or hiring company..."
                className="w-full text-sm text-gray-850 dark:text-white outline-none bg-transparent"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="hidden md:block w-[1px] h-8 bg-gray-200 dark:bg-gray-700 self-center"></div>

            <div className="flex items-center gap-2 flex-1 px-4 py-2.5">
              <MapPin size={18} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Location (e.g. Kathmandu)..."
                className="w-full text-sm text-gray-850 dark:text-white outline-none bg-transparent"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            
            <button
              type="submit"
              className="bg-[#E63946] hover:bg-[#c1121f] text-white px-8 py-3.5 rounded-xl md:rounded-full font-semibold text-sm transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-sm shadow-red-500/10"
            >
              <Search size={15} /> Search Listings
            </button>
          </form>

          {/* Directory Status Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mt-16 border-t border-gray-100 dark:border-gray-850 pt-8">
            {[
              { label: 'Active Vacancies', value: '5,000+' },
              { label: 'Hiring Employers', value: '1,200+' },
              { label: 'Registered Candidates', value: '50,000+' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-xl sm:text-2xl font-extrabold text-gray-950 dark:text-white">{stat.value}</p>
                <p className="text-gray-400 dark:text-gray-550 text-[10px] sm:text-xs font-semibold uppercase mt-1 tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CV Attachment Promo Section */}
      <section className="py-12 border-y border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-gray-850 border border-gray-200/60 dark:border-gray-750 rounded-3xl p-8 md:p-12 shadow-xs flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl text-left">
              <span className="inline-flex items-center gap-1.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold px-3 py-1 rounded-full">
                <Sparkles size={12} /> Live CV Application Integration
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Attach Your Cloud CV & Apply Instantly</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                Upload your resume to your secure profile or paste your Google Drive/Dropbox PDF link. Employers can access and view your CV with one click, giving you a faster hire response.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2">
                {['Google Drive compatible', 'Apply with 1-click', 'Secure employer viewing'].map((item) => (
                  <span key={item} className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-455">
                    <CheckCircle size={14} className="text-green-500" /> {item}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="shrink-0 w-full lg:w-auto">
              {loading ? (
                <div className="h-14 w-60 bg-gray-200 dark:bg-gray-700 animate-pulse rounded-xl"></div>
              ) : !user ? (
                <Link
                  href="/register?role=jobseeker"
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-2 bg-[#E63946] hover:bg-[#c1121f] text-white font-bold px-8 py-4 rounded-xl transition-all shadow-md shadow-red-500/10 text-sm cursor-pointer"
                >
                  <UploadCloud size={18} /> Register to Attach CV
                </Link>
              ) : user.role === 'employer' ? (
                <Link
                  href="/post-job"
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-2 bg-[#E63946] hover:bg-[#c1121f] text-white font-bold px-8 py-4 rounded-xl transition-all shadow-md shadow-red-500/10 text-sm cursor-pointer"
                >
                  <Briefcase size={18} /> Post a Job Vacancy
                </Link>
              ) : (
                <Link
                  href="/profile"
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-2 bg-[#E63946] hover:bg-[#c1121f] text-white font-bold px-8 py-4 rounded-xl transition-all shadow-md shadow-red-500/10 text-sm cursor-pointer"
                >
                  <FileText size={18} /> Edit My Linked CV PDF
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 dark:text-white">Explore by Industry</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
              Filter openings across core operating categories in Nepal's job ecosystem
            </p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/jobs?category=${cat.name}`}
                className={`${cat.color} p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-md text-center group`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{cat.emoji}</div>
                <h3 className="font-bold text-gray-800 dark:text-gray-300 text-sm">{cat.name}</h3>
                <p className="text-[#E63946] text-[11px] mt-1 font-bold">{cat.count} openings</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Structured Process Checklist */}
      <section className="py-20 bg-gray-50/50 dark:bg-gray-900/40 border-y border-gray-150 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 dark:text-white">How It Works</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Begin your career journey in 3 simple steps</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Register Account', desc: 'Create a job seeker or corporate employer account with direct contact links.', emoji: '👤' },
              { step: '02', title: 'Attach CV / Post Vacancy', desc: 'Link your Cloud CV PDF, or post active job requirements with skill categories.', emoji: '📄' },
              { step: '03', title: 'Connect & Get Hired', desc: 'Apply with a direct cover letter and review system actions in real-time.', emoji: '🎉' },
            ].map((item) => (
              <div key={item.step} className="text-center p-8 rounded-2xl bg-white dark:bg-gray-850 border border-gray-200/50 dark:border-gray-750 transition-all hover:shadow-sm hover:-translate-y-0.5">
                <div className="text-4xl mb-4">{item.emoji}</div>
                <div className="text-[#E63946] font-bold text-xs mb-2">STEP {item.step}</div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Footer Panel */}
      <section className="py-20 bg-[#1D3557] relative overflow-hidden text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-500/10 rounded-full blur-3xl -z-10"></div>
        
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Ready to Advance Your Career?</h2>
          <p className="text-sm sm:text-base text-gray-300 max-w-lg mx-auto mb-10 leading-relaxed font-medium">
            Join thousands of Nepalese candidates applying with secure CV portfolios today.
          </p>
          
          {/* Resolved: Swapped duplicate register links to pass specific, direct query roles */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register?role=jobseeker"
              className="bg-white hover:bg-gray-550 text-[#1D3557] font-bold px-8 py-3.5 rounded-xl transition-all text-sm cursor-pointer shadow-md"
            >
              Sign Up As Candidate
            </Link>
            <Link
              href="/register?role=employer"
              className="bg-transparent border border-white hover:bg-white/10 text-white font-bold px-8 py-3.5 rounded-xl transition-all text-sm cursor-pointer"
            >
              Post Corporate Vacancy
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}