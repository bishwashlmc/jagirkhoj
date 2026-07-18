'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Search, MapPin, ArrowRight, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

const CATEGORIES = [
  { name: 'IT & Technology', count: '1,200+', emoji: '💻', color: 'bg-blue-50 hover:bg-blue-100' },
  { name: 'Education', count: '800+', emoji: '📚', color: 'bg-green-50 hover:bg-green-100' },
  { name: 'Finance', count: '600+', emoji: '💰', color: 'bg-yellow-50 hover:bg-yellow-100' },
  { name: 'Healthcare', count: '500+', emoji: '🏥', color: 'bg-red-50 hover:bg-red-100' },
  { name: 'Marketing', count: '400+', emoji: '📢', color: 'bg-purple-50 hover:bg-purple-100' },
  { name: 'Engineering', count: '700+', emoji: '⚙️', color: 'bg-orange-50 hover:bg-orange-100' },
  { name: 'Hospitality', count: '300+', emoji: '🏨', color: 'bg-pink-50 hover:bg-pink-100' },
  { name: 'NGO/INGO', count: '250+', emoji: '🌍', color: 'bg-teal-50 hover:bg-teal-100' },
];

const FEATURES = [
  'Free job search for job seekers',
  'Post jobs and find top talent',
  'Apply with one click',
  'Real-time application tracking',
];

export default function Home() {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/jobs?search=${search}&location=${location}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#1D3557] to-[#E63946] text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm mb-6">
            🇳🇵 Nepal's #1 Job Portal
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Find Your Dream
            <span className="block text-yellow-300">Job in Nepal</span>
          </h1>
          <p className="text-xl mb-10 text-white/80 max-w-2xl mx-auto">
            Connecting talented professionals with top employers across Nepal.
            Your career journey starts here.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="bg-white rounded-2xl p-3 flex flex-col md:flex-row gap-3 max-w-3xl mx-auto shadow-2xl">
            <div className="flex items-center gap-2 flex-1 px-3">
              <Search size={20} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Job title, skills, or company..."
                className="flex-1 py-2 text-gray-800 outline-none"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 flex-1 px-3 border-l">
              <MapPin size={20} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Location..."
                className="flex-1 py-2 text-gray-800 outline-none"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="bg-red-500 text-white px-8 py-3 rounded-xl hover:bg-red-600 font-semibold transition-colors flex items-center gap-2 justify-center"
            >
              <Search size={18} />
              Search Jobs
            </button>
          </form>

          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-12">
            {[
              { label: 'Active Jobs', value: '5,000+' },
              { label: 'Companies', value: '1,000+' },
              { label: 'Job Seekers', value: '50,000+' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-yellow-300">{stat.value}</p>
                <p className="text-white/70 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="py-6 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6">
            {FEATURES.map((f) => (
              <div key={f} className="flex items-center gap-2 text-gray-600">
                <CheckCircle size={18} className="text-green-500" />
                <span className="text-sm font-medium">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Browse by Category</h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Explore thousands of job opportunities across different industries in Nepal
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                href={`/jobs?category=${cat.name}`}
                className={`${cat.color} p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg text-center border border-transparent hover:border-gray-200`}
              >
                <div className="text-4xl mb-3">{cat.emoji}</div>
                <h3 className="font-semibold text-gray-800 text-sm">{cat.name}</h3>
                <p className="text-red-500 text-xs mt-1 font-medium">{cat.count} jobs</p>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 text-red-500 font-semibold hover:gap-3 transition-all duration-300"
            >
              View All Jobs <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">How It Works</h2>
            <p className="text-gray-500">Get started in just 3 simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up as a job seeker or employer in minutes', emoji: '👤' },
              { step: '02', title: 'Find or Post Jobs', desc: 'Browse thousands of jobs or post your vacancy', emoji: '🔍' },
              { step: '03', title: 'Get Hired', desc: 'Apply with one click and track your applications', emoji: '🎉' },
            ].map((item) => (
              <div key={item.step} className="text-center p-8 rounded-2xl bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="text-5xl mb-4">{item.emoji}</div>
                <div className="text-red-500 font-bold text-sm mb-2">STEP {item.step}</div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">{item.title}</h3>
                <p className="text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-[#1D3557] to-[#E63946] text-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-white/80 mb-10 text-lg max-w-xl mx-auto">
            Join thousands of job seekers and employers already using JagirKhoj Nepal
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="bg-white text-red-500 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-lg"
            >
              Find a Job
            </Link>
            <Link
              href="/register"
              className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition-colors"
            >
              Post a Job
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}