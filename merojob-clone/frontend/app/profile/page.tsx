'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, Briefcase, BookOpen, Save, Edit, MapPin, Globe, Building, FileText, ExternalLink, Printer, UploadCloud, CheckCircle, X } from 'lucide-react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

// Upgraded: Clean inline brand SVGs to bypass Lucide v1.0 logo removals
const GithubIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
  </svg>
);

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [role, setRole] = useState('');
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  
  // Independent, section-level edit states
  const [editBasic, setEditBasic] = useState(false);
  const [editProfessional, setEditProfessional] = useState(false);
  const [editCompany, setEditCompany] = useState(false);
  const [editSocial, setEditSocial] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [printPreview, setPrintPreview] = useState(false);
  const [dragActive, setDragActive] = useState(false);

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

  const addSkill = async () => {
    if (skillInput.trim() && !form.skills?.includes(skillInput.trim())) {
      const updatedSkills = [...(form.skills || []), skillInput.trim()];
      const updatedForm = { ...form, skills: updatedSkills };
      
      try {
        const url = `/users/${userId}`;
        await api.put(url, updatedForm);
        setProfile(updatedForm);
        setForm(updatedForm);
        setSkillInput('');
        toast.success('Skill added! 🎯');
      } catch (err) {
        toast.error('Failed to update skills');
      }
    }
  };

  const removeSkill = async (skill: string) => {
    const updatedSkills = form.skills.filter((s: string) => s !== skill);
    const updatedForm = { ...form, skills: updatedSkills };
    
    try {
      const url = `/users/${userId}`;
      await api.put(url, updatedForm);
      setProfile(updatedForm);
      setForm(updatedForm);
      toast.success('Skill removed');
    } catch (err) {
      toast.error('Failed to remove skill');
    }
  };

  const saveSection = async (section: 'basic' | 'professional' | 'company' | 'social') => {
    setSaving(true);
    try {
      const url = role === 'employer' ? `/employers/${userId}` : `/users/${userId}`;
      await api.put(url, form);
      setProfile(form);
      
      if (section === 'basic') setEditBasic(false);
      if (section === 'professional') setEditProfessional(false);
      if (section === 'company') setEditCompany(false);
      if (section === 'social') setEditSocial(false);
      
      toast.success('Information updated successfully! 📝');
    } catch (err) {
      toast.error('Failed to save changes');
      setForm(profile);
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = (section: 'basic' | 'professional' | 'company' | 'social') => {
    setForm(profile);
    if (section === 'basic') setEditBasic(false);
    if (section === 'professional') setEditProfessional(false);
    if (section === 'company') setEditCompany(false);
    if (section === 'social') setEditSocial(false);
  };

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    const toastId = toast.loading('Uploading resume PDF to server...');
    try {
      const res = await api.post(`/users/upload-cv/${userId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF documents are supported!');
      return;
    }
    await uploadFile(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type !== 'application/pdf') {
        toast.error('Only PDF documents are supported!');
        return;
      }
      await uploadFile(file);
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
            className="text-xs font-semibold px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-550 cursor-pointer"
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
      <div className="space-y-6">

        {/* Profile Card Header */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 md:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              <p className="text-xs text-gray-400 dark:text-gray-555 capitalize font-semibold mt-0.5">{role}</p>
              {role === 'employer' && profile?.industry && (
                <p className="text-[#E63946] text-xs font-semibold mt-1">{profile.industry}</p>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            {role === 'jobseeker' && (
              <button
                onClick={() => setPrintPreview(true)}
                className="flex items-center justify-center gap-1.5 border border-gray-250 dark:border-gray-755 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors font-semibold text-xs cursor-pointer shadow-2xs"
              >
                <Printer size={14} /> Preview Resume
              </button>
            )}
          </div>
        </div>

        {/* Drag & Drop CV Widget */}
        {role === 'jobseeker' && (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-xs">
            <h2 className="font-bold text-gray-800 dark:text-white text-sm mb-4 flex items-center gap-1.5 uppercase tracking-wider">
              <FileText size={16} className="text-[#E63946]" />
              Job Application Resume
            </h2>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="application/pdf"
              className="hidden"
            />

            {profile.cv_url ? (
              <div className="bg-gray-50 dark:bg-gray-900/40 border border-gray-155 dark:border-gray-750 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 rounded-xl">
                    <CheckCircle size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-800 dark:text-white">CV Document Attached Successfully</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-550 truncate mt-0.5 max-w-[200px] sm:max-w-sm">Stored securely on server static storage</p>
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
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all bg-white dark:bg-gray-800 ${
                  dragActive
                    ? 'border-[#E63946] bg-red-50/10 dark:bg-red-500/5 scale-[1.01] shadow-md shadow-[#E63946]/5'
                    : 'border-gray-200 dark:border-gray-750 hover:border-[#E63946]'
                }`}
              >
                <UploadCloud size={32} className={`mx-auto mb-2 transition-transform ${dragActive ? 'text-[#E63946] scale-110' : 'text-gray-400 dark:text-gray-500'}`} />
                <p className="text-xs font-bold text-gray-800 dark:text-white">
                  {dragActive ? 'Drop PDF here to upload!' : 'Drag & drop or Click to Upload your CV'}
                </p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 font-medium">Supports PDF formats under 5MB</p>
              </div>
            )}
          </div>
        )}

        {/* SECTION-LEVEL PROFESSIONAL PORTFOLIOS WIDGET */}
        {role === 'jobseeker' && (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-xs relative">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 mb-4">
              <h2 className="font-bold text-gray-855 dark:text-white text-sm flex items-center gap-1.5 uppercase tracking-wider">
                <Globe size={16} className="text-[#E63946]" />
                Professional Portfolios
              </h2>
              {!editSocial ? (
                <button 
                  onClick={() => setEditSocial(true)}
                  className="text-xs font-bold text-[#E63946] hover:underline flex items-center gap-1 cursor-pointer border-0 bg-transparent"
                >
                  <Edit size={12} /> Edit
                </button>
              ) : (
                <button 
                  onClick={() => cancelEdit('social')}
                  className="text-xs font-bold text-gray-400 hover:text-gray-600 flex items-center gap-1 cursor-pointer border-0 bg-transparent"
                >
                  Cancel
                </button>
              )}
            </div>

            {!editSocial ? (
              <div className="space-y-4 text-left">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  
                  {/* GitHub Profile */}
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 p-3 rounded-xl border border-gray-150 dark:border-gray-750">
                    <GithubIcon className="h-5 w-5 text-gray-800 dark:text-gray-300" />
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-gray-400 dark:text-gray-555 uppercase tracking-wider">GitHub</p>
                      {profile.github_url ? (
                        <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate block max-w-[150px]">
                          View Profile
                        </a>
                      ) : (
                        <p className="text-xs font-semibold text-gray-400 italic">Not Linked</p>
                      )}
                    </div>
                  </div>

                  {/* LinkedIn Profile */}
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 p-3 rounded-xl border border-gray-150 dark:border-gray-750">
                    <LinkedinIcon className="h-5 w-5 text-blue-600" />
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-gray-400 dark:text-gray-555 uppercase tracking-wider">LinkedIn</p>
                      {profile.linkedin_url ? (
                        <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate block max-w-[150px]">
                          View Profile
                        </a>
                      ) : (
                        <p className="text-xs font-semibold text-gray-400 italic">Not Linked</p>
                      )}
                    </div>
                  </div>

                  {/* Website Profile */}
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 p-3 rounded-xl border border-gray-150 dark:border-gray-750">
                    <Globe size={18} className="text-emerald-600" />
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold text-gray-400 dark:text-gray-555 uppercase tracking-wider">Website</p>
                      {profile.website_url ? (
                        <a href={profile.website_url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate block max-w-[150px]">
                          View Website
                        </a>
                      ) : (
                        <p className="text-xs font-semibold text-gray-400 italic">Not Linked</p>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-slide-in text-left">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">GitHub URL</label>
                    <input
                      type="url"
                      name="github_url"
                      value={form.github_url || ''}
                      onChange={handleChange}
                      placeholder="https://github.com/..."
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-xs text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">LinkedIn URL</label>
                    <input
                      type="url"
                      name="linkedin_url"
                      value={form.linkedin_url || ''}
                      onChange={handleChange}
                      placeholder="https://linkedin.com/in/..."
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-xs text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Website URL</label>
                    <input
                      type="url"
                      name="website_url"
                      value={form.website_url || ''}
                      onChange={handleChange}
                      placeholder="https://yourwebsite.com"
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-xs text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    />
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={() => saveSection('social')}
                  disabled={saving}
                  className="text-xs font-bold px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors cursor-pointer border-0 flex items-center gap-1"
                >
                  <Save size={12} /> Save Portfolios
                </button>
              </div>
            )}
          </div>
        )}

        {/* SECTION 1: Personal Contact Information */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-xs relative">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 mb-4">
            <h2 className="font-bold text-gray-855 dark:text-white text-sm flex items-center gap-1.5 uppercase tracking-wider">
              <Mail size={16} className="text-[#E63946]" />
              Personal Contact Details
            </h2>
            {!editBasic ? (
              <button 
                onClick={() => setEditBasic(true)}
                className="text-xs font-bold text-[#E63946] hover:underline flex items-center gap-1 cursor-pointer border-0 bg-transparent"
              >
                <Edit size={12} /> Edit
              </button>
            ) : (
              <button 
                onClick={() => cancelEdit('basic')}
                className="text-xs font-bold text-gray-400 hover:text-gray-650 flex items-center gap-1 cursor-pointer border-0 bg-transparent"
              >
                Cancel
              </button>
            )}
          </div>

          {!editBasic ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
              <div>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Email</p>
                <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">{profile.email || '—'}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Phone</p>
                <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">{profile.phone || '—'}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-slide-in text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {role === 'jobseeker' ? (
                  <div>
                    <label className="block text-xs font-semibold text-gray-650 dark:text-gray-300 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      name="full_name"
                      value={form.full_name || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Company Name</label>
                    <input
                      type="text"
                      name="company_name"
                      value={form.company_name || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone || ''}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => saveSection('basic')}
                disabled={saving}
                className="text-xs font-bold px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors cursor-pointer border-0 flex items-center gap-1"
              >
                <Save size={12} /> Save Contact info
              </button>
            </div>
          )}
        </div>

        {/* SECTION 2: Candidate Academic Details */}
        {role === 'jobseeker' && (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-xs relative">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 mb-4">
              <h2 className="font-bold text-gray-855 dark:text-white text-sm flex items-center gap-1.5 uppercase tracking-wider">
                <BookOpen size={16} className="text-[#E63946]" />
                Academic History & Experience
              </h2>
              {!editProfessional ? (
                <button 
                  onClick={() => setEditProfessional(true)}
                  className="text-xs font-bold text-[#E63946] hover:underline flex items-center gap-1 cursor-pointer border-0 bg-transparent"
                >
                  <Edit size={12} /> Edit
                </button>
              ) : (
                <button 
                  onClick={() => cancelEdit('professional')}
                  className="text-xs font-bold text-gray-400 hover:text-gray-600 flex items-center gap-1 cursor-pointer border-0 bg-transparent"
                >
                  Cancel
                </button>
              )}
            </div>

            {!editProfessional ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                <div>
                  <p className="text-[10px] text-gray-400 dark:text-gray-555 font-bold uppercase tracking-wider mb-1">Highest Academic Degree</p>
                  <p className="text-sm text-gray-850 dark:text-gray-300 font-medium">{profile.education || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 dark:text-gray-555 font-bold uppercase tracking-wider mb-1">Total Work Experience</p>
                  <p className="text-sm text-gray-855 dark:text-gray-300 font-medium">
                    {profile.experience_years !== undefined ? `${profile.experience_years} Years` : '—'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-slide-in text-left">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Highest Academic Degree</label>
                    <input
                      type="text"
                      name="education"
                      value={form.education || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                      placeholder="e.g. BIT - Tribhuvan University"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Years of Professional Experience</label>
                    <input
                      type="number"
                      name="experience_years"
                      value={form.experience_years || 0}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => saveSection('professional')}
                  disabled={saving}
                  className="text-xs font-bold px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors cursor-pointer border-0 flex items-center gap-1"
                >
                  <Save size={12} /> Save Academic Info
                </button>
              </div>
            )}
          </div>
        )}

        {/* SECTION 3: Skills Inventory Card */}
        {role === 'jobseeker' && (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-xs text-left">
            <h2 className="font-bold text-gray-850 dark:text-white text-sm mb-4 flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-100 dark:border-gray-700 pb-3">
              <Briefcase size={16} className="text-[#E63946]" />
              Skills Inventory
            </h2>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                className="flex-1 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                placeholder="Add new skill..."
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
              {profile.skills?.map((skill: string) => (
                <span key={skill} className="bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-red-100/50 dark:border-red-500/10">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)} className="text-red-450 hover:text-red-650 font-bold text-sm cursor-pointer border-0 bg-transparent p-0">×</button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 4: Employer Company Profile details */}
        {role === 'employer' && (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-xs relative">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3 mb-4">
              <h2 className="font-bold text-gray-855 dark:text-white text-sm flex items-center gap-1.5 uppercase tracking-wider">
                <Building size={16} className="text-[#E63946]" />
                Company Profile & Settings
              </h2>
              {!editCompany ? (
                <button 
                  onClick={() => setEditCompany(true)}
                  className="text-xs font-bold text-[#E63946] hover:underline flex items-center gap-1 cursor-pointer border-0 bg-transparent"
                >
                  <Edit size={12} /> Edit
                </button>
              ) : (
                <button 
                  onClick={() => cancelEdit('company')}
                  className="text-xs font-bold text-gray-400 hover:text-gray-600 flex items-center gap-1 cursor-pointer border-0 bg-transparent"
                >
                  Cancel
                </button>
              )}
            </div>

            {!editCompany ? (
              <div className="space-y-4 text-left">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Corporate Location</p>
                    <p className="text-sm text-gray-855 dark:text-gray-300 font-medium flex items-center gap-1">
                      <MapPin size={14} className="text-red-400" />
                      {profile.location || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-1">Industry Sector</p>
                    <p className="text-sm text-gray-855 dark:text-gray-300 font-medium">{profile.industry || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-555 font-bold uppercase tracking-wider mb-1">Website Domain</p>
                    {profile.website ? (
                      <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1 hover:underline">
                        <Globe size={14} />
                        {profile.website}
                      </a>
                    ) : '—'}
                  </div>
                </div>
                <div className="border-t border-gray-50 dark:border-gray-800 pt-3">
                  <p className="text-[10px] text-gray-400 dark:text-gray-555 font-bold uppercase tracking-wider mb-1.5">Corporate Description Summary</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">{profile.description || '—'}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-slide-in text-left">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Industry Sector</label>
                    <select
                      name="industry"
                      value={form.industry || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-3 py-2.5 outline-none focus:border-[#E63946] text-sm text-gray-805 dark:text-white bg-white dark:bg-gray-900"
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
                    <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Corporate Location</label>
                    <input
                      type="text"
                      name="location"
                      value={form.location || ''}
                      onChange={handleChange}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                      placeholder="Kathmandu"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Website Domain</label>
                  <input
                    type="text"
                    name="website"
                    value={form.website || ''}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900"
                    placeholder="https://yourcompany.com"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-gray-655 dark:text-gray-300 mb-1.5">Corporate Description Summary</label>
                  <textarea
                    name="description"
                    rows={4}
                    value={form.description || ''}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-650 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-[#E63946] text-sm text-gray-900 dark:text-white bg-white dark:bg-gray-900 transition-all"
                    placeholder="Describe your corporate goals..."
                  />
                </div>
                <button
                  type="button"
                  onClick={() => saveSection('company')}
                  disabled={saving}
                  className="text-xs font-bold px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors cursor-pointer border-0 flex items-center gap-1"
                >
                  <Save size={12} /> Save Company profile
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}