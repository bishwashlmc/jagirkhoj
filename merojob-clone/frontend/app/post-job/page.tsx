'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Briefcase } from 'lucide-react';

const CATEGORIES = ['IT & Technology', 'Education', 'Finance', 'Marketing', 'HR', 'Engineering', 'Design', 'Hospitality', 'NGO/INGO'];
const JOB_TYPES = ['Full-time', 'Part-time', 'Freelance', 'Internship'];
const LOCATIONS = ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Chitwan', 'Butwal', 'Biratnagar', 'Dharan'];

export default function PostJobPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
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

  useEffect(() => {
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');
    if (!token || role !== 'employer') {
      toast.error('Please login as employer to post jobs!');
      router.push('/login');
    }
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const user_id = localStorage.getItem('user_id');

    if (!form.title || !form.description || !form.deadline) {
      toast.error('Please fill all required fields!');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/jobs/?employer_id=${user_id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: form.title,
            location: form.location,
            job_type: form.job_type,
            category: form.category,
            skills: form.skills,
            salary_min: form.salary_min ? parseInt(form.salary_min) : null,
            salary_max: form.salary_max ? parseInt(form.salary_max) : null,
            description: form.description,
            deadline: new Date(form.deadline).toISOString(),
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.detail || 'Failed to post job');
        return;
      }

      toast.success('Job posted successfully! 🎉');
      router.push('/dashboard');
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow-sm p-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-red-500 p-3 rounded-xl">
            <Briefcase className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Post a New Job</h1>
            <p className="text-gray-500 text-sm">Fill in the details to attract the right candidates</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Job Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Job Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
              placeholder="e.g. Senior Frontend Developer"
            />
          </div>

          {/* Category & Job Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Job Type <span className="text-red-500">*</span>
              </label>
              <select
                name="job_type"
                value={form.job_type}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
              >
                {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Location <span className="text-red-500">*</span>
            </label>
            <select
              name="location"
              value={form.location}
              onChange={handleChange}
              className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
            >
              {LOCATIONS.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>

          {/* Salary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Minimum Salary (NPR)
              </label>
              <input
                type="number"
                name="salary_min"
                value={form.salary_min}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
                placeholder="e.g. 50000"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Maximum Salary (NPR)
              </label>
              <input
                type="number"
                name="salary_max"
                value={form.salary_max}
                onChange={handleChange}
                className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
                placeholder="e.g. 80000"
              />
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Required Skills
            </label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                className="flex-1 border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
                placeholder="Type a skill and press Enter or Add"
              />
              <button
                type="button"
                onClick={addSkill}
                className="bg-red-500 text-white px-4 py-3 rounded-xl hover:bg-red-600 transition-colors font-medium"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="bg-red-50 text-red-500 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-red-400 hover:text-red-600 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Application Deadline <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="deadline"
              required
              value={form.deadline}
              onChange={handleChange}
              className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Job Description <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              required
              rows={8}
              value={form.description}
              onChange={handleChange}
              className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700 transition-colors"
              placeholder="Describe the role, responsibilities, requirements and benefits..."
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-red-600 transition-colors disabled:opacity-50 shadow-lg"
          >
            {loading ? 'Posting Job...' : 'Post Job →'}
          </button>
        </form>
      </div>
    </div>
  );
}