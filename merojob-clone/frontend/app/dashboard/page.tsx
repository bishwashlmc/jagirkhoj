'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Briefcase, FileText, User, LogOut, MapPin, Clock, Plus, Eye, ChevronRight, BarChart3, Building, Users, Calendar, Award, CheckCircle, X, Copy } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [allEmployerApplications, setAllEmployerApplications] = useState<any[]>([]);

  // Expanded card & Scheduler State
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);
  const [scheduledInterviews, setScheduledInterviews] = useState<Record<string, string>>({});

  // Digital Signature Modal States
  const [signatureModalAppId, setSignatureModalAppId] = useState<string | null>(null);
  const [typedSignature, setTypedSignature] = useState('');
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const savedUserId = localStorage.getItem('user_id') || '';
    const savedRole = localStorage.getItem('role') || 'jobseeker';

    if (savedRole === 'jobseeker') {
      fetchMyApplications(savedUserId);
    } else {
      fetchEmployerJobs(savedUserId);
      fetchAllApplications(savedUserId);
    }
  }, []);

  const fetchMyApplications = async (uid: string) => {
    try {
      const res = await api.get(`/applications/my/${uid}`);
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployerJobs = async (uid: string) => {
    try {
      const res = await api.get(`/employers/${uid}/jobs`);
      setJobs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllApplications = async (uid: string) => {
    try {
      const res = await api.get(`/employers/${uid}/jobs`);
      const jobList = Array.isArray(res.data) ? res.data : [];
      
      const allApps: any[] = [];
      for (const job of jobList) {
        const appRes = await api.get(`/applications/job/${job.id}?employer_id=${uid}`);
        if (Array.isArray(appRes.data)) {
          allApps.push(...appRes.data);
        }
      }
      setAllEmployerApplications(allApps);
    } catch (err) {
      console.error('Failed to aggregate employer applications');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = (text: string) => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success('Interview link copied to clipboard! 📋');
    }
  };

  // Helper function to count applications for a specific job on the fly [1.1.2]
  const getJobApplicationsCount = (jobId: string) => {
    return allEmployerApplications.filter(app => app.job_id === jobId).length;
  };

  const handleSignContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedSignature.trim()) {
      toast.error('Please type your full name to sign the document.');
      return;
    }

    setSigning(true);
    const toastId = toast.loading('Recording digital signature and deploying contracts...');
    try {
      await api.put(`/applications/${signatureModalAppId}/accept?signature=${typedSignature}&candidate_id=${user?.id}`);
      
      setApplications(applications.map(app => 
        app.id === signatureModalAppId 
          ? { 
              ...app, 
              status: 'hired', 
              history: [...app.history, { status: 'hired', changed_at: new Date().toISOString() }] 
            } 
          : app
      ));

      toast.success('Congratulations! Your employment offer is officially signed! 🎉', { id: toastId });
      setSignatureModalAppId(null);
      setTypedSignature('');
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to submit contract';
      toast.error(errorMsg, { id: toastId });
    } finally {
      setSigning(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    try {
      await api.delete(`/jobs/${jobId}?employer_id=${user?.id}`);
      setJobs(jobs.filter(j => j.id !== jobId));
      toast.success('Job deleted successfully!');
    } catch (err) {
      toast.error('Failed to delete job');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      pending: 'bg-yellow-50 text-yellow-700 border border-yellow-200/50 dark:bg-yellow-500/10 dark:text-yellow-400',
      reviewed: 'bg-blue-50 text-blue-700 border border-yellow-200/50 dark:bg-blue-500/10 dark:text-blue-400',
      shortlisted: 'bg-purple-50 text-purple-700 border border-purple-200/50 dark:bg-purple-500/10 dark:text-purple-400',
      accepted: 'bg-green-50 text-green-700 border border-green-200/50 dark:bg-green-500/10 dark:text-green-400',
      hired: 'bg-emerald-500 text-white border border-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/20',
      rejected: 'bg-red-50 text-red-700 border border-red-200/50 dark:bg-red-500/10 dark:text-red-400',
    };
    return badges[status] || badges.pending;
  };

  const getStatColorClass = (label: string) => {
    if (label.includes('Pending')) return 'text-yellow-600 dark:text-yellow-500';
    if (label.includes('Reviewed') || label.includes('views')) return 'text-blue-600 dark:text-blue-500';
    if (label.includes('Accepted') || label.includes('posted')) return 'text-green-600 dark:text-green-500';
    return 'text-gray-955 dark:text-white';
  };

  if (authLoading) {
    return <div className="p-8 text-center text-xs font-semibold text-gray-400 animate-pulse">Synchronizing Session...</div>;
  }

  const displayName = user?.role === 'employer' ? user.company_name : user?.full_name;
  const pendingAppsCount = allEmployerApplications.filter(a => a.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Profile Dashboard Block (Upgraded: Clean, singular actions only) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 pb-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 flex items-center justify-center text-lg font-bold shrink-0 shadow-xs border border-red-100 dark:border-red-500/20">
            {displayName ? displayName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              Welcome back{displayName ? `, ${displayName.split(' ')[0]}` : ''}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {user?.role === 'employer'
                ? `${jobs.length} active job${jobs.length !== 1 ? 's' : ''} posted`
                : `${applications.filter(a => a.status === 'pending').length} pending application${applications.filter(a => a.status === 'pending').length !== 1 ? 's' : ''}`
              }
            </p>
          </div>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          {/* Candidates see active search redirection, Employers only see Sign Out here to avoid duplicates */}
          {user?.role !== 'employer' && (
            <Link href="/jobs" className="flex-1 md:flex-initial text-center text-sm font-semibold px-4 py-2.5 bg-[#E63946] hover:bg-[#c1121f] text-white rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer">
              🔍 Find jobs
            </Link>
          )}
          <button onClick={logout} className="flex-1 md:flex-initial text-sm font-semibold px-4 py-2.5 bg-white hover:bg-gray-550 dark:bg-gray-800 dark:hover:bg-gray-700/80 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer">
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>

      {/* Stats Panel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {user?.role === 'jobseeker' ? (
          <>
            {[
              { label: 'Total applied', value: applications.length },
              { label: 'Pending', value: applications.filter(a => a.status === 'pending').length },
              { label: 'Reviewed', value: applications.filter(a => a.status === 'reviewed').length },
              { label: 'Accepted', value: applications.filter(a => a.status === 'accepted').length },
            ].map(stat => (
              <div key={stat.label} className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-5 shadow-xs transition-all hover:shadow-sm">
                <p className="text-xs font-semibold text-gray-400 dark:text-gray-555 uppercase tracking-wider mb-1">{stat.label}</p>
                <p className={`text-2xl md:text-3xl font-bold ${getStatColorClass(stat.label)}`}>{stat.value}</p>
              </div>
            ))}
          </>
        ) : (
          <>
            {[
              { label: 'Active jobs', value: jobs.length },
              { label: 'Total views', value: jobs.reduce((acc, j) => acc + (j.views || 0), 0) },
              { label: 'Jobs posted', value: jobs.length },
              { label: 'This month', value: jobs.filter(j => new Date(j.created_at).getMonth() === new Date().getMonth()).length },
            ].map(stat => (
              <div key={stat.label} className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-5 shadow-xs transition-all hover:shadow-sm">
                <p className="text-xs font-semibold text-gray-400 dark:text-gray-555 uppercase tracking-wider mb-1">{stat.label}</p>
                <p className={`text-2xl md:text-3xl font-bold ${getStatColorClass(stat.label)}`}>{stat.value}</p>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Main Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Column 1 & 2 */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Proportional horizontal bar chart */}
          {user?.role === 'employer' && jobs.length > 0 && (
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
                  <BarChart3 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">Listing Performance Analytics</h3>
                  <p className="text-[11px] text-gray-400 dark:text-gray-555 font-medium">Visualizing relative views across your active vacancies [2]</p>
                </div>
              </div>

              <div className="space-y-4">
                {(() => {
                  const maxViews = Math.max(...jobs.map(j => j.views || 0), 1);
                  
                  return jobs.slice(0, 4).map((job) => {
                    const percentage = Math.min(Math.round(((job.views || 0) / maxViews) * 100), 100);
                    
                    return (
                      <div key={job.id} className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs font-bold">
                          <span className="text-gray-700 dark:text-gray-300 truncate max-w-[240px] sm:max-w-md">{job.title}</span>
                          <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <Eye size={12} /> {job.views || 0} views
                          </span>
                        </div>
                        
                        <div className="relative w-full h-2.5 bg-gray-100 dark:bg-gray-900 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-500 rounded-full transition-all duration-1000 ease-out"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {/* Job Seeker Applications List with expandable action details */}
          {user?.role === 'jobseeker' && (
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
              <div className="flex justify-between items-center mb-6">
                <p className="text-base font-bold text-gray-900 dark:text-white">Your Applications</p>
                <Link href="/jobs" className="text-sm font-semibold text-[#E63946] hover:underline flex items-center gap-0.5">
                  Browse more <ChevronRight size={14} />
                </Link>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700/50 rounded-xl animate-pulse"></div>
                  ))}
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                  <p className="text-3xl mb-3">📝</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">No applications submitted yet</p>
                  <Link href="/jobs" className="inline-flex text-sm font-semibold px-4 py-2 bg-[#E63946] hover:bg-[#c1121f] text-white rounded-xl transition-colors cursor-pointer">
                    Find Your First Job
                  </Link>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {applications.map((application) => {
                    const initials = (application.company_name || '??').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
                    const isExpanded = expandedAppId === application.id;
                    const isInterviewScheduled = scheduledInterviews[application.id];

                    return (
                      <div key={application.id} className="flex flex-col border border-gray-150 dark:border-gray-755 rounded-xl overflow-hidden shadow-2xs hover:shadow-xs transition-all duration-200 bg-white dark:bg-gray-800">
                        
                        {/* Toggle Header Row */}
                        <button 
                          onClick={() => setExpandedAppId(isExpanded ? null : application.id)}
                          className="flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-900/40 w-full text-left cursor-pointer border-0"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs font-semibold shrink-0 border border-blue-100 dark:border-blue-500/10">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                                {application.job_title || 'Job'}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-455 truncate">
                                {application.company_name || ''} · {new Date(application.applied_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold shrink-0 uppercase tracking-wider ${getStatusBadge(application.status)}`}>
                              {application.status}
                            </span>
                            <ChevronRight size={15} className={`text-gray-400 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          </div>
                        </button>

                        {/* Expandable Recruitment Action Tray [1.1.2] */}
                        {isExpanded && (
                          <div className="p-5 border-t border-gray-150 dark:border-gray-755 bg-white dark:bg-gray-800 space-y-5 animate-slide-in">
                            
                            {/* Visual Timeline Stepper */}
                            <div className="space-y-3">
                              <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Recruitment Timeline [1.1.2]</p>
                              <div className="relative pl-5 border-l border-gray-200 dark:border-gray-700 ml-1.5 space-y-4 py-1">
                                {application.history && application.history.map((event: any, idx: number) => {
                                  const isLast = idx === application.history.length - 1;
                                  return (
                                    <div key={idx} className="relative">
                                      <span className={`absolute -left-[26px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-white dark:ring-gray-800 ${
                                        isLast ? 'bg-[#E63946] animate-pulse' : 'bg-gray-300 dark:bg-gray-600'
                                      }`}></span>
                                      <div>
                                        <p className="text-xs font-bold text-gray-800 dark:text-gray-200 capitalize">
                                          {event.status}
                                        </p>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-550 font-medium mt-0.5">
                                          {new Date(event.changed_at).toLocaleString()}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Shortlisted Candidate Action [1.2.9] */}
                            {application.status === 'shortlisted' && (
                              <div className="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-3">
                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-555 uppercase tracking-wider flex items-center gap-1">
                                  <Calendar size={13} className="text-[#E63946]" /> Interview Scheduler [1.2.9]
                                </p>
                                {isInterviewScheduled ? (
                                  <div className="p-4 bg-green-50 dark:bg-green-500/5 border border-green-200 dark:border-green-900/40 rounded-xl space-y-2">
                                    <p className="text-xs font-bold text-green-700 dark:text-green-400">Interview Slot Confirmed! 🎉</p>
                                    <p className="text-[11px] text-gray-600 dark:text-gray-400 font-semibold">Selected Slot: {isInterviewScheduled}</p>
                                    
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-3 border-t border-gray-100 dark:border-gray-850 pt-2.5 font-mono flex items-center justify-between gap-4">
                                      <span className="truncate">Meet Link: https://meet.google.com/abc-{application.id.slice(-4)}-xyz</span>
                                      <button 
                                        type="button"
                                        onClick={() => handleCopyLink(`https://meet.google.com/abc-${application.id.slice(-4)}-xyz`)}
                                        className="px-2 py-1 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-750 text-gray-600 dark:text-gray-400 rounded-lg flex items-center gap-1 font-sans font-bold text-[9px] cursor-pointer"
                                      >
                                        <Copy size={10} /> Copy
                                      </button>
                                    </p>
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Please choose one of the available interview time slots suggested by the employer:</p>
                                    <div className="grid grid-cols-2 gap-2">
                                      {['Tomorrow 10:00 AM', 'Tomorrow 2:00 PM', 'Friday 11:30 AM', 'Friday 4:00 PM'].map((slot) => (
                                        <button
                                          key={slot}
                                          type="button"
                                          onClick={() => {
                                            setScheduledInterviews({ ...scheduledInterviews, [application.id]: slot });
                                            toast.success('Interview Slot Scheduled!');
                                          }}
                                          className="py-2.5 border border-gray-250 dark:border-gray-700 hover:border-[#E63946] text-xs font-semibold rounded-lg text-center hover:bg-red-50/10 text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                                        >
                                          {slot}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Onboarding Offer Letter Signature [1.1.2] */}
                            {application.status === 'accepted' && (
                              <div className="border-t border-gray-100 dark:border-gray-700 pt-4 p-4 bg-green-50/40 dark:bg-green-500/5 rounded-xl border border-green-200/40 space-y-3">
                                <p className="text-xs font-bold text-green-700 dark:text-green-400 flex items-center gap-1">🎉 Congratulatory Offer Letter</p>
                                <p className="text-[11px] text-gray-600 dark:text-gray-400 leading-relaxed font-medium">The employer has officially hired you! You can download your employment agreement to get started.</p>
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => toast.success('Offer contract downloaded! 📄')}
                                    className="text-[10px] font-bold bg-green-600 hover:bg-green-700 text-white px-3.5 py-1.5 rounded-lg cursor-pointer border-0"
                                  >
                                    Download Contract
                                  </button>
                                  <button 
                                    onClick={() => setSignatureModalAppId(application.id)}
                                    className="text-[10px] font-bold border border-green-300 dark:border-green-800 text-green-700 dark:text-green-400 hover:bg-white dark:hover:bg-gray-900 rounded-lg px-3.5 py-1.5 cursor-pointer"
                                  >
                                    Sign Offer Agreement
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Accepted & Signed State (Hired) [1.1.2] */}
                            {application.status === 'hired' && (
                              <div className="border-t border-gray-100 dark:border-gray-700 pt-4 p-4 bg-emerald-50 dark:bg-emerald-500/5 rounded-xl border border-emerald-200 dark:border-emerald-900/40 space-y-2">
                                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">✍️ Offer Signed & Onboarding Locked</p>
                                <p className="text-[11px] text-gray-600 dark:text-gray-455 leading-relaxed">
                                  Your digital signature has been successfully captured and logged into the secure audit ledger. The hiring company has been notified. Welcome aboard!
                                </p>
                              </div>
                            )}

                            {/* Rejected Candidate Action [2] */}
                            {application.status === 'rejected' && (
                              <div className="border-t border-gray-100 dark:border-gray-700 pt-4 p-4 bg-gray-50 dark:bg-gray-900/40 rounded-xl space-y-2">
                                <p className="text-xs font-bold text-gray-800 dark:text-white">Need some career guidance?</p>
                                <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed font-medium">Rejections are part of the journey. Check out our resources for help.</p>
                                <Link href="/career-guide" className="inline-block text-[10px] font-bold text-[#E63946] hover:underline">
                                  Visit Career Guide Portal →
                                </Link>
                              </div>
                            )}

                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Employer Job Listings (Upgraded: Clean card headers, direct applicant deep links) [1.1.2] */}
          {user?.role === 'employer' && (
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
              {/* Cleaned: Removed duplicate '+ Post New' button here */}
              <div className="flex justify-between items-center mb-6">
                <p className="text-base font-bold text-gray-900 dark:text-white">Your Job Listings</p>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map(i => (
                    <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700/50 rounded-xl animate-pulse"></div>
                  ))}
                </div>
              ) : jobs.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                  <p className="text-3xl mb-3">💼</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">No jobs posted yet</p>
                  <Link href="/post-job" className="inline-flex text-sm font-semibold px-4 py-2 bg-[#E63946] hover:bg-[#c1121f] text-white rounded-xl transition-colors cursor-pointer">
                    Post Your First Job
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {jobs.map((job) => (
                    <div key={job.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-800 rounded-xl gap-4 hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{job.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                          <span>📍 {job.location}</span>
                          <span className="text-gray-300 dark:text-gray-700">|</span>
                          <span>👁 {job.views} views</span>
                          <span className="text-gray-300 dark:text-gray-700">|</span>
                          <span>📅 Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border uppercase tracking-wider ${
                          job.is_active 
                            ? 'bg-green-50 text-green-700 border-green-200/50 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20' 
                            : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-750 dark:text-gray-400 dark:border-gray-700'
                        }`}>
                          {job.is_active ? 'Active' : 'Inactive'}
                        </span>
                        
                        {/* Upgraded: Direct Deep-Link Applicants button to navigate & auto-select [1.1.2] */}
                        <Link 
                          href={`/employer/applications?jobId=${job.id}`} 
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline flex items-center gap-1"
                        >
                          📩 {getJobApplicationsCount(job.id)} applied
                        </Link>
                        
                        <button onClick={() => handleDeleteJob(job.id)} className="text-xs font-bold text-[#E63946] hover:underline cursor-pointer border-0 bg-transparent p-0">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Column 3: Upgraded Sidebar Panels */}
        <div className="space-y-6">

          {/* Profile Progress Card */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
            <p className="text-sm font-bold text-gray-900 dark:text-white mb-4">Your Profile</p>
            <div className="flex justify-between mb-2">
              <span className="text-xs text-gray-400 dark:text-gray-500">Profile Completion</span>
              <span className="text-xs font-semibold text-gray-900 dark:text-white">60%</span>
            </div>
            
            <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden mb-3">
              <div className="w-[60%] h-full bg-[#E63946] rounded-full"></div>
            </div>
            
            <p className="text-xs text-gray-450 dark:text-gray-400 mb-4 leading-relaxed">
              Add skills, education history, and current portfolio assets to enhance your profile search ranking.
            </p>
            <Link href="/profile" className="block text-center text-xs font-semibold w-full py-2 bg-white hover:bg-gray-550 dark:bg-gray-900 dark:hover:bg-gray-850 border border-gray-200 dark:border-gray-750 text-gray-700 dark:text-gray-300 rounded-lg transition-colors cursor-pointer">
              Edit Profile
            </Link>
          </div>

          {/* Upgraded: High-Fidelity Corporate Control Panel [2] */}
          {user?.role === 'employer' ? (
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs space-y-4">
              <p className="text-sm font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3">
                Corporate Management
              </p>
              
              <div className="flex flex-col gap-2.5">
                {/* Resolved: This is now the SOLE primary Post Job CTA on the page [2] */}
                <Link href="/post-job" className="w-full flex items-center justify-between p-3.5 bg-red-500 hover:bg-[#c1121f] text-white rounded-xl transition-all shadow-xs group cursor-pointer border-0">
                  <div className="flex items-center gap-2.5">
                    <Plus size={18} className="shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-bold">Publish Vacancy</p>
                      <p className="text-[10px] text-red-100 mt-0.5">Attract local talent</p>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-white/80 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <Link href="/employer/applications" className="w-full flex items-center justify-between p-3.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-750 border border-gray-150 dark:border-gray-755 text-gray-855 dark:text-white rounded-xl transition-all group cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Users size={18} className="text-[#E63946] shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-gray-800 dark:text-gray-200">Review Applications</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">View submitted CVs</p>
                    </div>
                  </div>
                  
                  {pendingAppsCount > 0 ? (
                    <span className="bg-[#E63946] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                      {pendingAppsCount}
                    </span>
                  ) : (
                    <ChevronRight size={14} className="text-gray-400 group-hover:translate-x-0.5 transition-transform" />
                  )}
                </Link>

                <Link href="/profile" className="w-full flex items-center justify-between p-3.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-755 border border-gray-150 dark:border-gray-755 text-gray-855 dark:text-white rounded-xl transition-all group cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Building size={18} className="text-blue-500 shrink-0" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-gray-800 dark:text-gray-200">Company Settings</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">Modify corporate profile</p>
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-gray-400 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
              <p className="text-sm font-bold text-gray-900 dark:text-white mb-3">Quick Navigation</p>
              <div className="flex flex-col gap-1">
                <Link href="/jobs" className="text-xs font-medium px-3 py-2 rounded-lg text-gray-600 hover:text-[#E63946] hover:bg-gray-50 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-gray-900/40 transition-colors">
                  🔍 Browse Jobs
                </Link>
                <Link href="/profile" className="text-xs font-medium px-3 py-2 rounded-lg text-gray-600 hover:text-[#E63946] hover:bg-gray-50 dark:text-gray-400 dark:hover:text-red-400 dark:hover:bg-gray-900/40 transition-colors">
                  👤 My Profile
                </Link>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* DIGITAL SIGNATURE CONTRACT MODAL */}
      {signatureModalAppId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 animate-slide-in relative border border-gray-200 dark:border-gray-700">
            <button 
              onClick={() => { setSignatureModalAppId(null); setTypedSignature(''); }}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer border-0 bg-transparent"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
              <div className="p-2 bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 rounded-xl">
                <Award size={18} />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">Sign Employment Agreement</h3>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-gray-600 dark:text-gray-300 font-medium">
              <p>
                By signing this document, you officially accept the offer of employment extended by the hiring organization and agree to the specified compensation and office guidelines.
              </p>
              <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200/50 dark:border-gray-755 text-[10px] space-y-1">
                <p className="font-bold text-gray-800 dark:text-gray-200">LEGAL COMPLIANCE STATEMENT:</p>
                <p>This signature is captured as a cryptographic timestamped index inside the JagirKhoj secure Mongo Database audit ledger.</p>
              </div>
            </div>

            <form onSubmit={handleSignContract} className="space-y-4 pt-2">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                  Type Full Name to Sign <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={typedSignature}
                  onChange={(e) => setTypedSignature(e.target.value)}
                  placeholder="e.g. Bishwash Lamichhane"
                  className="w-full border border-gray-300 dark:border-gray-655 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setSignatureModalAppId(null); setTypedSignature(''); }}
                  className="flex-1 py-3 border border-gray-250 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-500 dark:text-gray-400 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={signing}
                  className="flex-1 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm"
                >
                  {signing ? 'Signing Contract...' : 'Confirm & Sign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}