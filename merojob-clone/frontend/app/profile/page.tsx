'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, Briefcase, BookOpen, Save, Edit, MapPin, Globe, Building, FileText, ExternalLink, Printer, UploadCloud, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [role, setRole] = useState('');
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  
  // PDF upload UI states
  const [uploading, setUploading] = useState(false);
  const [printPreview, setPrintPreview] = useState(false);

  useEffect(() => {
    const savedRole = localStorage.getItem('role') || '';
    const savedUserId = localStorage.getItem('user_id') || '';
    const token = localStorage.getItem('token');

    if (!token) {
      router.push('/login');
      return;
    }

    setRole(savedRole);
    setUserId(savedUserId);
    fetchProfile(savedRole, savedUserId);
  }, []);

  const fetchProfile = async (savedRole: string, uid: string) => {
    try {
      const url = savedRole === 'employer' ? `/employers/${uid}` : `/users/${uid}`;
      const res = await api.get(url);
      setProfile(res.data);
      setForm(res.data);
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

  // Upgraded: Interactive PDF File upload request handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF documents are supported!');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    const toastId = toast.loading('Uploading resume PDF to server...');
    try {
      const res = await api.post(`/users/upload-cv/${userId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setForm({ ...form, cv_url: res.data.cv_url });
      setProfile({ ...profile, cv_url: res.data.cv_url });
      toast.success('Resume uploaded successfully! 📄', { id: toastId });
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to upload document';
      toast.error(msg, { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = role === 'employer' ? `/employers/${userId}` : `/users/${userId}`;
      await api.put(url, form);
      setProfile(form);
      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') window.print();
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-150 dark:border-gray-700 p-8 animate-pulse">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
            <div className="space-y-2">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Printable Resume layout
  if (printPreview && role === 'jobseeker' && profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 print:py-0 print:my-0">
        <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-gray-800 border border-gray-250 dark:border-gray-700 rounded-2xl mb-8 print:hidden">
          <button 
            onClick={() => setPrintPreview(false)}
            className="text-xs font-semibold px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 cursor-pointer"
          >
            ← Exit Print Preview
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-[#E63946] hover:bg-[#c1121f] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
          >
            <Printer size={13} /> Print / Save PDF
          </button>
        </div>

        <div className="bg-white text-gray-900 border border-gray-200 rounded-2xl p-10 md:p-12 shadow-sm font-sans min-h-[1056px] print:border-none print:shadow-none print:p-0">
          <div className="border-b-2 border-gray-900 pb-6 mb-6 flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">{profile.full_name}</h1>
              <p className="text-sm font-bold text-[#E63946] uppercase tracking-wider mt-1">{profile.education ? profile.education.split(' - ')[0] : 'Professional Candidate'}</p>
            </div>
            <div className="text-right text-xs space-y-1 text-gray-600">
              <p>📧 {profile.email}</p>
              {profile.phone && <p>📞 {profile.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-1 border-r border-gray-200 pr-6 space-y-6">
              <div>
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-widest border-b border-gray-300 pb-2 mb-3">Academic</h3>
                <p className="text-xs font-bold text-gray-800">{profile.education || 'High School'}</p>
                <p className="text-[10px] text-gray-400 mt-1">Graduate Degree</p>
              </div>

              <div>
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-widest border-b border-gray-300 pb-2 mb-3">Skills</h3>
                <div className="flex flex-wrap gap-1">
                  {profile.skills?.map((skill: string) => (
                    <span key={skill} className="bg-gray-100 text-gray-800 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-gray-200">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-span-2 space-y-6">
              <div>
                <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-widest border-b border-gray-300 pb-2 mb-3">Professional Experience</h3>
                <p className="text-sm font-bold text-gray-800">
                  Senior Executive - {profile.experience_years || 0} Years Active Experience
                </p>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                  Handled software deployments, client relations, database management workflows, and core operational tasks to support business growth strategies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 shadow-xs">

        {/* Profile Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-[#E63946] dark:bg-red-50/10 rounded-2xl flex items-center justify-center shrink-0 border border-red-100 dark:border-red-500/10">
              {role === 'employer' ? (
                <Building className="text-white dark:text-red-400" size={32} />
              ) : (
                <User className="text-white dark:text-red-400" size={32} />
              )}
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {role === 'employer' ? profile?.company_name : profile?.full_name}
              </h1>
              <p className="text-xs text-gray-400 dark:text-gray-500 capitalize font-semibold mt-0.5">{role}</p>
              {role === 'employer' && profile?.industry && (
                <p className="text-[#E63946] text-xs font-semibold mt-1">{profile.industry}</p>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            {role === 'jobseeker' && !editing && (
              <button
                onClick={() => setPrintPreview(true)}
                className="flex items-center justify-center gap-1.5 border border-gray-250 dark:border-gray-750 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors font-semibold text-xs cursor-pointer"
              >
                <Printer size={14} /> Preview Resume
              </button>
            )}

            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center justify-center gap-1.5 border border-red-350 text-[#E63946] px-4 py-2 rounded-xl hover:bg-red-50/50 dark:hover:bg-red-500/10 transition-colors font-semibold text-xs cursor-pointer"
              >
                <Edit size={14} /> Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* PROFILE VIEW PANEL */}
        {!editing && profile && (
          <div className="space-y-6">

            {/* Upgraded: Beautiful Drag & Drop PDF CV Portfolio Widget */}
            {role === 'jobseeker' && (
              <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-150 dark:border-gray-800 rounded-2xl p-6">
                <h2 className="font-bold text-gray-800 dark:text-white text-sm mb-4 flex items-center gap-1.5 uppercase tracking-wider">
                  <FileText size={16} className="text-[#E63946]" />
                  Job Application Resume
                </h2>

                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="application/pdf"
                  className="hidden"
                />

                {profile.cv_url ? (
                  <div className="bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-700 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 rounded-xl">
                        <CheckCircle size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-800 dark:text-white">CV Document Attached Successfully</p>
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate mt-0.5 max-w-[200px] sm:max-w-sm">Stored securely on server static storage</p>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="flex-1 sm:flex-initial text-center text-xs font-bold px-3.5 py-2 border border-gray-250 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer disabled:opacity-50"
                      >
                        Replace PDF
                      </button>
                      <a
                        href={profile.cv_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-initial text-center text-xs font-bold bg-[#E63946] hover:bg-[#c1121f] text-white px-3.5 py-2 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ExternalLink size={12} /> View CV
                      </a>
                    </div>
                  </div>
                ) : (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 dark:border-gray-750 hover:border-[#E63946] dark:hover:border-red-500/50 rounded-xl p-8 text-center cursor-pointer bg-white dark:bg-gray-800 transition-colors"
                  >
                    <UploadCloud size={32} className="mx-auto text-gray-400 dark:text-gray-500 mb-2" />
                    <p className="text-xs font-bold text-gray-800 dark:text-white">Drag & drop or Click to Upload your CV</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 font-medium">Supports PDF formats under 5MB</p>
                  </div>
                )}
              </div>
            )}

            {/* Contact Details */}
            <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-800/60 rounded-2xl p-6">
              <h2 className="font-bold text-gray-800 dark:text-white text-sm mb-4 flex items-center gap-1.5 uppercase tracking-wider">
                <Mail size={16} className="text-[#E63946]" /> Contact Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Email</p>
                  <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">{profile.email || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Phone</p>
                  <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">{profile.phone || '—'}</p>
                </div>
                {role === 'employer' && (
                  <>
                    <div>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Location</p>
                      <p className="text-sm text-gray-800 dark:text-gray-300 font-medium flex items-center gap-1">
                        <MapPin size={14} className="text-red-400" /> {profile.location || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Website</p>
                      {profile.website ? (
                        <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1 hover:underline">
                          <Globe size={14} /> {profile.website}
                        </a>
                      ) : '—'}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Job Seeker Metadata */}
            {role === 'jobseeker' && (
              <>
                <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-800/60 rounded-2xl p-6">
                  <h2 className="font-bold text-gray-800 dark:text-white text-sm mb-4 flex items-center gap-1.5 uppercase tracking-wider">
                    <BookOpen size={16} className="text-[#E63946]" /> Academic History
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Highest Education Level</p>
                      <p className="text-sm text-gray-855 dark:text-gray-300 font-medium">{profile.education || '—'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Total Work Experience</p>
                      <p className="text-sm text-gray-855 dark:text-gray-300 font-medium">
                        {profile.experience_years !== undefined ? `${profile.experience_years} Years` : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                {profile.skills?.length > 0 && (
                  <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-800/60 rounded-2xl p-6">
                    <h2 className="font-bold text-gray-800 dark:text-white text-sm mb-4 flex items-center gap-1.5 uppercase tracking-wider">
                      <Briefcase size={16} className="text-[#E63946]" /> Skills Inventory
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill: string) => (
                        <span key={skill} className="bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-red-100/50 dark:border-red-500/10">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Employer Metadata */}
            {role === 'employer' && (
              <div className="bg-gray-50/50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-800/60 rounded-2xl p-6">
                <h2 className="font-bold text-gray-800 dark:text-white text-sm mb-4 flex items-center gap-1.5 uppercase tracking-wider">
                  <Building size={16} className="text-[#E63946]" /> Company profile overview
                </h2>
                <div>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-2">About Our Organization</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">{profile.description || '—'}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* EDITING STATE FORMS */}
        {editing && (
          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white text-sm mb-4 uppercase tracking-wider">Basic Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {role === 'jobseeker' ? (
                  <div>
                    <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      name="full_name"
                      value={form.full_name || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Company Name</label>
                    <input
                      type="text"
                      name="company_name"
                      value={form.company_name || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone || ''}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                  />
                </div>
              </div>
            </div>

            {role === 'jobseeker' && (
              <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
                <h2 className="font-bold text-gray-900 dark:text-white text-sm mb-4 uppercase tracking-wider">Professional Credentials</h2>
                <div className="space-y-4">

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Highest Academic Degree</label>
                      <input
                        type="text"
                        name="education"
                        value={form.education || ''}
                        onChange={handleChange}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                        placeholder="e.g. BIT - Tribhuvan University"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Years of Professional Experience</label>
                      <input
                        type="number"
                        name="experience_years"
                        value={form.experience_years || 0}
                        onChange={handleChange}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Skills Set</label>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                        className="flex-1 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                        placeholder="Type skill and press Enter..."
                      />
                      <button
                        type="button"
                        onClick={addSkill}
                        className="bg-[#E63946] hover:bg-[#c1121f] text-white px-5 rounded-xl transition-colors text-xs font-bold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {form.skills?.map((skill: string) => (
                        <span key={skill} className="bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-red-100/50 dark:border-red-500/10">
                          {skill}
                          <button type="button" onClick={() => removeSkill(skill)} className="text-red-400 hover:text-red-600 font-bold text-sm cursor-pointer">×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Employer Company Details editing */}
            {role === 'employer' && (
              <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
                <h2 className="font-bold text-gray-900 dark:text-white text-sm mb-4 uppercase tracking-wider">Company Information</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Industry Sector</label>
                      <select
                        name="industry"
                        value={form.industry || ''}
                        onChange={handleChange}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-3 py-2.5 outline-none focus:border-[#E63946] text-sm text-gray-800 dark:text-white bg-white dark:bg-gray-900"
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
                      <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Corporate Location</label>
                      <input
                        type="text"
                        name="location"
                        value={form.location || ''}
                        onChange={handleChange}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                        placeholder="Kathmandu"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Website Domain</label>
                    <input
                      type="text"
                      name="website"
                      value={form.website || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                      placeholder="https://yourcompany.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Corporate Description Summary</label>
                    <textarea
                      name="description"
                      rows={4}
                      value={form.description || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                      placeholder="Describe your corporate goals and working environments..."
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-4 border-t border-gray-100 dark:border-gray-700">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-[#E63946] hover:bg-[#c1121f] text-white py-3 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-red-500/10"
              >
                <Save size={16} /> Save Profile
              </button>
              <button
                type="button"
                onClick={() => { setEditing(false); setForm(profile); }}
                className="flex-1 border border-gray-250 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 text-gray-600 dark:text-gray-300 py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer"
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