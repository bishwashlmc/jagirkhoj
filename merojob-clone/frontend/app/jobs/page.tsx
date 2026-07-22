'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, MapPin, Briefcase, Clock, SlidersHorizontal, CheckCircle, X, Sliders, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useDebounce } from '@/lib/hooks';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface Job {
  id: string;
  title: string;
  company_name: string;
  location: string;
  job_type: string;
  category: string;
  skills: string[];
  salary_min: number;
  salary_max: number;
  deadline: string;
  views: number;
  created_at: string;
}

const CATEGORIES = ['All', 'IT & Technology', 'Education', 'Finance', 'Marketing', 'HR', 'Engineering', 'Design', 'Hospitality', 'NGO/INGO'];
const LOCATIONS = ['All', 'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Chitwan', 'Butwal', 'Biratnagar', 'Dharan'];
const JOB_TYPES = ['All', 'Full-time', 'Part-time', 'Freelance', 'Internship'];

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 300);

  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [location, setLocation] = useState(searchParams.get('location') || 'All');
  const [jobType, setJobType] = useState('All');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role === 'employer') {
      toast.error('Employers cannot browse jobs!');
      router.push('/dashboard');
      return;
    }

    const searchParam = searchParams.get('search');
    const categoryParam = searchParams.get('category');
    const locationParam = searchParams.get('location');
    if (searchParam) setSearchInput(searchParam);
    if (categoryParam) setCategory(categoryParam);
    if (locationParam) setLocation(locationParam);

    fetchJobs();

    const userId = localStorage.getItem('user_id');
    if (userId) fetchAppliedJobIds(userId);
  }, []);

  useEffect(() => {
    if (loading) return;

    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (category !== 'All') params.set('category', category);
    if (location !== 'All') params.set('location', location);
    if (jobType !== 'All') params.set('jobType', jobType);

    router.replace(`/jobs?${params.toString()}`, { scroll: false });
  }, [debouncedSearch, category, location, jobType, loading]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs/');
      const activeJobs = res.data.filter((job: Job) => 
        new Date(job.deadline) >= new Date()
      );
      setJobs(activeJobs);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      toast.error('Could not load job list');
    } finally {
      setLoading(false);
    }
  };

  const fetchAppliedJobIds = async (userId: string) => {
    try {
      const res = await api.get(`/applications/my/${userId}/job-ids`);
      setAppliedJobIds(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to fetch applied jobs');
    }
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchSearch = debouncedSearch === '' ||
        job.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        job.company_name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        job.skills.some(s => s.toLowerCase().includes(debouncedSearch.toLowerCase()));
      const matchCategory = category === 'All' || job.category === category;
      const matchLocation = location === 'All' || job.location === location;
      const matchType = jobType === 'All' || job.job_type === jobType;
      
      return matchSearch && matchCategory && matchLocation && matchType;
    });
  }, [jobs, debouncedSearch, category, location, jobType]);

  const getDaysLeft = (deadline: string) => {
    const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Last day!';
    if (days === 1) return '1 day left';
    return `${days} days left`;
  };

  const getDaysLeftColor = (deadline: string) => {
    const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (days <= 3) return 'text-red-650 bg-red-50 dark:bg-red-500/10 dark:text-red-400';
    if (days <= 7) return 'text-amber-750 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400';
    return 'text-green-750 bg-green-50 dark:bg-green-500/10 dark:text-green-400';
  };

  const clearFilters = () => {
    setSearchInput('');
    setCategory('All');
    setLocation('All');
    setJobType('All');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Search Header Banner */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Directory Listings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Explore and apply to {filteredJobs.length} matching professional roles in Nepal
        </p>
      </div>

      {/* Main Grid: Filters + Listings */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

        {/* Desktop Sidebar Filters */}
        <div className="hidden lg:block lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-gray-800 border border-gray-200/70 dark:border-gray-700 rounded-2xl p-6 shadow-xs sticky top-20">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700 mb-4">
              <span className="text-sm font-bold text-gray-955 dark:text-white flex items-center gap-1.5">
                <SlidersHorizontal size={16} /> Filters
              </span>
              <button 
                onClick={clearFilters}
                className="text-xs text-gray-400 hover:text-[#E63946] dark:text-gray-555 dark:hover:text-red-400 font-semibold cursor-pointer transition-colors border-0 bg-transparent p-0"
              >
                Clear All
              </button>
            </div>

            {/* Keyword Search Input */}
            <div className="space-y-2 mb-5">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-455 uppercase tracking-wider">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Title, skills, or company"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white rounded-xl pl-9 pr-9 py-2.5 outline-none focus:ring-1 focus:ring-red-500/20 focus:border-[#E63946] transition-all"
                />
                
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer border-0 bg-transparent p-0"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Category Select */}
            <div className="space-y-2 mb-5">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-455 uppercase tracking-wider">Industry Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-850 dark:text-white rounded-xl px-3 py-2.5 outline-none focus:border-[#E63946]"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Location Select */}
            <div className="space-y-2 mb-5">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-455 uppercase tracking-wider">Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-855 dark:text-white rounded-xl px-3 py-2.5 outline-none focus:border-[#E63946]"
              >
                {LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            {/* Job Type Toggle List */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-455 uppercase tracking-wider block mb-2">Job Type</label>
              <div className="space-y-1.5">
                {JOB_TYPES.map(type => (
                  <button
                    key={type}
                    onClick={() => setJobType(type)}
                    className={`w-full text-left px-3 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer border-0 ${
                      jobType === type
                        ? 'bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 font-semibold'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900/40'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Filters Trigger Button */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setShowMobileFilters(true)}
            className="w-full flex items-center justify-center gap-2 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-700 dark:text-white cursor-pointer hover:bg-gray-50 transition-colors border-0"
          >
            <Sliders size={16} /> Filter & Search Listings
          </button>
        </div>

        {/* Listings column */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-5 md:p-6 bg-white dark:bg-gray-800 border border-gray-200/70 dark:border-gray-750 rounded-2xl shadow-xs animate-pulse">
                  <div className="flex flex-col sm:flex-row items-start gap-4">
                    <div className="w-12 h-12 rounded-xl shrink-0 shimmer-bg"></div>
                    <div className="flex-1 w-full space-y-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-2 w-1/2">
                          <div className="h-4 rounded-md shimmer-bg w-3/4"></div>
                          <div className="h-3 rounded-md shimmer-bg w-1/2"></div>
                        </div>
                        <div className="h-4 rounded-md shimmer-bg w-20"></div>
                      </div>
                      <div className="flex gap-2">
                        <div className="h-5 w-16 rounded-full shimmer-bg"></div>
                        <div className="h-5 w-16 rounded-full shimmer-bg"></div>
                        <div className="h-5 w-20 rounded-full shimmer-bg"></div>
                      </div>
                      <div className="flex justify-between items-center pt-3 border-t border-gray-50 dark:border-gray-755">
                        <div className="h-3 rounded-md shimmer-bg w-24"></div>
                        <div className="h-5 rounded-full shimmer-bg w-20"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl">
              <p className="text-4xl mb-4">🔍</p>
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">No active vacancies match your parameters</h3>
              <p className="text-sm text-gray-400 dark:text-gray-555 mt-1 max-w-sm mx-auto">
                Try widening your filters or clearing search terms to discover open vacancies.
              </p>
              <button 
                onClick={clearFilters}
                className="mt-5 text-xs font-semibold px-4 py-2 bg-[#E63946] hover:bg-[#c1121f] text-white rounded-lg transition-colors cursor-pointer border-0"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div layout className="space-y-4">
              <AnimatePresence mode="popLayout">
                {filteredJobs.map((job) => {
                  const isApplied = appliedJobIds.includes(job.id);
                  const initials = job.company_name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
                  
                  const avatarBgStyles = [
                    'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
                    'bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20',
                    'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
                    'bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20'
                  ];
                  const avatarStyle = avatarBgStyles[job.company_name.length % avatarBgStyles.length];

                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      key={job.id}
                      className="block group" // Uses tailwind group selector
                    >
                      <Link href={`/jobs/${job.id}`}>
                        {/* Upgraded: Added relative physical shifting, smooth shadow transition and hover border outlines */}
                        <div className={`p-5 md:p-6 bg-white dark:bg-gray-800 border dark:border-gray-755 rounded-2xl shadow-xs transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${
                          isApplied 
                            ? 'border-green-300 dark:border-green-900/60 bg-green-50/10 dark:bg-green-950/5' 
                            : 'border-gray-200/70 hover:border-red-300 dark:hover:border-red-500/30'
                        }`}>
                          <div className="flex flex-col sm:flex-row items-start gap-4">
                            
                            {/* Upgraded: Avatar smoothly scales on card group hover */}
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border shadow-xs transition-transform duration-300 group-hover:scale-105 ${avatarStyle}`}>
                              {initials}
                            </div>

                            <div className="flex-1 min-w-0 w-full">
                              
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <h3 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-[#E63946] dark:group-hover:text-red-400 transition-colors truncate">
                                      {job.title}
                                    </h3>
                                    {isApplied && (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 border border-green-200/40">
                                        <CheckCircle size={10} /> Applied
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold">{job.company_name}</p>
                                </div>

                                <div className="sm:text-right shrink-0">
                                  {job.salary_min ? (
                                    <>
                                      <p className="text-sm font-bold text-green-600 dark:text-green-400">
                                        Rs. {job.salary_min.toLocaleString()}
                                      </p>
                                      <p className="text-[10px] text-gray-400 dark:text-gray-555 font-medium">
                                        {job.salary_max ? `to Rs. ${job.salary_max.toLocaleString()}` : ''} / month
                                      </p>
                                    </>
                                  ) : (
                                    <p className="text-xs font-semibold text-gray-400 dark:text-gray-550 italic">Salary Negotiable</p>
                                  )}
                                </div>
                              </div>

                              {/* Upgraded: Skills scale subtly on individual hover */}
                              <div className="flex flex-wrap gap-1.5 mb-4 mt-2">
                                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-455 border border-red-100/50 dark:border-red-500/10">
                                  {job.category}
                                </span>
                                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-455 border border-blue-100/50 dark:border-blue-500/10">
                                  {job.job_type}
                                </span>
                                {job.skills.slice(0, 3).map((skill: string) => (
                                  <span key={skill} className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 text-gray-600 dark:text-gray-400 border border-gray-200/50 dark:border-gray-700/50 transition-colors">
                                    {skill}
                                  </span>
                                ))}
                                {job.skills.length > 3 && (
                                  <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-gray-50 dark:bg-gray-900 text-gray-400 dark:text-gray-550 border border-gray-200/50 dark:border-gray-700/50">
                                    +{job.skills.length - 3}
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center justify-between pt-3 border-t border-gray-50 dark:border-gray-755 gap-y-2">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400 dark:text-gray-500">
                                  <span className="flex items-center gap-1">📍 {job.location}</span>
                                  <span className="flex items-center gap-1">👁 {job.views} views</span>
                                </div>
                                
                                {/* Upgraded: Chevron slides smoothly right on card group hover */}
                                <div className="flex items-center gap-1 text-[11px] font-semibold">
                                  <span className={`px-3 py-1 rounded-full flex items-center gap-1 shrink-0 ${getDaysLeftColor(job.deadline)}`}>
                                    <Clock size={11} /> {getDaysLeft(job.deadline)}
                                  </span>
                                  {!isApplied && (
                                    <ChevronRight size={14} className="text-gray-400 dark:text-gray-550 transform transition-transform duration-200 group-hover:translate-x-1" />
                                  )}
                                </div>
                              </div>

                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

      </div>

      {/* Mobile Modal Filters */}
      {showMobileFilters && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-end md:hidden">
          <div className="bg-white dark:bg-gray-800 w-full max-w-sm h-full p-6 flex flex-col justify-between shadow-2xl animate-slide-in">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-150 dark:border-gray-700 mb-6">
                <span className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <SlidersHorizontal size={18} /> Filters
                </span>
                <button 
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 text-gray-400 dark:text-gray-555 hover:text-gray-600 cursor-pointer border-0 bg-transparent p-0"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Search Keyword</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Title, skills, or company"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="w-full text-sm border border-gray-250 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-white rounded-xl pl-3 pr-9 py-2.5 outline-none"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => setSearchInput('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer border-0 bg-transparent p-0"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-455 uppercase">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-sm border border-gray-255 dark:border-gray-750 bg-white dark:bg-gray-900 text-gray-850 dark:text-white rounded-xl px-3 py-2.5 outline-none"
                  >
                    {CATEGORIES.map(cat => <option key={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-455 uppercase">Location</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full text-sm border border-gray-255 dark:border-gray-750 bg-white dark:bg-gray-900 text-gray-855 dark:text-white rounded-xl px-3 py-2.5 outline-none"
                  >
                    {LOCATIONS.map(loc => <option key={loc}>{loc}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-455 uppercase block mb-1">Job Type</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {JOB_TYPES.map(type => (
                      <button
                        key={type}
                        onClick={() => setJobType(type)}
                        className={`py-2 text-xs font-semibold rounded-lg text-center cursor-pointer border-0 ${
                          jobType === type
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-150 dark:bg-gray-700 text-gray-600 dark:text-gray-450'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-gray-150 dark:border-gray-700 mt-6">
              <button 
                onClick={clearFilters}
                className="flex-1 py-3 border border-gray-250 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-500 dark:text-gray-400 cursor-pointer border-0 bg-transparent"
              >
                Reset All
              </button>
              <button 
                onClick={() => setShowMobileFilters(false)}
                className="flex-1 py-3 bg-[#E63946] hover:bg-[#c1121f] text-white rounded-xl text-xs font-bold cursor-pointer border-0"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm font-semibold text-gray-400 animate-pulse">
        Loading job vacancies...
      </div>
    }>
      <JobsContent />
    </Suspense>
  );
}