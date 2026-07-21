'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Briefcase, Clock, DollarSign, Users, ArrowLeft, CheckCircle, HelpCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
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
  description: string;
  views: number;
  screening_questions?: string[]; // Added
  created_at: string;
}

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [cvUrl, setCvUrl] = useState('');
  
  // Point 5: Screening answers state
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  // Point 7: Mock Google Login State
  const [googleLoading, setGoogleLoading] = useState(false);

  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    if (user && user.role === 'employer') {
      toast.error('Employers cannot browse jobs!');
      router.push('/dashboard');
      return;
    }
    fetchJob();
    if (user && user.role === 'jobseeker') fetchUserProfileCV();
  }, [user]);

  const fetchJob = async () => {
    try {
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data);
    } catch (err) {
      console.error('Failed to fetch job:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfileCV = async () => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    try {
      const res = await api.get(`/users/${userId}`);
      if (res.data.cv_url) setCvUrl(res.data.cv_url);
    } catch (err) {
      console.error('Could not pre-load user CV link');
    }
  };

  // Point 7: Interactive Google OAuth Trigger Mock
  const handleGoogleMockLogin = () => {
    setGoogleLoading(true);
    toast.loading('Redirecting to account select...', { id: 'google-oauth' });
    setTimeout(() => {
      toast.success('Logged in successfully via Google! 🚀', { id: 'google-oauth' });
      setGoogleLoading(false);
      // Simulates mock login as candidate
      localStorage.setItem('token', 'mock_google_oauth_bearer_token');
      localStorage.setItem('role', 'jobseeker');
      localStorage.setItem('user_id', '64f77c8e88e2c0e1882c448f');
      window.location.reload();
    }, 1500);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const user_id = localStorage.getItem('user_id');

    if (!token) {
      toast.error('Please login to apply!');
      router.push('/login');
      return;
    }

    if (!cvUrl.trim()) {
      toast.error('A shareable CV link is required to submit your application!');
      return;
    }

    // Check screening questionnaire is complete
    if (job?.screening_questions) {
      const incomplete = job.screening_questions.some(q => !answers[q]?.trim());
      if (incomplete) {
        toast.error('Please answer all screening questions!');
        return;
      }
    }

    setApplying(true);
    try {
      // Sync candidate profile with the CV link
      await api.put(`/users/${user_id}`, { cv_url: cvUrl });

      // Transform dynamic questionnaire dictionary to backend schema array
      const formattedAnswers = Object.entries(answers).map(([q, ans]) => ({
        question: q,
        answer: ans
      }));

      await api.post(`/applications/?user_id=${user_id}`, {
        job_id: id,
        cover_letter: coverLetter,
        answers: formattedAnswers // Pass formatted screening answers to database
      });

      setApplied(true);
      setShowApplyForm(false);
      toast.success('Application submitted successfully! 🎉');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/5 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-150 dark:border-gray-700"></div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 h-48 border border-gray-150 dark:border-gray-700"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl my-10">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Job listing not found</h2>
        <Link href="/jobs" className="text-[#E63946] hover:underline font-semibold text-sm">Back to Jobs Directory</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

      {/* Back Button */}
      <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-[#E63946] mb-6 transition-colors group">
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Back to Jobs Directory
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Main Content details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 md:p-8 shadow-xs">

            {/* Job Header */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-1.5 mb-3">
                <span className="bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-455 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-red-100/50 dark:border-red-500/10">
                  {job.category}
                </span>
                <span className="bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-450 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-blue-100/50 dark:border-blue-500/10">
                  {job.job_type}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-1 leading-snug">{job.title}</h1>
              <p className="text-[#E63946] dark:text-red-400 font-bold text-base">{job.company_name}</p>
            </div>

            {/* Job Meta metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 p-4 bg-gray-50 dark:bg-gray-900/40 border border-gray-100/60 dark:border-gray-800 rounded-2xl text-xs">
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <MapPin size={14} className="text-[#E63946] shrink-0" />
                <span className="truncate">{job.location}</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <Briefcase size={14} className="text-[#E63946] shrink-0" />
                <span className="truncate">{job.job_type}</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <Clock size={14} className="text-[#E63946] shrink-0" />
                <span className="truncate">{new Date(job.deadline).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <Users size={14} className="text-[#E63946] shrink-0" />
                <span className="truncate">{job.views} views</span>
              </div>
            </div>

            {/* Required Skills inventory */}
            <div className="mb-8">
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span key={skill} className="bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-red-100/50 dark:border-red-500/10">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Job Description details */}
            <div className="pt-6 border-t border-gray-100 dark:border-gray-700">
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">Job Description</h2>
              <div className="text-sm text-gray-600 dark:text-gray-350 leading-relaxed whitespace-pre-line">
                {job.description}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar panels */}
        <div className="space-y-6">

          {/* Monthly Salary Details */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-1.5">
              <DollarSign size={16} className="text-[#E63946]" />
              Salary Package
            </h3>
            {job.salary_min ? (
              <>
                <p className="text-xl font-bold text-green-600 dark:text-green-400">
                  Rs. {job.salary_min.toLocaleString()}
                </p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider my-0.5">to</p>
                <p className="text-xl font-bold text-green-600 dark:text-green-400">
                  Rs. {job.salary_max ? job.salary_max.toLocaleString() : 'Negotiable'}
                </p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 font-semibold">NPR per month</p>
              </>
            ) : (
              <p className="text-sm font-semibold text-gray-400 dark:text-gray-500 italic">Salary Negotiable / Discussion</p>
            )}
          </div>

          {/* Submit application block with custom screening questionnaire */}
          {!applied && (
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
              {!showApplyForm ? (
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      if (!localStorage.getItem('token')) {
                        toast.error('Please login to apply!');
                        setShowApplyForm(true); // Open modal but let them OAuth inside!
                        return;
                      }
                      setShowApplyForm(true);
                    }}
                    className="w-full bg-[#E63946] hover:bg-[#c1121f] text-white py-3.5 rounded-xl font-bold text-sm transition-all shadow-sm shadow-red-500/10 cursor-pointer"
                  >
                    Apply For Job →
                  </button>

                  {/* Point 7: Interactive Google OAuth Quick Login Option */}
                  {!user && (
                    <button
                      onClick={handleGoogleMockLogin}
                      disabled={googleLoading}
                      className="w-full py-2.5 border border-gray-250 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.3C17.7 1.58 15 1 12 1 7.35 1 3.32 3.65 1.4 7.5l3.85 3C6.1 7.55 8.84 5.04 12 5.04z"/>
                        <path fill="#4285F4" d="M23.5 12.25c0-.82-.07-1.61-.21-2.38H12v4.51h6.46c-.28 1.48-1.11 2.73-2.34 3.57l3.65 2.85c2.13-1.97 3.73-4.87 3.73-8.55z"/>
                        <path fill="#FBBC05" d="M5.25 14.5c-.24-.73-.38-1.5-.38-2.5s.14-1.77.38-2.5L1.4 6.5C.5 8.16 0 10.02 0 12s.5 3.84 1.4 5.5l3.85-3z"/>
                        <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.65-2.85c-1.1.74-2.5 1.18-4.31 1.18-3.16 0-5.9-2.51-6.75-5.46L1.4 15.96C3.32 19.85 7.35 22.5 12 23z"/>
                      </svg>
                      {googleLoading ? 'Connecting...' : 'Apply with Google'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">Submit Application</h3>
                  
                  {/* If user clicked Apply but is not logged in, prompt OAuth block inside */}
                  {!user ? (
                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-center space-y-3">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Authentication is required to apply for job vacancies.</p>
                      <button
                        onClick={handleGoogleMockLogin}
                        className="w-full py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                      >
                        Sign in with Google
                      </button>
                      <button onClick={() => setShowApplyForm(false)} className="text-[10px] text-gray-400 underline font-semibold cursor-pointer">Cancel</button>
                    </div>
                  ) : (
                    <form onSubmit={handleApply} className="space-y-4">
                      
                      {/* CV Url Input */}
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                          Shareable CV PDF Link <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="url"
                          required
                          value={cvUrl}
                          onChange={(e) => setCvUrl(e.target.value)}
                          placeholder="e.g. Google Drive shareable PDF link"
                          className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                        />
                      </div>

                      {/* POINT 5: Render Screening Questions from Job Post dynamically */}
                      {job.screening_questions && job.screening_questions.length > 0 && (
                        <div className="space-y-3.5 border-t border-gray-100 dark:border-gray-700 pt-4">
                          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1">
                            <HelpCircle size={14} className="text-[#E63946]" /> Screening Questionnaire
                          </p>
                          {job.screening_questions.map((q, idx) => (
                            <div key={q} className="space-y-1.5">
                              <label className="block text-xs font-semibold text-gray-800 dark:text-gray-300">
                                <span className="text-[#E63946]">Q{idx + 1}:</span> {q}
                              </label>
                              <input
                                type="text"
                                required
                                value={answers[q] || ''}
                                onChange={(e) => setAnswers({ ...answers, [q]: e.target.value })}
                                placeholder="Your answer..."
                                className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-xs text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Cover letter */}
                      <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
                        <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                          Cover Letter <span className="text-gray-400 font-normal lowercase">(optional)</span>
                        </label>
                        <textarea
                          rows={4}
                          value={coverLetter}
                          onChange={(e) => setCoverLetter(e.target.value)}
                          className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-xs text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                          placeholder="Tell the employer why you're a great fit..."
                        />
                      </div>
                      
                      <button
                        type="submit"
                        disabled={applying}
                        className="w-full bg-[#E63946] hover:bg-[#c1121f] disabled:bg-gray-300 text-white py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer"
                      >
                        {applying ? 'Submitting Application...' : 'Send Application'}
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => setShowApplyForm(false)}
                        className="w-full border border-gray-250 dark:border-gray-700 text-gray-600 dark:text-gray-350 py-2.5 rounded-xl text-xs font-semibold hover:bg-gray-50/50 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Submission confirmation wrapper */}
          {applied && (
            <div className="bg-green-50 dark:bg-green-500/5 border border-green-200 dark:border-green-900/40 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-1.5">
                <CheckCircle className="text-green-600 dark:text-green-400 shrink-0" size={20} />
                <p className="text-green-800 dark:text-green-400 text-sm font-bold">Application Submitted!</p>
              </div>
              <p className="text-green-600 dark:text-green-550 text-xs leading-relaxed">
                Your application has been received. The hiring employer can now review your resume and profile details.
              </p>
            </div>
          )}

          {/* Deadline details */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-1.5">
              <Clock size={16} className="text-[#E63946]" />
              Submission Deadline
            </h3>
            <p className="text-[#E63946] dark:text-red-400 text-sm font-bold">
              {new Date(job.deadline).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>

          {/* Sharing Panel */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Share Vacancy</h3>
            <div className="flex gap-3">
              <button 
                type="button"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Facebook
              </button>
              <button 
                type="button"
                className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Twitter
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}