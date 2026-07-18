'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Briefcase, Clock, DollarSign, Users, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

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
  created_at: string;
}

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = React.use(params);
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    const role = localStorage.getItem('role') || '';
    if (role === 'employer') {
      toast.error('Employers cannot browse jobs!');
      router.push('/dashboard');
      return;
    }
    setUserRole(role);
    fetchJob();
  }, []);

  const fetchJob = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/jobs/${id}`);
      const data = await res.json();
      setJob(data);
    } catch (err) {
      console.error('Failed to fetch job:', err);
    } finally {
      setLoading(false);
    }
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
      const res = await fetch(
        `http://127.0.0.1:8000/applications/?user_id=${user_id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            job_id: id,
            cover_letter: coverLetter,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.detail || 'Failed to apply');
        return;
      }

      setApplied(true);
      setShowApplyForm(false);
      toast.success('Application submitted successfully! 🎉');
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 bg-white rounded-2xl p-8">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-10 bg-gray-200 rounded w-2/3 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            </div>
            <div className="bg-white rounded-2xl p-6 h-48"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <p className="text-5xl mb-4">😕</p>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Job not found</h2>
        <Link href="/jobs" className="text-red-500 hover:underline">Back to Jobs</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">

      {/* Back Button */}
      <Link href="/jobs" className="flex items-center gap-2 text-gray-500 hover:text-red-500 mb-6 transition-colors">
        <ArrowLeft size={18} />
        Back to Jobs
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Main Content */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm p-8">

            {/* Job Header */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="bg-red-50 text-red-500 text-xs px-3 py-1 rounded-full font-medium">
                  {job.category}
                </span>
                <span className="bg-blue-50 text-blue-500 text-xs px-3 py-1 rounded-full font-medium">
                  {job.job_type}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{job.title}</h1>
              <p className="text-red-500 text-lg font-semibold">{job.company_name}</p>
            </div>

            {/* Job Meta */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin size={16} className="text-red-500 shrink-0" />
                <span className="text-sm">{job.location}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Briefcase size={16} className="text-red-500 shrink-0" />
                <span className="text-sm">{job.job_type}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock size={16} className="text-red-500 shrink-0" />
                <span className="text-sm">{new Date(job.deadline).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Users size={16} className="text-red-500 shrink-0" />
                <span className="text-sm">{job.views} views</span>
              </div>
            </div>

            {/* Skills */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-gray-800 mb-3">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span key={skill} className="bg-red-50 text-red-500 px-4 py-2 rounded-full text-sm font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-3">Job Description</h2>
              <div className="text-gray-600 leading-relaxed whitespace-pre-line">
                {job.description}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">

          {/* Salary */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <DollarSign size={18} className="text-red-500" />
              Salary Range
            </h3>
            <p className="text-2xl font-bold text-green-600">
              Rs. {job.salary_min?.toLocaleString()}
            </p>
            <p className="text-gray-400 text-sm">to</p>
            <p className="text-2xl font-bold text-green-600">
              Rs. {job.salary_max?.toLocaleString()}
            </p>
            <p className="text-gray-400 text-xs mt-1">per month</p>
          </div>

          {/* Apply Section — only for job seekers */}
          {!applied && (
            <div className="bg-white rounded-2xl shadow-sm p-6">
              {!showApplyForm ? (
                <button
                  onClick={() => {
                    if (!localStorage.getItem('token')) {
                      toast.error('Please login to apply!');
                      router.push('/login');
                      return;
                    }
                    setShowApplyForm(true);
                  }}
                  className="w-full bg-red-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-red-600 transition-colors shadow-lg"
                >
                  Apply Now →
                </button>
              ) : (
                <div>
                  <h3 className="font-bold text-gray-800 mb-4">Apply for this Job</h3>
                  <form onSubmit={handleApply} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cover Letter <span className="text-gray-400">(Optional)</span>
                      </label>
                      <textarea
                        rows={5}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 text-sm transition-colors"
                        placeholder="Tell the employer why you're a great fit..."
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={applying}
                      className="w-full bg-red-500 text-white py-3 rounded-xl font-semibold hover:bg-red-600 transition-colors disabled:opacity-50"
                    >
                      {applying ? 'Submitting...' : 'Submit Application'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowApplyForm(false)}
                      className="w-full border py-3 rounded-xl font-semibold text-gray-600 hover:bg-gray-50 transition-colors text-sm"
                    >
                      Cancel
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* Success Message */}
          {applied && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle className="text-green-500 shrink-0" size={24} />
                <p className="text-green-700 font-bold">Application Submitted!</p>
              </div>
              <p className="text-green-600 text-sm">
                The employer will review your application and contact you soon.
              </p>
            </div>
          )}

          {/* Deadline */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
              <Clock size={18} className="text-red-500" />
              Deadline
            </h3>
            <p className="text-red-500 font-semibold">
              {new Date(job.deadline).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>

          {/* Share */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="font-bold text-gray-800 mb-4">Share this Job</h3>
            <div className="flex gap-3">
              <button className="flex-1 bg-blue-600 text-white py-2 rounded-xl text-sm hover:bg-blue-700 transition-colors">
                Facebook
              </button>
              <button className="flex-1 bg-sky-500 text-white py-2 rounded-xl text-sm hover:bg-sky-600 transition-colors">
                Twitter
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}