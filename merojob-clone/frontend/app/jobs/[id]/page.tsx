'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Briefcase, Clock, DollarSign, Users, ArrowLeft, CheckCircle, FileText, Check, ChevronRight, ChevronLeft, User } from 'lucide-react';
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
  screening_questions?: string[];
  created_at: string;
}

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuth();
  
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyForm, setShowApplyForm] = useState(false);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [coverLetter, setCoverLetter] = useState('');
  const [cvUrl, setCvUrl] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  const [googleLoading, setGoogleLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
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

  const handleGoogleMockLogin = () => {
    setGoogleLoading(true);
    toast.loading('Redirecting to account select...', { id: 'google-oauth' });
    setTimeout(() => {
      toast.success('Logged in successfully via Google! 🚀', { id: 'google-oauth' });
      setGoogleLoading(false);
      localStorage.setItem('token', 'mock_google_oauth_bearer_token');
      localStorage.setItem('role', 'jobseeker');
      localStorage.setItem('user_id', '64f77c8e88e2c0e1882c448f');
      window.location.reload();
    }, 1500);
  };

  const hasQuestions = job?.screening_questions && job.screening_questions.length > 0;
  const totalSteps = hasQuestions ? 3 : 2;

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!cvUrl.trim()) {
        toast.error('Please provide a shareable CV link before continuing.');
        return;
      }
    } else if (currentStep === 2 && hasQuestions) {
      const incomplete = job?.screening_questions?.some(q => !answers[q]?.trim());
      if (incomplete) {
        toast.error('Please answer all screening questions.');
        return;
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, totalSteps));
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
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

    setApplying(true);
    try {
      await api.put(`/users/${user_id}`, { cv_url: cvUrl });

      const formattedAnswers = Object.entries(answers).map(([q, ans]) => ({
        question: q,
        answer: ans
      }));

      await api.post(`/applications/?user_id=${user_id}`, {
        job_id: id,
        cover_letter: coverLetter,
        answers: formattedAnswers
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

  // Upgraded must-have: Prevent "Flash of Protected Content" while loading session
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-xs font-semibold text-gray-400 animate-pulse">Verifying Credentials...</div>
      </div>
    );
  }

  // Upgraded: Intercept and display a professional switcher if an Employer attempts to access [2]
  if (user && user.role !== 'jobseeker') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 text-center space-y-5 animate-slide-in shadow-xs">
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-full flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/10">
            <User size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-955 dark:text-white">Candidate Access Required</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
              You are currently signed in as an **Employer** ({user.email}). Job details and applying is only accessible to Candidate profiles [2].
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button 
              onClick={() => router.push('/dashboard')}
              className="flex-1 py-2.5 border border-gray-250 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 text-xs font-bold text-gray-700 dark:text-gray-300 rounded-xl cursor-pointer"
            >
              Back to Dashboard
            </button>
            <button 
              onClick={logout}
              className="flex-1 py-2.5 bg-[#E63946] hover:bg-[#c1121f] text-white text-xs font-bold rounded-xl cursor-pointer shadow-sm transition-colors border-0"
            >
              Sign Out & Switch [2]
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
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
                <span className="bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-455 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-blue-100/50 dark:border-blue-500/10">
                  {job.job_type}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-1 leading-snug">{job.title}</h1>
              <p className="text-[#E63946] dark:text-red-400 font-bold text-base">{job.company_name}</p>
            </div>

            {/* Job Meta metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 p-4 bg-gray-50 dark:bg-radial-from-transparent border border-gray-100/60 dark:border-gray-800 rounded-2xl text-xs">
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
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">Job Description & Responsibilities</h2>
              <div className="text-sm text-gray-600 dark:text-gray-355 leading-relaxed whitespace-pre-line">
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
              <p className="text-sm font-semibold text-gray-400 dark:text-gray-555 italic">Salary Negotiable / Discussion</p>
            )}
          </div>

          {/* Submit application block */}
          {!applied && (
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
              {!showApplyForm ? (
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      if (!localStorage.getItem('token')) {
                        toast.error('Please login to apply!');
                        setShowApplyForm(true);
                        return;
                      }
                      setShowApplyForm(true);
                    }}
                    className="w-full bg-[#E63946] hover:bg-[#c1121f] text-white py-3.5 rounded-xl font-bold text-sm transition-all shadow-sm shadow-red-500/10 cursor-pointer"
                  >
                    Apply For Job →
                  </button>

                  {/* Google OAuth Quick Login */}
                  {!user && (
                    <button
                      onClick={handleGoogleMockLogin}
                      disabled={googleLoading}
                      className="w-full py-2.5 border border-gray-250 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-755 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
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
                <div className="space-y-6">
                  
                  {user && (
                    <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-4">
                      {[
                        { label: 'CV Doc', stepNum: 1 },
                        ...(hasQuestions ? [{ label: 'Screening', stepNum: 2 }] : []),
                        { label: 'Submit', stepNum: hasQuestions ? 3 : 2 }
                      ].map((item, idx, arr) => {
                        const isCompleted = currentStep > item.stepNum;
                        const isActive = currentStep === item.stepNum;
                        return (
                          <React.Fragment key={item.label}>
                            <div className="flex flex-col items-center">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                                isCompleted 
                                  ? 'bg-green-500 border-green-500 text-white' 
                                  : isActive 
                                    ? 'bg-[#E63946] border-[#E63946] text-white ring-4 ring-red-500/15' 
                                    : 'bg-gray-150 border-gray-250 dark:bg-gray-700 dark:border-gray-600 text-gray-500'
                              }`}>
                                {isCompleted ? <Check size={10} strokeWidth={3} /> : item.stepNum}
                              </div>
                              <span className={`text-[9px] font-bold mt-1 tracking-wider uppercase ${isActive ? 'text-[#E63946]' : 'text-gray-400'}`}>{item.label}</span>
                            </div>
                            {idx < arr.length - 1 && (
                              <div className={`flex-1 h-0.5 mx-1 transition-all ${isCompleted ? 'bg-green-500' : 'bg-gray-150 dark:bg-gray-750'}`} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  )}

                  {!user ? (
                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-center space-y-3">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Authentication is required to apply for job vacancies.</p>
                      <button
                        onClick={handleGoogleMockLogin}
                        className="w-full py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                      >
                        Sign in with Google
                      </button>
                      <button onClick={() => setShowApplyForm(false)} className="text-[10px] text-gray-400 underline font-semibold cursor-pointer border-0 bg-transparent">Cancel</button>
                    </div>
                  ) : (
                    <form onSubmit={handleApply} className="space-y-5">
                      <fieldset disabled={applying} className="space-y-4">
                        
                        {currentStep === 1 && (
                          <div className="space-y-4 animate-slide-in">
                            <div>
                              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-450 uppercase tracking-wider mb-1.5">
                                Shareable CV PDF Link <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="url"
                                required
                                value={cvUrl}
                                onChange={(e) => setCvUrl(e.target.value)}
                                placeholder="e.g. Google Drive shareable PDF link"
                                className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                              />
                              <p className="text-[9px] text-gray-400 mt-1 leading-normal">Your CV link will be saved as your default profile resume for future vacancies.</p>
                            </div>
                            
                            <button
                              type="button"
                              onClick={handleNextStep}
                              className="w-full bg-[#E63946] hover:bg-[#c1121f] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                            >
                              Continue to {hasQuestions ? 'Questions' : 'Cover Letter'} <ChevronRight size={14} />
                            </button>
                          </div>
                        )}

                        {currentStep === 2 && hasQuestions && (
                          <div className="space-y-4 animate-slide-in">
                            <p className="text-[10px] font-bold text-gray-500 dark:text-gray-455 uppercase tracking-wider">Candidate Questionnaire [1.1.7]</p>
                            {job.screening_questions?.map((q, idx) => (
                              <div key={q} className="space-y-1.5">
                                <label className="block text-xs font-semibold text-gray-800 dark:text-gray-300">
                                  <span className="text-[#E63946]">Q{idx + 1}:</span> {q}
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={answers[q] || ''}
                                  onChange={(e) => setAnswers({ ...answers, [q]: e.target.value })}
                                  placeholder="Type your answer here..."
                                  className="w-full border border-gray-300 dark:border-gray-655 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-xs text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                                />
                              </div>
                            ))}

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={handlePrevStep}
                                className="flex-1 border border-gray-250 dark:border-gray-750 hover:bg-gray-50 dark:hover:bg-gray-750 text-gray-600 dark:text-gray-350 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <ChevronLeft size={14} /> Back
                              </button>
                              <button
                                type="button"
                                onClick={handleNextStep}
                                className="flex-1 bg-[#E63946] hover:bg-[#c1121f] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                              >
                                Cover Letter <ChevronRight size={14} />
                              </button>
                            </div>
                          </div>
                        )}

                        {((currentStep === 3 && hasQuestions) || (currentStep === 2 && !hasQuestions)) && (
                          <div className="space-y-4 animate-slide-in">
                            <div>
                              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-455 uppercase tracking-wider mb-1.5">
                                Cover Letter <span className="text-gray-400 font-normal lowercase">(optional)</span>
                              </label>
                              <textarea
                                rows={4}
                                value={coverLetter}
                                onChange={(e) => setCoverLetter(e.target.value)}
                                className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-xs text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                                placeholder="Explain why you're suited for this vacancy..."
                              />
                            </div>

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={handlePrevStep}
                                className="flex-1 border border-gray-250 dark:border-gray-750 hover:bg-gray-550 dark:hover:bg-gray-750 text-gray-600 dark:text-gray-350 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <ChevronLeft size={14} /> Back
                              </button>
                              <button
                                type="submit"
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                              >
                                Submit Application
                              </button>
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => { setShowApplyForm(false); setCurrentStep(1); }}
                          className="w-full border border-gray-250 dark:border-gray-750 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 py-2 rounded-xl text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>

                      </fieldset>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Success Message */}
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

          {/* Deadline */}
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