'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, MapPin, Briefcase, Clock, SlidersHorizontal, CheckCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';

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
  views: number;
  created_at: string;
}

const CATEGORIES = ['All', 'IT & Technology', 'Education', 'Finance', 'Marketing', 'HR', 'Engineering', 'Design', 'Hospitality'];
const LOCATIONS = ['All', 'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Chitwan'];
const JOB_TYPES = ['All', 'Full-time', 'Part-time', 'Freelance', 'Internship'];

export default function JobsPage() {
  const searchParams = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [location, setLocation] = useState(searchParams.get('location') || 'All');
  const [jobType, setJobType] = useState('All');

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role === 'employer') {
      toast.error('Employers cannot browse jobs!');
      window.location.href = '/dashboard';
      return;
    }

    const searchParam = searchParams.get('search');
    const categoryParam = searchParams.get('category');
    const locationParam = searchParams.get('location');
    if (searchParam) setSearch(searchParam);
    if (categoryParam) setCategory(categoryParam);
    if (locationParam) setLocation(locationParam);

    fetchJobs();

    // Fetch applied job IDs if logged in
    const userId = localStorage.getItem('user_id');
    if (userId) fetchAppliedJobIds(userId);
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://127.0.0.1:8000/jobs/');
      const data = await res.json();
      // Filter out expired jobs
      const activeJobs = data.filter((job: Job) => 
        new Date(job.deadline) >= new Date()
      );
      setJobs(activeJobs);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppliedJobIds = async (userId: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/applications/my/${userId}/job-ids`);
      const data = await res.json();
      setAppliedJobIds(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch applied jobs');
    }
  };

  const filtered = jobs.filter((job) => {
    const matchSearch = search === '' ||
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company_name.toLowerCase().includes(search.toLowerCase()) ||
      job.skills.some(s => s.toLowerCase().includes(search.toLowerCase()));
    const matchCategory = category === 'All' || job.category === category;
    const matchLocation = location === 'All' || job.location === location;
    const matchType = jobType === 'All' || job.job_type === jobType;
    return matchSearch && matchCategory && matchLocation && matchType;
  });

  const getDaysLeft = (deadline: string) => {
    const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Last day!';
    if (days === 1) return '1 day left';
    return `${days} days left`;
  };

  const getDaysLeftColor = (deadline: string) => {
    const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (days <= 3) return 'text-red-500';
    if (days <= 7) return 'text-orange-500';
    return 'text-green-600';
  };

  return (
    <div>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No jobs found</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((job) => {
            const isApplied = appliedJobIds.includes(job.id);
            const daysLeft = Math.ceil((new Date(job.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            const deadlineColor = daysLeft <= 3 ? '#A32D2D' : daysLeft <= 7 ? '#854F0B' : '#3B6D11';
            const initials = job.company_name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
            const avatarColors = ['#E6F1FB:#185FA5', '#EAF3DE:#3B6D11', '#FCEBEB:#A32D2D', '#FAEEDA:#854F0B'];
            const colorPair = avatarColors[job.company_name.length % 4].split(':');

            return (
              <Link href={`/jobs/${job.id}`} key={job.id}>
                <div style={{
                  background: isApplied ? '#EAF3DE22' : 'var(--surface-2)',
                  border: isApplied ? '0.5px solid #3B6D11' : '0.5px solid var(--border)',
                  borderRadius: '12px',
                  padding: '1rem 1.25rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                  onMouseEnter={e => { if (!isApplied) (e.currentTarget as HTMLElement).style.borderColor = '#E63946'; }}
                  onMouseLeave={e => { if (!isApplied) (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; }}
                >
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    {/* Company Avatar */}
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '10px',
                      background: colorPair[0], color: colorPair[1],
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '14px', fontWeight: 500, flexShrink: 0
                    }}>
                      {initials}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      {/* Top row */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                            <p style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)' }}>{job.title}</p>
                            {isApplied && (
                              <span style={{
                                fontSize: '11px', padding: '2px 8px', borderRadius: '100px',
                                background: '#EAF3DE', color: '#3B6D11', fontWeight: 500,
                                display: 'flex', alignItems: 'center', gap: '3px'
                              }}>
                                ✓ Applied
                              </span>
                            )}
                          </div>
                          <p style={{ fontSize: '13px', color: '#E63946', marginBottom: '8px' }}>{job.company_name}</p>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          {job.salary_min && (
                            <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>
                              Rs. {job.salary_min.toLocaleString()}
                            </p>
                          )}
                          {job.salary_max && (
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                              – {job.salary_max.toLocaleString()} / mo
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Badges */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                        <span style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '100px', background: '#FCEBEB', color: '#A32D2D', fontWeight: 500 }}>
                          {job.category}
                        </span>
                        <span style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '100px', background: '#E6F1FB', color: '#185FA5', fontWeight: 500 }}>
                          {job.job_type}
                        </span>
                        {job.skills.slice(0, 3).map((skill: string) => (
                          <span key={skill} style={{
                            fontSize: '11px', padding: '3px 10px', borderRadius: '100px',
                            background: 'var(--surface-1)', color: 'var(--text-secondary)',
                            border: '0.5px solid var(--border)'
                          }}>
                            {skill}
                          </span>
                        ))}
                        {job.skills.length > 3 && (
                          <span style={{
                            fontSize: '11px', padding: '3px 10px', borderRadius: '100px',
                            background: 'var(--surface-1)', color: 'var(--text-muted)',
                            border: '0.5px solid var(--border)'
                          }}>
                            +{job.skills.length - 3}
                          </span>
                        )}
                      </div>

                      {/* Bottom row */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            📍 {job.location}
                          </span>
                          <span style={{ fontSize: '12px', color: deadlineColor, fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                            🕐 {daysLeft === 0 ? 'Last day!' : daysLeft === 1 ? '1 day left' : `${daysLeft} days left`}
                          </span>
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            👁 {job.views}
                          </span>
                        </div>
                        {isApplied ? (
                          <span style={{
                            fontSize: '12px', padding: '6px 16px',
                            background: '#EAF3DE', color: '#3B6D11',
                            border: '0.5px solid #3B6D11', borderRadius: '8px', fontWeight: 500
                          }}>
                            ✓ Applied
                          </span>
                        ) : (
                          <span style={{
                            fontSize: '12px', padding: '6px 16px',
                            background: '#E63946', color: 'white',
                            borderRadius: '8px', fontWeight: 500
                          }}>
                            Apply now
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}