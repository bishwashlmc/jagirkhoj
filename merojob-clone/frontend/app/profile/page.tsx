'use client';
import { useState, useEffect } from 'react';
import { User, Mail, Phone, Briefcase, BookOpen, Save, Edit, MapPin, Globe, Building } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const [role, setRole] = useState('');
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    const savedRole = localStorage.getItem('role') || '';
    const savedUserId = localStorage.getItem('user_id') || '';
    const token = localStorage.getItem('token');

    if (!token) {
      window.location.href = '/login';
      return;
    }

    setRole(savedRole);
    setUserId(savedUserId);
    fetchProfile(savedRole, savedUserId);
  }, []);

  const fetchProfile = async (savedRole: string, uid: string) => {
    try {
      const url = savedRole === 'employer'
        ? `http://127.0.0.1:8000/employers/${uid}`
        : `http://127.0.0.1:8000/users/${uid}`;
      const res = await fetch(url);
      const data = await res.json();
      setProfile(data);
      setForm(data);
    } catch (err) {
      console.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addSkill = () => {
    if (skillInput.trim() && !form.skills?.includes(skillInput.trim())) {
      setForm({ ...form, skills: [...(form.skills || []), skillInput.trim()] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setForm({ ...form, skills: form.skills.filter((s: string) => s !== skill) });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = role === 'employer'
        ? `http://127.0.0.1:8000/employers/${userId}`
        : `http://127.0.0.1:8000/users/${userId}`;
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setProfile(form);
        setEditing(false);
        toast.success('Profile updated successfully!');
      } else {
        toast.error('Failed to update profile');
      }
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-sm p-8 animate-pulse">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-20 h-20 bg-gray-200 rounded-2xl"></div>
            <div>
              <div className="h-6 bg-gray-200 rounded w-40 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-12 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow-sm p-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-gradient-to-br from-red-400 to-red-600 rounded-2xl flex items-center justify-center">
              {role === 'employer' ? (
                <Building className="text-white" size={40} />
              ) : (
                <User className="text-white" size={40} />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {role === 'employer' ? profile?.company_name : profile?.full_name}
              </h1>
              <p className="text-gray-500 capitalize">{role}</p>
              {role === 'employer' && profile?.industry && (
                <p className="text-red-500 text-sm font-medium">{profile.industry}</p>
              )}
            </div>
          </div>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 border border-red-300 text-red-500 px-4 py-2 rounded-xl hover:bg-red-50 transition-colors font-medium"
            >
              <Edit size={16} />
              Edit Profile
            </button>
          )}
        </div>

        {/* View Mode */}
        {!editing && profile && (
          <div className="space-y-6">

            {/* Contact Info */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Mail size={18} className="text-red-500" />
                Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Email</p>
                  <p className="text-gray-700 font-medium">{profile.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Phone</p>
                  <p className="text-gray-700 font-medium">{profile.phone || '—'}</p>
                </div>
                {role === 'employer' && (
                  <>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Location</p>
                      <p className="text-gray-700 font-medium flex items-center gap-1">
                        <MapPin size={14} className="text-red-400" />
                        {profile.location || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Website</p>
                      <p className="text-gray-700 font-medium flex items-center gap-1">
                        <Globe size={14} className="text-red-400" />
                        {profile.website || '—'}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Job Seeker Info */}
            {role === 'jobseeker' && (
              <>
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <BookOpen size={18} className="text-red-500" />
                    Professional Info
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Education</p>
                      <p className="text-gray-700 font-medium">{profile.education || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Experience</p>
                      <p className="text-gray-700 font-medium">{profile.experience_years ? `${profile.experience_years} years` : '—'}</p>
                    </div>
                  </div>
                </div>

                {profile.skills?.length > 0 && (
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <Briefcase size={18} className="text-red-500" />
                      Skills
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill: string) => (
                        <span key={skill} className="bg-red-50 text-red-500 px-4 py-2 rounded-full text-sm font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Employer Info */}
            {role === 'employer' && (
              <div className="bg-gray-50 rounded-2xl p-6">
                <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Building size={18} className="text-red-500" />
                  Company Info
                </h2>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">About</p>
                  <p className="text-gray-700">{profile.description || '—'}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Edit Mode */}
        {editing && (
          <form onSubmit={handleSave} className="space-y-6">

            {/* Basic Info */}
            <div className="border-b pb-6">
              <h2 className="font-bold text-gray-800 mb-4">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {role === 'jobseeker' ? (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      name="full_name"
                      value={form.full_name || ''}
                      onChange={handleChange}
                      className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name</label>
                    <input
                      type="text"
                      name="company_name"
                      value={form.company_name || ''}
                      onChange={handleChange}
                      className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Phone</label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone || ''}
                    onChange={handleChange}
                    className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                  />
                </div>
              </div>
            </div>

            {/* Job Seeker Fields */}
            {role === 'jobseeker' && (
              <div className="border-b pb-6">
                <h2 className="font-bold text-gray-800 mb-4">Professional Info</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Education</label>
                      <input
                        type="text"
                        name="education"
                        value={form.education || ''}
                        onChange={handleChange}
                        className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                        placeholder="e.g. BIT - Tribhuvan University"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Years of Experience</label>
                      <input
                        type="number"
                        name="experience_years"
                        value={form.experience_years || 0}
                        onChange={handleChange}
                        className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Skills</label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                        className="flex-1 border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                        placeholder="Add a skill..."
                      />
                      <button
                        type="button"
                        onClick={addSkill}
                        className="bg-red-500 text-white px-4 py-3 rounded-xl hover:bg-red-600 transition-colors"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {form.skills?.map((skill: string) => (
                        <span key={skill} className="bg-red-50 text-red-500 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                          {skill}
                          <button type="button" onClick={() => removeSkill(skill)} className="text-red-400 hover:text-red-600 font-bold">×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Employer Fields */}
            {role === 'employer' && (
              <div className="border-b pb-6">
                <h2 className="font-bold text-gray-800 mb-4">Company Info</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Industry</label>
                      <select
                        name="industry"
                        value={form.industry || ''}
                        onChange={handleChange}
                        className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                      >
                        <option value="">Select Industry</option>
                        <option>IT & Technology</option>
                        <option>Education</option>
                        <option>Finance</option>
                        <option>Healthcare</option>
                        <option>Hospitality</option>
                        <option>Engineering</option>
                        <option>NGO/INGO</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                      <input
                        type="text"
                        name="location"
                        value={form.location || ''}
                        onChange={handleChange}
                        className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                        placeholder="Kathmandu"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Website</label>
                    <input
                      type="text"
                      name="website"
                      value={form.website || ''}
                      onChange={handleChange}
                      className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                      placeholder="https://yourcompany.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Company Description</label>
                    <textarea
                      name="description"
                      rows={4}
                      value={form.description || ''}
                      onChange={handleChange}
                      className="w-full border rounded-xl px-4 py-3 outline-none focus:border-red-400 text-gray-700"
                      placeholder="Tell job seekers about your company..."
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-red-500 text-white py-4 rounded-xl font-bold hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save size={20} />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
              <button
                type="button"
                onClick={() => { setEditing(false); setForm(profile); }}
                className="flex-1 border py-4 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}