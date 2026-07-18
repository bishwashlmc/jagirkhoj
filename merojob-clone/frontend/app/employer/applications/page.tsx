'use client';
import { useState, useEffect } from 'react';
import { User, Briefcase, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

interface Application {
  id: string;
  job_id: string;
  user_id: string;
  cover_letter: string;
  status: string;
  applied_at: string;
}

interface Job {
  id: string;
  title: string;
  location: string;
  applications: Application[];
}

const statusColor: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  reviewed: 'bg-blue-100 text-blue-700',
  accepted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function EmployerApplicationsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Record<string, Application[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<string>('');
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    const role = localStorage.getItem('role');
    const uid = localStorage.getItem('user_id') || '';
    if (role !== 'employer') {
      window.location.href = '/login';
      return;
    }
    setUserId(uid);
    fetchEmployerJobs(uid);
  }, []);

  const fetchEmployerJobs = async (uid: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/employers/${uid}/jobs`);
      const data = await res.json();
      const jobList = Array.isArray(data) ? data : [];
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
      const res = await fetch(
        `http://127.0.0.1:8000/applications/job/${jobId}?employer_id=${uid}`
      );
      const data = await res.json();
      setApplications(prev => ({
        ...prev,
        [jobId]: Array.isArray(data) ? data : []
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
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/applications/${applicationId}?status=${newStatus}&employer_id=${userId}`,
        {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (res.ok) {
        setApplications(prev => ({
          ...prev,
          [selectedJob]: prev[selectedJob].map(app =>
            app.id === applicationId ? { ...app, status: newStatus } : app
          )
        }));
        toast.success(`Application ${newStatus}! ✅`);
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const currentApplications = applications[selectedJob] || [];
  const selectedJobData = jobs.find(j => j.id === selectedJob);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">📋 Applications Received</h1>
        <p className="text-gray-500 mt-1">Review and manage applications for your job postings</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl">
          <p className="text-5xl mb-4">💼</p>
          <h3 className="text-xl font-bold text-gray-800 mb-2">No jobs posted yet</h3>
          <p className="text-gray-500 mb-6">Post a job to start receiving applications</p>
          <a href="/post-job" className="bg-red-500 text-white px-6 py-3 rounded-xl hover:bg-red-600 transition-colors font-medium">
            Post a Job
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

          {/* Job List Sidebar */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <h2 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide">
                Your Jobs
              </h2>
              <div className="space-y-2">
                {jobs.map((job) => (
                  <button
                    key={job.id}
                    onClick={() => handleSelectJob(job.id)}
                    className={`w-full text-left p-3 rounded-xl transition-all ${
                      selectedJob === job.id
                        ? 'bg-red-50 border-2 border-red-400'
                        : 'hover:bg-gray-50 border-2 border-transparent'
                    }`}
                  >
                    <p className="font-semibold text-gray-800 text-sm">{job.title}</p>
                    <p className="text-gray-400 text-xs mt-1">
                      {applications[job.id]?.length || 0} applications
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Applications List */}
          <div className="md:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">
                  {selectedJobData?.title}
                </h2>
                <span className="bg-red-50 text-red-500 px-3 py-1 rounded-full text-sm font-medium">
                  {currentApplications.length} applicants
                </span>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-3 mb-6">
                {[
                  { label: 'Total', count: currentApplications.length, color: 'bg-gray-100 text-gray-700' },
                  { label: 'Pending', count: currentApplications.filter(a => a.status === 'pending').length, color: 'bg-yellow-100 text-yellow-700' },
                  { label: 'Accepted', count: currentApplications.filter(a => a.status === 'accepted').length, color: 'bg-green-100 text-green-700' },
                  { label: 'Rejected', count: currentApplications.filter(a => a.status === 'rejected').length, color: 'bg-red-100 text-red-700' },
                ].map((stat) => (
                  <div key={stat.label} className={`${stat.color} p-3 rounded-xl text-center`}>
                    <p className="text-2xl font-bold">{stat.count}</p>
                    <p className="text-xs font-medium">{stat.label}</p>
                  </div>
                ))}
              </div>

              {currentApplications.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-4xl mb-3">📭</p>
                  <p className="text-gray-500">No applications received yet for this job</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {currentApplications.map((application) => (
  <div key={application.id} className="border rounded-xl p-5 hover:bg-gray-50 transition-colors">
    <div className="flex justify-between items-start gap-4">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-red-400 to-red-600 rounded-xl flex items-center justify-center shrink-0">
          <User className="text-white" size={24} />
        </div>
        <div className="flex-1">
          {/* Name & Contact */}
          <p className="font-bold text-gray-800 text-lg">{application.full_name}</p>
          <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              📧 {application.email}
            </span>
            {application.phone && (
              <span className="flex items-center gap-1">
                📞 {application.phone}
              </span>
            )}
          </div>

          {/* Education & Experience */}
          <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
            {application.education && (
              <span className="flex items-center gap-1">
                🎓 {application.education}
              </span>
            )}
            {application.experience_years > 0 && (
              <span className="flex items-center gap-1">
                💼 {application.experience_years} years experience
              </span>
            )}
          </div>

          {/* Skills */}
          {application.skills?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {application.skills.map((skill: string) => (
                <span key={skill} className="bg-red-50 text-red-500 text-xs px-3 py-1 rounded-full font-medium">
                  {skill}
                </span>
              ))}
            </div>
          )}

          {/* Applied Date */}
          <p className="text-gray-400 text-xs flex items-center gap-1 mt-2">
            <Clock size={12} />
            Applied: {new Date(application.applied_at).toLocaleDateString()}
          </p>

          {/* Cover Letter */}
          {application.cover_letter && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
              <p className="text-xs font-semibold text-blue-600 mb-1">Cover Letter:</p>
              <p className="text-sm text-gray-600">{application.cover_letter}</p>
            </div>
          )}
        </div>
      </div>

                        <div className="flex flex-col items-end gap-3 shrink-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[application.status]}`}>
                            {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                          </span>

                          {application.status === 'pending' && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => updateStatus(application.id, 'accepted')}
                                className="flex items-center gap-1 bg-green-500 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-green-600 transition-colors font-medium"
                              >
                                <CheckCircle size={14} />
                                Accept
                              </button>
                              <button
                                onClick={() => updateStatus(application.id, 'rejected')}
                                className="flex items-center gap-1 bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs hover:bg-red-600 transition-colors font-medium"
                              >
                                <XCircle size={14} />
                                Reject
                              </button>
                            </div>
                          )}

                          {application.status === 'accepted' && (
                            <button
                              onClick={() => updateStatus(application.id, 'rejected')}
                              className="flex items-center gap-1 border border-red-300 text-red-500 px-3 py-1.5 rounded-lg text-xs hover:bg-red-50 transition-colors"
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          )}

                          {application.status === 'rejected' && (
                            <button
                              onClick={() => updateStatus(application.id, 'accepted')}
                              className="flex items-center gap-1 border border-green-300 text-green-500 px-3 py-1.5 rounded-lg text-xs hover:bg-green-50 transition-colors"
                            >
                              <CheckCircle size={14} />
                              Accept
                            </button>
                          )}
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