'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Briefcase, ArrowLeft, Plus, HelpCircle, Building } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ['IT & Technology', 'Education', 'Finance', 'Marketing', 'HR', 'Engineering', 'Design', 'Hospitality', 'NGO/INGO'];
const JOB_TYPES = ['Full-time', 'Part-time', 'Freelance', 'Internship'];
const LOCATIONS = ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Chitwan', 'Butwal', 'Biratnagar', 'Dharan'];

export default function PostJobPage() {
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuth(); // Read user, logout and loading from context
  
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [questionInput, setQuestionInput] = useState('');
  const [questions, setQuestions] = useState<string[]>([]);

  const [form, setForm] = useState({
    title: '',
    location: 'Kathmandu',
    job_type: 'Full-time',
    category: 'IT & Technology',
    skills: [] as string[],
    salary_min: '',
    salary_max: '',
    description: '',
    deadline: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm({ ...form, skills: [...form.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setForm({ ...form, skills: form.skills.filter(s => s !== skill) });
  };

  const addQuestion = () => {
    if (questionInput.trim() && !questions.includes(questionInput.trim())) {
      setQuestions([...questions, questionInput.trim()]);
      setQuestionInput('');
    }
  };

  const removeQuestion = (q: string) => {
    setQuestions(questions.filter(item => item !== q));
  };

  const isSalaryRangeInvalid = form.salary_min && form.salary_max && parseInt(form.salary_max) < parseInt(form.salary_min);
  const todayDateStr = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user_id = localStorage.getItem('user_id');

    if (!form.title || !form.description || !form.deadline) {
      toast.error('Please fill all required fields!');
      return;
    }

    if (isSalaryRangeInvalid) {
      toast.error('Maximum salary cannot be lower than minimum salary!');
      return;
    }

    setLoading(true);
    try {
      await api.post(`/jobs/?employer_id=${user_id}`, {
        title: form.title,
        location: form.location,
        job_type: form.job_type,
        category: form.category,
        skills: form.skills,
        salary_min: form.salary_min ? parseInt(form.salary_min) : null,
        salary_max: form.salary_max ? parseInt(form.salary_max) : null,
        description: form.description,
        deadline: new Date(form.deadline).toISOString(),
        screening_questions: questions,
      });

      toast.success('Job posted successfully! 🎉');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-xs font-semibold text-gray-400 animate-pulse">Verifying Credentials...</div>
      </div>
    );
  }

  // Upgraded: Intercept and display a professional switcher if a Candidate attempts to access [2]
  if (user && user.role !== 'employer') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 text-center space-y-5 animate-slide-in shadow-xs">
          <div className="w-12 h-12 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-[#E63946] dark:text-red-400 border border-red-100 dark:border-red-500/10">
            <Building size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-950 dark:text-white">Corporate Access Required</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
              You are currently signed in as a **Candidate** ({user.email}). To post job vacancies, you must be signed in with an **Employer** account [2].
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

  // Fallback for unauthenticated guests
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 text-center space-y-5 shadow-xs">
          <div className="w-12 h-12 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-[#E63946]">
            <Building size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Authentication Required</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Please sign in with your Employer account to publish job listings.</p>
          </div>
          <button 
            onClick={() => router.push('/login')}
            className="w-full py-2.5 bg-[#E63946] text-white text-xs font-bold rounded-xl cursor-pointer border-0"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm p-8 animate-slide-in">

        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="bg-[#E63946] p-3 rounded-xl shadow-xs">
              <Briefcase className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Post a New Job</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Fill in details to attract qualified candidates</p>
            </div>
          </div>
          <button onClick={() => router.push('/dashboard')} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 border border-gray-250 dark:border-gray-750 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-550 cursor-pointer transition-colors">
            <ArrowLeft size={14} /> Back
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <fieldset disabled={loading} className="space-y-6">
            
            {/* Job Title */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                placeholder="e.g. Senior Frontend Developer"
              />
            </div>

            {/* Category & Job Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full border border-gray-300 dark:border-gray-655 rounded-xl px-4 py-2.5 outline-none focus:border-[#E63946] text-sm text-gray-850 dark:text-white bg-white dark:bg-gray-900 transition-all"
                >
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                  Job Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="job_type"
                  value={form.job_type}
                  onChange={handleChange}
                  className="w-full border border-gray-300 dark:border-gray-655 rounded-xl px-4 py-2.5 outline-none focus:border-[#E63946] text-sm text-gray-850 dark:text-white bg-white dark:bg-gray-900 transition-all"
                >
                  {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                Location <span className="text-red-500">*</span>
              </label>
              <select
                name="location"
                value={form.location}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-655 rounded-xl px-4 py-2.5 outline-none focus:border-[#E63946] text-sm text-gray-850 dark:text-white bg-white dark:bg-gray-900 transition-all"
              >
                {LOCATIONS.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>

            {/* Salary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                  Minimum Salary (NPR)
                </label>
                <input
                  type="number"
                  name="salary_min"
                  value={form.salary_min}
                  onChange={handleChange}
                  className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                  placeholder="e.g. 50000"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                  Maximum Salary (NPR)
                </label>
                <input
                  type="number"
                  name="salary_max"
                  value={form.salary_max}
                  onChange={handleChange}
                  placeholder="e.g. 80000"
                  className={`w-full border rounded-xl px-4 py-2.5 outline-none focus:ring-2 text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all ${
                    isSalaryRangeInvalid 
                      ? 'border-red-500 focus:ring-red-500/10 focus:border-red-500' 
                      : 'border-gray-300 dark:border-gray-650 focus:ring-red-500/20 focus:border-[#E63946]'
                  }`}
                />
                {isSalaryRangeInvalid && (
                  <p className="text-[10px] text-red-500 mt-1.5 font-semibold">Maximum salary must be greater than minimum salary.</p>
                )}
              </div>
            </div>

            {/* Required Skills */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                Required Skills
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  className="flex-1 border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                  placeholder="Type skill and press Enter"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="bg-[#E63946] hover:bg-[#c1121f] text-white px-5 py-2.5 rounded-xl transition-colors text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {form.skills.map((skill) => (
                  <span key={skill} className="bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-red-100/50 dark:border-red-500/10">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="text-red-445 hover:text-red-650 font-bold text-sm cursor-pointer border-0 bg-transparent p-0">×</button>
                  </span>
                ))}
              </div>
            </div>

            {/* Screening Questions */}
            <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
              <h2 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wider flex items-center gap-1">
                <HelpCircle size={14} className="text-[#E63946]" /> Candidate Screening Questionnaire
              </h2>
              <p className="text-[11px] text-gray-400 dark:text-gray-555 mb-4 leading-normal">
                Add screening questions (e.g., "Do you have 2+ years of React experience?"). Applicants must answer these when applying.
              </p>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addQuestion())}
                  className="flex-1 border border-gray-300 dark:border-gray-655 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                  placeholder="Type screening question..."
                />
                <button
                  type="button"
                  onClick={addQuestion}
                  className="bg-[#E63946] hover:bg-[#c1121f] text-white px-5 py-2.5 rounded-xl transition-colors text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {questions.map((q, index) => (
                  <div key={q} className="flex items-center justify-between p-3.5 bg-gray-50 dark:bg-gray-900/40 border border-gray-150 dark:border-gray-750 rounded-xl text-xs gap-4">
                    <span className="font-semibold text-gray-800 dark:text-gray-300 truncate">
                      <span className="text-[#E63946] mr-1">Q{index + 1}:</span> {q}
                    </span>
                    <button type="button" onClick={() => removeQuestion(q)} className="text-red-500 hover:text-red-700 font-bold shrink-0 cursor-pointer border-0 bg-transparent p-0">Remove</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Deadline */}
            <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                Application Deadline <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="deadline"
                required
                min={todayDateStr}
                value={form.deadline}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-655 rounded-xl px-4 py-2.5 outline-none focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                Job Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                required
                rows={8}
                value={form.description}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-655 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-700 dark:text-gray-355 transition-all"
                placeholder="Describe the role, responsibilities, requirements and benefits..."
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#E63946] hover:bg-[#c1121f] text-white py-4 rounded-xl font-bold text-sm transition-all disabled:opacity-50 shadow-sm cursor-pointer"
            >
              {loading ? 'Posting Job...' : 'Post Job Vacancy'}
            </button>
          </fieldset>
        </form>
      </div>
    </div>
  );
}