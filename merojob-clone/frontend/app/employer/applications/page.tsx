'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Clock, ArrowLeft, CheckCircle, Eye, Loader, Award } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

interface Application {
  id: string;
  job_id: string;
  user_id: string;
  cover_letter: string;
  status: string;
  applied_at: string;
  full_name?: string;
  email?: string;
  phone?: string;
  education?: string;
  experience_years?: number;
  skills?: string[];
  cv_url?: string;
  answers?: { question: string; answer: string }[];
}

interface Job {
  id: string;
  title: string;
  location: string;
  applications: Application[];
}

// 5-Stage Recruitment Pipeline colors [1.1.2]
const PIPELINE_STAGES = [
  { key: 'pending', label: 'Pending', color: 'text-yellow-600 border-yellow-300 bg-yellow-50 dark:bg-yellow-950/20' },
  { key: 'reviewed', label: 'Reviewed', color: 'text-blue-600 border-blue-300 bg-blue-50 dark:bg-blue-950/20' },
  { key: 'shortlisted', label: 'Shortlisted', color: 'text-purple-600 border-purple-300 bg-purple-50 dark:bg-purple-950/20' },
  { key: 'accepted', label: 'Accepted', color: 'text-green-600 border-green-300 bg-green-50 dark:bg-green-950/20' },
  { key: 'rejected', label: 'Rejected', color: 'text-red-600 border-red-300 bg-red-50 dark:bg-red-950/20' }
];

export default function EmployerApplicationsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Record<string, Application[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<string>('');
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    const role = localStorage.getItem('role');
    const uid = localStorage.getItem('user_id') || '';
    if (role !== 'employer') {
      router.push('/login');
      return;
    }
    setUserId(uid);
    fetchEmployerJobs(uid);
  }, []);

  const fetchEmployerJobs = async (uid: string) => {
    try {
      const res = await api.get(`/employers/${uid}/jobs`);
      const jobList = Array.isArray(res.data) ? res.data : [];
      setJobs(jobList);
      if (jobList.length > 0) {
        setSelectedJob(jobList[0].id);
        fetchApplicationsForJob(jobList[0].id, uid);
      }
    } catch (err) {
      console.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicationsForJob = async (jobId: string, uid: string) => {
    try {
      const res = await api.get(`/applications/job/${jobId}?employer_id=${uid}`);
      setApplications(prev => ({
        ...prev,
        [jobId]: Array.isArray(res.data) ? res.data : []
      }));
    } catch (err) {
      console.error('Failed to fetch applications');
    }
  };

  const handleSelectJob = (jobId: string) => {
    setSelectedJob(jobId);
    if (!applications[jobId]) {
      fetchApplicationsForJob(jobId, userId);
    }
  };

  const updateStatus = async (applicationId: string, newStatus: string) => {
    try {
      await api.put(`/applications/${applicationId}?status=${newStatus}&employer_id=${userId}`);
      setApplications(prev => ({
        ...prev,
        [selectedJob]: prev[selectedJob].map(app =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      }));
      toast.success(`Candidate marked as ${newStatus}!`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const currentApplications = applications[selectedJob] || [];
  const selectedJobData = jobs.find(j => j.id === selectedJob);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">📋 Applications Received</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Review and manage candidates within your recruitment pipeline [1.1.2]</p>
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold px-3 py-2 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-700 text-gray-755 dark:text-gray-300 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-gray-100 dark:bg-gray-850 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl">
          <p className="text-5xl mb-4">💼</p>
          <h3 className="text-lg font-bold text-gray-850 dark:text-white mb-2">No active jobs posted yet</h3>
          <p className="text-sm text-gray-400 dark:text-gray-555 mb-6">Create a job vacancy to begin accepting applications.</p>
          <button 
            onClick={() => router.push('/post-job')}
            className="bg-[#E63946] hover:bg-[#c1121f] text-white px-5 py-2.5 rounded-xl transition-colors text-sm font-semibold cursor-pointer"
          >
            Post a Job
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Job List Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-5 sticky top-20">
              <h2 className="font-bold text-gray-400 dark:text-gray-500 mb-4 text-xs uppercase tracking-wider">
                Your Postings
              </h2>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {jobs.map((job) => (
                  <button
                    key={job.id}
                    onClick={() => handleSelectJob(job.id)}
                    className={`w-full text-left p-3.5 rounded-xl transition-all cursor-pointer ${
                      selectedJob === job.id
                        ? 'bg-red-50 dark:bg-red-500/10 border-2 border-red-300 dark:border-red-500/30'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-900 border-2 border-transparent'
                    }`}
                  >
                    <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{job.title}</p>
                    <p className="text-gray-400 dark:text-gray-500 text-xs mt-1 font-medium">
                      {applications[job.id]?.length || 0} applications
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Applications List */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-gray-700 mb-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                  {selectedJobData?.title}
                </h2>
                <span className="bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 border border-red-100/50 dark:border-red-500/10 px-3 py-1 rounded-full text-xs font-semibold shrink-0">
                  {currentApplications.length} Applicants
                </span>
              </div>

              {/* Status Stats Panel */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 mb-6">
                {[
                  { label: 'Total', count: currentApplications.length, color: 'bg-gray-50 dark:bg-gray-900/60 text-gray-700 dark:text-gray-450' },
                  { label: 'Pending', count: currentApplications.filter(a => a.status === 'pending').length, color: 'bg-yellow-50 dark:bg-yellow-500/10 text-yellow-700 dark:text-yellow-400' },
                  { label: 'Reviewed', count: currentApplications.filter(a => a.status === 'reviewed').length, color: 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400' },
                  { label: 'Shortlisted', count: currentApplications.filter(a => a.status === 'shortlisted').length, color: 'bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400' },
                  { label: 'Hired / Offer', count: currentApplications.filter(a => a.status === 'accepted').length, color: 'bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400' },
                ].map((stat) => (
                  <div key={stat.label} className={`${stat.color} p-2.5 rounded-xl text-center border border-current/10`}>
                    <p className="text-lg md:text-xl font-bold">{stat.count}</p>
                    <p className="text-[9px] uppercase font-bold tracking-wider mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>

              {currentApplications.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                  <p className="text-4xl mb-3">📭</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">No applications received yet for this vacancy</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {currentApplications.map((application) => (
                    <div key={application.id} className="border border-gray-150 dark:border-gray-750 rounded-xl p-5 hover:bg-gray-50/50 dark:hover:bg-gray-900/30 transition-colors">
                      <div className="flex flex-col xl:flex-row justify-between items-start gap-4">
                        <div className="flex items-start gap-3 w-full">
                          <div className="w-12 h-12 bg-[#E63946] dark:bg-red-500/10 rounded-xl flex items-center justify-center shrink-0 shadow-xs">
                            <User className="text-white dark:text-red-400" size={24} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            {/* Name & Contact */}
                            <p className="font-bold text-gray-900 dark:text-white text-base truncate">{application.full_name || 'Anonymous User'}</p>
                            
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-gray-500 dark:text-gray-450">
                              <span>📧 {application.email || 'No email provided'}</span>
                              {application.phone && <span>📞 {application.phone}</span>}
                            </div>

                            {/* Education & Experience */}
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                              {application.education && <span>🎓 {application.education}</span>}
                              {application.experience_years !== undefined && application.experience_years > 0 && (
                                <span>💼 {application.experience_years} Years Experience</span>
                              )}
                            </div>

                            {/* Skills Row */}
                            {application.skills && application.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-3">
                                {application.skills.map((skill: string) => (
                                  <span key={skill} className="bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-red-100/50 dark:border-red-500/10">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Applied Date */}
                            <p className="text-gray-400 dark:text-gray-500 text-[11px] flex items-center gap-1 mt-3 font-medium">
                              <Clock size={11} />
                              Applied: {new Date(application.applied_at).toLocaleDateString()}
                            </p>

                            {/* Clickable CV Download Button */}
                            {application.cv_url && (
                              <div className="mt-3">
                                <a
                                  href={application.cv_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border border-blue-200/40 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer animate-pulse"
                                >
                                  📄 View Candidate's CV
                                </a>
                              </div>
                            )}

                            {/* Questionnaire Answers Panel */}
                            {application.answers && application.answers.length > 0 && (
                              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900/60 border border-gray-150 dark:border-gray-750 rounded-xl space-y-3">
                                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1">
                                  <Award size={13} className="text-[#E63946]" /> Candidate Screening Answers [1.1.7]
                                </p>
                                <div className="space-y-2 text-xs">
                                  {application.answers.map((ans, idx) => (
                                    <div key={idx} className="space-y-1 border-b border-gray-150/40 dark:border-gray-800 pb-2 last:border-0 last:pb-0">
                                      <p className="font-semibold text-gray-700 dark:text-gray-300">
                                        <span className="text-[#E63946]">Q:</span> {ans.question}
                                      </p>
                                      <p className="text-gray-900 dark:text-white font-bold pl-3.5">
                                        <span className="text-green-600 dark:text-green-500">A:</span> {ans.answer}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Cover Letter Box */}
                            {application.cover_letter && (
                              <div className="mt-4 p-3 bg-blue-50/50 dark:bg-blue-500/5 rounded-xl border-l-4 border-blue-400">
                                <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">Cover Letter:</p>
                                <p className="text-xs text-gray-700 dark:text-gray-350 leading-relaxed whitespace-pre-line">{application.cover_letter}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Upgraded: Interactive Pipeline Stepper Selector (Point 2) [1.1.2] */}
                        <div className="flex flex-col items-end gap-3 shrink-0 w-full xl:w-auto pt-4 xl:pt-0 border-t xl:border-t-0 border-gray-100 dark:border-gray-800">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider hidden xl:block">Recruitment Stage [1.1.2]</p>
                          
                          <div className="flex flex-wrap xl:flex-col gap-1.5 w-full xl:w-auto justify-end">
                            {PIPELINE_STAGES.map((stage) => {
                              const isActiveStage = application.status === stage.key;
                              
                              return (
                                <button
                                  key={stage.key}
                                  onClick={() => updateStatus(application.id, stage.key)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-left flex items-center justify-between gap-3 cursor-pointer min-w-[120px] ${
                                    isActiveStage 
                                      ? stage.color + ' ring-2 ring-[#E63946]/30 font-extrabold border-current'
                                      : 'bg-white hover:bg-gray-550 dark:bg-gray-800 dark:hover:bg-gray-750 text-gray-500 border border-gray-200 dark:border-gray-700'
                                  }`}
                                >
                                  <span>{stage.label}</span>
                                  {isActiveStage && <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping"></span>}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}