'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Briefcase, FileText, User, LogOut, MapPin, Clock, Plus, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColor: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  reviewed: 'bg-blue-100 text-blue-700',
  accepted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function DashboardPage() {
  const [role, setRole] = useState<string>('jobseeker');
const [userId, setUserId] = useState<string>('');
const [userName, setUserName] = useState<string>('');
const [applications, setApplications] = useState<any[]>([]);
const [jobs, setJobs] = useState<any[]>([]);
const [loading, setLoading] = useState(true);

  useEffect(() => {
  const savedRole = localStorage.getItem('role') || 'jobseeker';
  const savedUserId = localStorage.getItem('user_id') || '';
  setRole(savedRole);
  setUserId(savedUserId);

  if (savedRole === 'jobseeker') {
    fetchMyApplications(savedUserId);
    fetchUserName(savedUserId, 'jobseeker');
  } else {
    fetchEmployerJobs(savedUserId);
    fetchUserName(savedUserId, 'employer');
  }
}, []);
const fetchUserName = async (uid: string, userRole: string) => {
  try {
    const url = userRole === 'employer'
      ? `http://127.0.0.1:8000/employers/${uid}`
      : `http://127.0.0.1:8000/users/${uid}`;
    const res = await fetch(url);
    const data = await res.json();
    setUserName(userRole === 'employer' ? data.company_name : data.full_name);
  } catch (err) {
    console.error('Failed to fetch user name');
  }
};

  const fetchMyApplications = async (uid: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/applications/my/${uid}`);
      const data = await res.json();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployerJobs = async (uid: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/employers/${uid}/jobs`);
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user_id');
    toast.success('Logged out successfully!');
    window.location.href = '/';
  };

  const handleDeleteJob = async (jobId: string) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/jobs/${jobId}?employer_id=${userId}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      if (res.ok) {
        setJobs(jobs.filter(j => j.id !== jobId));
        toast.success('Job deleted successfully!');
      }
    } catch (err) {
      toast.error('Failed to delete job');
    }
  };

  return (
  <div className="max-w-7xl mx-auto px-4 py-8">

    {/* Header */}
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '50%',
          background: '#FCEBEB', color: '#A32D2D',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '16px', fontWeight: 500, flexShrink: 0
        }}>
          {userName ? userName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
        </div>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--text-primary)' }}>
            Welcome back{userName ? `, ${userName.split(' ')[0]}` : ''}
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            {role === 'employer'
              ? `${jobs.length} active job${jobs.length !== 1 ? 's' : ''} posted`
              : `${applications.filter(a => a.status === 'pending').length} pending application${applications.filter(a => a.status === 'pending').length !== 1 ? 's' : ''}`
            }
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        {role === 'employer' ? (
          <Link href="/post-job" style={{
            fontSize: '13px', padding: '8px 16px',
            background: '#E63946', color: 'white',
            borderRadius: '8px', fontWeight: 500,
            textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px'
          }}>
            + Post job
          </Link>
        ) : (
          <Link href="/jobs" style={{
            fontSize: '13px', padding: '8px 16px',
            background: '#E63946', color: 'white',
            borderRadius: '8px', fontWeight: 500,
            textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px'
          }}>
            🔍 Find jobs
          </Link>
        )}
        <button onClick={handleLogout} style={{
          fontSize: '13px', padding: '8px 16px',
          background: 'var(--surface-1)', color: 'var(--text-secondary)',
          border: '0.5px solid var(--border)', borderRadius: '8px',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
        }}>
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </div>

    {/* Stats */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '1.5rem' }}>
      {role === 'jobseeker' ? (
        <>
          {[
            { label: 'Total applied', value: applications.length, color: 'var(--text-primary)' },
            { label: 'Pending', value: applications.filter(a => a.status === 'pending').length, color: '#854F0B' },
            { label: 'Reviewed', value: applications.filter(a => a.status === 'reviewed').length, color: '#185FA5' },
            { label: 'Accepted', value: applications.filter(a => a.status === 'accepted').length, color: '#3B6D11' },
          ].map(stat => (
            <div key={stat.label} style={{ background: 'var(--surface-1)', borderRadius: '8px', padding: '1rem' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{stat.label}</p>
              <p style={{ fontSize: '24px', fontWeight: 500, color: stat.color }}>{stat.value}</p>
            </div>
          ))}
        </>
      ) : (
        <>
          {[
            { label: 'Active jobs', value: jobs.length, color: 'var(--text-primary)' },
            { label: 'Total views', value: jobs.reduce((acc, j) => acc + (j.views || 0), 0), color: '#185FA5' },
            { label: 'Jobs posted', value: jobs.length, color: '#3B6D11' },
            { label: 'This month', value: jobs.filter(j => new Date(j.created_at).getMonth() === new Date().getMonth()).length, color: '#854F0B' },
          ].map(stat => (
            <div key={stat.label} style={{ background: 'var(--surface-1)', borderRadius: '8px', padding: '1rem' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{stat.label}</p>
              <p style={{ fontSize: '24px', fontWeight: 500, color: stat.color }}>{stat.value}</p>
            </div>
          ))}
        </>
      )}
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1rem' }}>

      {/* Main content */}
      <div>
        {/* Job Seeker Applications */}
        {role === 'jobseeker' && (
          <div style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)', borderRadius: '12px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>Your applications</p>
              <Link href="/jobs" style={{ fontSize: '12px', color: '#E63946', textDecoration: 'none' }}>
                Browse more →
              </Link>
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{ height: '60px', background: 'var(--surface-1)', borderRadius: '8px', animation: 'pulse 1.5s infinite' }}></div>
                ))}
              </div>
            ) : applications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <p style={{ fontSize: '2rem', marginBottom: '8px' }}>📝</p>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>No applications yet</p>
                <Link href="/jobs" style={{
                  fontSize: '13px', padding: '8px 16px',
                  background: '#E63946', color: 'white',
                  borderRadius: '8px', textDecoration: 'none', fontWeight: 500
                }}>
                  Find your first job
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {applications.map((application) => {
                  const statusStyles: Record<string, { bg: string; color: string }> = {
                    pending: { bg: '#FAEEDA', color: '#854F0B' },
                    reviewed: { bg: '#E6F1FB', color: '#185FA5' },
                    accepted: { bg: '#EAF3DE', color: '#3B6D11' },
                    rejected: { bg: '#FCEBEB', color: '#A32D2D' },
                  };
                  const style = statusStyles[application.status] || statusStyles.pending;
                  const initials = (application.company_name || '??').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();

                  return (
                    <div key={application.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 12px', background: 'var(--surface-1)',
                      borderRadius: '8px', gap: '8px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '32px', height: '32px', borderRadius: '8px',
                          background: '#E6F1FB', color: '#185FA5',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '11px', fontWeight: 500, flexShrink: 0
                        }}>
                          {initials}
                        </div>
                        <div>
                          <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>
                            {application.job_title || 'Job'}
                          </p>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {application.company_name || ''} · {new Date(application.applied_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span style={{
                        fontSize: '11px', padding: '3px 10px', borderRadius: '100px',
                        background: style.bg, color: style.color, fontWeight: 500, flexShrink: 0
                      }}>
                        {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Employer Jobs */}
        {role === 'employer' && (
          <div style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)', borderRadius: '12px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>Your job listings</p>
              <Link href="/post-job" style={{
                fontSize: '12px', padding: '6px 12px',
                background: '#E63946', color: 'white',
                borderRadius: '6px', textDecoration: 'none', fontWeight: 500
              }}>
                + Post new
              </Link>
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[1, 2].map(i => (
                  <div key={i} style={{ height: '60px', background: 'var(--surface-1)', borderRadius: '8px' }}></div>
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <p style={{ fontSize: '2rem', marginBottom: '8px' }}>💼</p>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>No jobs posted yet</p>
                <Link href="/post-job" style={{
                  fontSize: '13px', padding: '8px 16px',
                  background: '#E63946', color: 'white',
                  borderRadius: '8px', textDecoration: 'none', fontWeight: 500
                }}>
                  Post your first job
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {jobs.map((job) => (
                  <div key={job.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 12px', background: 'var(--surface-1)',
                    borderRadius: '8px', gap: '8px'
                  }}>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>{job.title}</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        📍 {job.location} · 👁 {job.views} views · 📅 {new Date(job.deadline).toLocaleDateString()}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <span style={{
                        fontSize: '11px', padding: '3px 10px', borderRadius: '100px',
                        background: job.is_active ? '#EAF3DE' : 'var(--surface-1)',
                        color: job.is_active ? '#3B6D11' : 'var(--text-muted)',
                        fontWeight: 500
                      }}>
                        {job.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <Link href={`/jobs/${job.id}`} style={{ fontSize: '12px', color: '#185FA5', textDecoration: 'none' }}>View</Link>
                      <button onClick={() => handleDeleteJob(job.id)} style={{
                        fontSize: '12px', color: '#A32D2D', background: 'none',
                        border: 'none', cursor: 'pointer'
                      }}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

        {/* Profile completion */}
        <div style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)', borderRadius: '12px', padding: '1.25rem' }}>
          <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '12px' }}>Profile</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Completion</span>
            <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-primary)' }}>60%</span>
          </div>
          <div style={{ height: '4px', borderRadius: '2px', background: 'var(--border-strong)', overflow: 'hidden', marginBottom: '8px' }}>
            <div style={{ width: '60%', height: '100%', background: '#E63946', borderRadius: '2px' }}></div>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>
            Add skills and education to boost visibility
          </p>
          <Link href="/profile" style={{
            fontSize: '12px', padding: '7px 12px',
            border: '0.5px solid var(--border)', borderRadius: '6px',
            color: 'var(--text-primary)', textDecoration: 'none',
            display: 'block', textAlign: 'center'
          }}>
            Edit profile
          </Link>
        </div>

        {/* Quick links */}
        <div style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)', borderRadius: '12px', padding: '1.25rem' }}>
          <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '10px' }}>Quick links</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {role !== 'employer' && (
              <Link href="/jobs" style={{
                fontSize: '13px', padding: '8px 10px', borderRadius: '6px',
                color: 'var(--text-secondary)', textDecoration: 'none',
                display: 'flex', alignItems: 'center', gap: '8px'
              }}>
                🔍 Browse jobs
              </Link>
            )}
            <Link href="/profile" style={{
              fontSize: '13px', padding: '8px 10px', borderRadius: '6px',
              color: 'var(--text-secondary)', textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              👤 My profile
            </Link>
            {role === 'employer' && (
              <>
                <Link href="/post-job" style={{
                  fontSize: '13px', padding: '8px 10px', borderRadius: '6px',
                  color: 'var(--text-secondary)', textDecoration: 'none',
                  display: 'flex', alignItems: 'center', gap: '8px'
                }}>
                  ✏️ Post a job
                </Link>
                <Link href="/employer/applications" style={{
                  fontSize: '13px', padding: '8px 10px', borderRadius: '6px',
                  color: 'var(--text-secondary)', textDecoration: 'none',
                  display: 'flex', alignItems: 'center', gap: '8px'
                }}>
                  📋 View applications
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}