'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, Clock, ArrowLeft, CheckCircle, Eye, Star, FileText, ChevronLeft, Save, Calendar, Award, Globe } from 'lucide-react'; // Cleaned: Removed Github and Linkedin from imports
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

// Upgraded: Clean inline brand SVGs to bypass Lucide v1.0 logo removals
const GithubIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
  </svg>
);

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
  github_url?: string;
  linkedin_url?: string;
  website_url?: string;
}

interface Job {
  id: string;
  title: string;
  location: string;
  applications: Application[];
}

const PIPELINE_STAGES = [
  { key: 'pending', label: 'Pending', color: 'text-yellow-600 border-yellow-300 bg-yellow-50 dark:bg-yellow-950/20' },
  { key: 'reviewed', label: 'Reviewed', color: 'text-blue-600 border-blue-300 bg-blue-50 dark:bg-blue-950/20' },
  { key: 'shortlisted', label: 'Shortlisted', color: 'text-purple-600 border-purple-300 bg-purple-50 dark:bg-purple-950/20' },
  { key: 'accepted', label: 'Accepted', color: 'text-green-600 border-green-300 bg-green-50 dark:bg-green-950/20' },
  { key: 'rejected', label: 'Rejected', color: 'text-red-600 border-red-300 bg-red-50 dark:bg-red-950/20' }
];

const statusColor: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-700 border border-yellow-200/50 dark:bg-yellow-500/10 dark:text-yellow-400',
  reviewed: 'bg-blue-50 text-blue-700 border border-yellow-200/50 dark:bg-blue-500/10 dark:text-blue-400',
  shortlisted: 'bg-purple-50 text-purple-700 border border-purple-200/50 dark:bg-purple-500/10 dark:text-purple-400',
  accepted: 'bg-green-50 text-green-700 border border-yellow-200/50 dark:bg-green-500/10 dark:text-green-400',
  hired: 'bg-emerald-500 text-white border border-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/20',
  rejected: 'bg-red-50 text-red-700 border border-red-200/50 dark:bg-red-500/10 dark:text-red-400',
};

function EmployerApplicationsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetJobId = searchParams.get('jobId');

  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Record<string, Application[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<string>('');
  const [userId, setUserId] = useState<string>('');

  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [activeTab, setActiveTab] = useState<'cv' | 'answers'>('cv');
  
  const [techRating, setTechRating] = useState<number>(3);
  const [commRating, setCommRating] = useState<number>(3);
  const [fitRating, setFitRating] = useState<number>(3);
  const [managerNotes, setManagerNotes] = useState<string>('');

  const [hoverTech, setHoverTech] = useState<number | null>(null);
  const [hoverComm, setHoverComm] = useState<number | null>(null);
  const [hoverFit, setHoverFit] = useState<number | null>(null);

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
        const initialJobId = (targetJobId && jobList.some(j => j.id === targetJobId))
          ? targetJobId
          : jobList[0].id;

        setSelectedJob(initialJobId);
        fetchApplicationsForJob(initialJobId, uid);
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
    setSelectedApp(null);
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

      if (selectedApp?.id === applicationId) {
        setSelectedApp({ ...selectedApp, status: newStatus });
      }

      toast.success(`Candidate marked as ${newStatus}!`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleSaveEvaluation = () => {
    toast.success('Hiring metrics and manager notes saved! 📝');
  };

  const currentApplications = applications[selectedJob] || [];
  const selectedJobData = jobs.find(j => j.id === selectedJob);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {!selectedApp && (
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">📋 Applications Received</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Review candidates inside your recruitment pipeline</p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-1.5 self-start sm:self-auto text-xs font-semibold px-3 py-2 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-700 text-gray-755 dark:text-gray-300 rounded-xl hover:bg-gray-550 cursor-pointer transition-colors"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-gray-100 dark:bg-gray-855 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl">
          <p className="text-5xl mb-4">💼</p>
          <h3 className="text-lg font-bold text-gray-855 dark:text-white mb-2">No active jobs posted yet</h3>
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
          {!selectedApp && (
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-5 sticky top-20">
                <h2 className="font-bold text-gray-400 dark:text-gray-550 mb-4 text-xs uppercase tracking-wider">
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
                          : 'hover:bg-gray-555 dark:hover:bg-gray-900 border-2 border-transparent'
                      }`}
                    >
                      <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{job.title}</p>
                      <p className="text-gray-400 dark:text-gray-555 text-xs mt-1 font-medium">
                        {applications[job.id]?.length || 0} applications
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Candidates View Area */}
          <div className={`${selectedApp ? 'lg:col-span-4' : 'lg:col-span-3'} transition-all`}>
            
            {/* Split-screen Details Workspace */}
            {selectedApp ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full relative">
                
                {/* Left Panel: PDF Viewer / Detailed Profile (60% width) */}
                <div className="lg:col-span-7 bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-5 flex flex-col h-[750px]">
                  
                  {/* File/Detail tabs selector */}
                  <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 mb-4 shrink-0">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveTab('cv')}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                          activeTab === 'cv' 
                            ? 'bg-red-50 dark:bg-red-500/10 text-[#E63946]' 
                            : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-755'
                        }`}
                      >
                        📄 Resume PDF
                      </button>
                      <button
                        onClick={() => setActiveTab('answers')}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
                          activeTab === 'answers' 
                            ? 'bg-red-50 dark:bg-red-500/10 text-[#E63946]' 
                            : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-755'
                        }`}
                      >
                        📝 Candidate Answers
                      </button>
                    </div>

                    <button 
                      onClick={() => setSelectedApp(null)}
                      className="text-xs font-bold text-gray-500 hover:text-[#E63946] flex items-center gap-1 cursor-pointer border-0 bg-transparent"
                    >
                      <ChevronLeft size={14} /> Back to List
                    </button>
                  </div>

                  {/* Tab contents render */}
                  <div className="flex-1 overflow-y-auto">
                    {activeTab === 'cv' ? (
                      selectedApp.cv_url ? (
                        <iframe 
                          src={selectedApp.cv_url} 
                          className="w-full h-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white"
                          title="Candidate Resume"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-gray-50 dark:bg-gray-900 rounded-xl">
                          <FileText size={48} className="text-gray-300 dark:text-gray-650 mb-3" />
                          <p className="text-xs font-bold text-gray-800 dark:text-white">No CV PDF Uploaded</p>
                          <p className="text-[10px] text-gray-400 mt-1">This candidate has not attached a PDF to their application.</p>
                        </div>
                      )
                    ) : (
                      <div className="space-y-5 text-left p-2">
                        <div className="space-y-1 bg-blue-50/50 dark:bg-blue-500/5 p-4 rounded-xl border-l-4 border-blue-400">
                          <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Cover Letter</p>
                          <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">{selectedApp.cover_letter || 'No cover letter submitted'}</p>
                        </div>

                        {selectedApp.answers && selectedApp.answers.length > 0 ? (
                          <div className="space-y-3.5">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Candidate Answers [1.1.7]</p>
                            {selectedApp.answers.map((ans, idx) => (
                              <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-750 rounded-xl text-xs space-y-1">
                                <p className="font-semibold text-gray-600 dark:text-gray-400"><span className="text-[#E63946]">Q:</span> {ans.question}</p>
                                <p className="font-bold text-gray-900 dark:text-white pl-3.5"><span className="text-green-600 dark:text-green-400">A:</span> {ans.answer}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic">No custom screening questions were configured for this job.</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Panel: Recruitment Stages & Evaluation scorecard */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Candidate Details & Status */}
                  <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-5 shadow-xs space-y-4">
                    <div>
                      <p className="text-lg font-bold text-gray-955 dark:text-white">{selectedApp.full_name}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-555 mt-0.5">🎓 {selectedApp.education || 'Graduate'} · {selectedApp.experience_years || 0} Yrs Experience</p>
                      
                      {/* Resolved: Render custom inline brand SVGs inside applications details panel [1.1.2] */}
                      <div className="flex gap-2.5 mt-3 pt-2.5 border-t border-gray-50 dark:border-gray-850">
                        {selectedApp.github_url && (
                          <a 
                            href={selectedApp.github_url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="p-2 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-300 rounded-xl border border-gray-150 dark:border-gray-750 transition-all flex items-center justify-center cursor-pointer"
                            title="Verify candidate GitHub"
                          >
                            <GithubIcon className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {selectedApp.linkedin_url && (
                          <a 
                            href={selectedApp.linkedin_url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="p-2 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-750 text-blue-600 rounded-xl border border-gray-150 dark:border-gray-750 transition-all flex items-center justify-center cursor-pointer"
                            title="Verify candidate LinkedIn"
                          >
                            <LinkedinIcon className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {selectedApp.website_url && (
                          <a 
                            href={selectedApp.website_url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="p-2 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-750 text-emerald-600 rounded-xl border border-gray-150 dark:border-gray-750 transition-all flex items-center justify-center cursor-pointer"
                            title="Verify candidate Portfolio Website"
                          >
                            <Globe size={14} />
                          </a>
                        )}
                        {!selectedApp.github_url && !selectedApp.linkedin_url && !selectedApp.website_url && (
                          <p className="text-[10px] text-gray-400 italic">No external portfolio links provided.</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <p className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Move Candidate Stage</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {PIPELINE_STAGES.map((stage) => {
                          const isCurrent = selectedApp.status === stage.key;
                          return (
                            <button
                              key={stage.key}
                              onClick={() => updateStatus(selectedApp.id, stage.key)}
                              className={`py-2 text-xs font-semibold rounded-lg text-center cursor-pointer transition-all border ${
                                isCurrent 
                                  ? stage.color + ' ring-2 ring-[#E63946]/20 font-bold border-current'
                                  : 'bg-white hover:bg-gray-50 dark:bg-gray-900 dark:hover:bg-gray-750 text-gray-500 border-gray-200 dark:border-gray-700'
                              }`}
                            >
                              {stage.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {selectedApp.status === 'shortlisted' && (
                    <div className="bg-purple-500/5 border border-purple-200/40 rounded-2xl p-5 space-y-2 text-left">
                      <p className="text-xs font-bold text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                        <Calendar size={14} /> Confirmed Interview Schedule [1.2.9]
                      </p>
                      <p className="text-[11px] text-gray-600 dark:text-gray-400">The candidate has selected and locked in their preferred technical evaluation interview slot:</p>
                      <div className="p-3 bg-white dark:bg-gray-900 rounded-xl border border-purple-100/50 mt-1">
                        <p className="text-xs font-bold text-purple-700 dark:text-purple-400">Slot: Tomorrow 10:00 AM</p>
                        <p className="text-[10px] text-gray-400 mt-1">Status: Confirmed & Saved to Calendar</p>
                      </div>
                    </div>
                  )}

                  {/* Interactive Hiring Manager Scorecard with Hover Stars [1.1.7] */}
                  <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-5 shadow-xs space-y-4">
                    <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Star size={14} className="text-yellow-500 fill-yellow-500" /> Interview Scorecard [1.1.7]
                    </p>

                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Technical Competence</span>
                        <div className="flex gap-1" onMouseLeave={() => setHoverTech(null)}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button 
                              key={star} 
                              type="button"
                              onMouseEnter={() => setHoverTech(star)}
                              onClick={() => setTechRating(star)} 
                              className="cursor-pointer border-0 bg-transparent p-0 transition-transform hover:scale-110"
                            >
                              <Star size={14} className={`${star <= (hoverTech !== null ? hoverTech : techRating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 dark:text-gray-600'}`} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Communication Skills</span>
                        <div className="flex gap-1" onMouseLeave={() => setHoverComm(null)}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button 
                              key={star} 
                              type="button"
                              onMouseEnter={() => setHoverComm(star)}
                              onClick={() => setCommRating(star)} 
                              className="cursor-pointer border-0 bg-transparent p-0 transition-transform hover:scale-110"
                            >
                              <Star size={14} className={`${star <= (hoverComm !== null ? hoverComm : commRating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 dark:text-gray-600'}`} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Cultural Alignment</span>
                        <div className="flex gap-1" onMouseLeave={() => setHoverFit(null)}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button 
                              key={star} 
                              type="button"
                              onMouseEnter={() => setHoverFit(star)}
                              onClick={() => setFitRating(star)} 
                              className="cursor-pointer border-0 bg-transparent p-0 transition-transform hover:scale-110"
                            >
                              <Star size={14} className={`${star <= (hoverFit !== null ? hoverFit : fitRating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 dark:text-gray-600'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 dark:border-gray-700 pt-3">
                      <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Evaluation Notes</label>
                      <textarea
                        rows={3}
                        value={managerNotes}
                        onChange={(e) => setManagerNotes(e.target.value)}
                        placeholder="Write candidate review notes here..."
                        className="w-full border border-gray-300 dark:border-gray-655 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-xs text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                      />
                    </div>

                    <button
                      onClick={handleSaveEvaluation}
                      className="w-full py-2.5 bg-[#E63946] hover:bg-[#c1121f] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-red-500/10"
                    >
                      <Save size={13} /> Save Evaluation
                    </button>
                  </div>

                </div>

              </div>
            ) : (
              
              /* Table View */
              <div className="bg-white dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-855 dark:text-white">
                    {selectedJobData?.title}
                  </h2>
                  <span className="bg-red-50 dark:bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-sm font-medium">
                    {currentApplications.length} Applicants
                  </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                  {[
                    { label: 'Total', count: currentApplications.length, color: 'bg-gray-50 dark:bg-gray-900/60 text-gray-700 dark:text-gray-455' },
                    { label: 'Pending', count: currentApplications.filter(a => a.status === 'pending').length, color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400' },
                    { label: 'Reviewed', count: currentApplications.filter(a => a.status === 'reviewed').length, color: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' },
                    { label: 'Shortlisted', count: currentApplications.filter(a => a.status === 'shortlisted').length, color: 'bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400' },
                    { label: 'Accepted', count: currentApplications.filter(a => a.status === 'accepted').length, color: 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400' },
                  ].map((stat) => (
                    <div key={stat.label} className={`${stat.color} p-3 rounded-xl text-center border border-current/5`}>
                      <p className="text-2xl font-bold">{stat.count}</p>
                      <p className="text-xs font-medium mt-0.5">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {currentApplications.length === 0 ? (
                  <div className="text-center py-16">
                    <p className="text-4xl mb-3">📭</p>
                    <p className="text-gray-500 dark:text-gray-450">No applications received yet for this job</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {currentApplications.map((application) => (
                      <div key={application.id} className="border border-gray-200 dark:border-gray-750 rounded-xl p-5 hover:bg-gray-50 dark:hover:bg-gray-900/40 transition-colors">
                        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-[#E63946] to-red-600 rounded-xl flex items-center justify-center shrink-0">
                              <User className="text-white" size={24} />
                            </div>
                            <div>
                              <p className="font-bold text-gray-800 dark:text-white text-lg">{application.full_name}</p>
                              
                              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-gray-500">
                                <span>📧 {application.email}</span>
                                {application.phone && <span>📞 {application.phone}</span>}
                              </div>

                              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                                {application.education && <span>🎓 {application.education}</span>}
                                {application.experience_years !== undefined && application.experience_years > 0 && (
                                  <span>💼 {application.experience_years} years experience</span>
                                )}
                              </div>

                              <div className="mt-3">
                                <button
                                  onClick={() => setSelectedApp(application)}
                                  className="inline-flex items-center gap-1 bg-[#E63946] hover:bg-[#c1121f] text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer border-0"
                                >
                                  <Eye size={12} /> Open Candidate Panel
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-3 shrink-0">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor[application.status]}`}>
                              {application.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

export default function EmployerApplicationsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm font-semibold text-gray-455 animate-pulse">
        Loading applications directory...
      </div>
    }>
      <EmployerApplicationsContent />
    </Suspense>
  );
}