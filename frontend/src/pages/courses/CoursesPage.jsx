import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, ArrowRight, GraduationCap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import SearchBar from '../../components/common/SearchBar';

const levels = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];
const allCategories = (courses) => ['All', ...new Set(courses.map(c => c.category))];
const availabilityOptions = ['All', 'Available', 'Full'];

export default function CoursesPage() {
  const { courses } = useApp();
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('All Levels');
  const [cat, setCat] = useState('All');
  const [availability, setAvailability] = useState('All');

  const categories = allCategories(courses);

  const filtered = useMemo(() => courses.filter(c => {
    const matchLevel = level === 'All Levels' || c.level === level;
    const matchCat = cat === 'All' || c.category === cat;
    const matchAvail =
      availability === 'All' ||
      (availability === 'Available' && c.status !== 'full') ||
      (availability === 'Full' && c.status === 'full');
    const matchSearch = !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.trainer.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchCat && matchAvail && matchSearch;
  }), [courses, search, level, cat, availability]);

  const statusColor = { active: 'badge-green', full: 'badge-red' };
  const levelColor = { Beginner: 'badge-teal', Intermediate: 'badge-sky', Advanced: 'badge-amber' };

  const clearAll = () => { setCat('All'); setLevel('All Levels'); setAvailability('All'); setSearch(''); };
  const hasFilters = cat !== 'All' || level !== 'All Levels' || availability !== 'All' || search;

  return (
    <div className="wave-bg" style={{ paddingTop: 68 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal mb-16">Learn With Us</div>
          <h1 className="page-title">Course Catalog</h1>
          <p className="page-subtitle">Instructor-led programmes for individuals and teams — from data analytics to cybersecurity and project leadership.</p>
        </div>

        <div className="layout-with-sidebar">
          {/* Sidebar */}
          <aside className="sidebar">
            <p className="sidebar-title">Filter Courses</p>

            <div className="filter-group">
              <span className="filter-label">Category</span>
              {categories.map(c => (
                <div key={c} className={`filter-option ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
                  {c}
                  <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#64748b' }}>
                    {c === 'All' ? courses.length : courses.filter(x => x.category === c).length}
                  </span>
                </div>
              ))}
            </div>

            <div className="filter-group">
              <span className="filter-label">Level</span>
              {levels.map(l => (
                <div key={l} className={`filter-option ${level === l ? 'active' : ''}`} onClick={() => setLevel(l)}>
                  {l}
                </div>
              ))}
            </div>

            <div className="filter-group">
              <span className="filter-label">Availability</span>
              {availabilityOptions.map(s => (
                <div
                  key={s}
                  className={`filter-option ${availability === s ? 'active' : ''}`}
                  onClick={() => setAvailability(s)}
                >
                  {s}
                  <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#64748b' }}>
                    {s === 'All' ? courses.length
                      : s === 'Available' ? courses.filter(c => c.status !== 'full').length
                      : courses.filter(c => c.status === 'full').length}
                  </span>
                </div>
              ))}
            </div>

            {hasFilters && (
              <button className="btn btn-ghost btn-sm w-full" style={{ justifyContent: 'center', marginTop: 8 }} onClick={clearAll}>
                Clear all filters
              </button>
            )}
          </aside>

          {/* Results */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                {filtered.length} course{filtered.length !== 1 ? 's' : ''} found
              </p>
              <SearchBar value={search} onChange={setSearch} placeholder="Search courses or trainers…" style={{ maxWidth: 300 }} />
            </div>

            {filtered.length === 0 ? (
              <div className="card" style={{ padding: '56px', textAlign: 'center', color: '#64748b' }}>
                <GraduationCap size={40} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                <p>No courses match your search.</p>
                <button className="btn btn-ghost mt-16" onClick={clearAll}>Clear filters</button>
              </div>
            ) : (
              <div className="grid-2 stagger">
                {filtered.map(course => {
                  const spotsLeft = course.capacity - course.enrolled;
                  return (
                    <Link key={course.id} to={`/courses/${course.id}`} style={{ textDecoration: 'none' }}>
                      <div className="card" style={{ padding: '28px', height: '100%', display: 'flex', flexDirection: 'column' }}>

                        {/* Top badges */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                          <span className={`badge ${levelColor[course.level]}`}>{course.level}</span>
                          <span className={`badge ${statusColor[course.status] || 'badge-slate'}`}>
                            {course.status === 'full' ? 'Full' : `${spotsLeft} spot${spotsLeft !== 1 ? 's' : ''} left`}
                          </span>
                        </div>

                        {/* Category */}
                        <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#a78bfa', marginBottom: 8 }}>
                          {course.category}
                        </p>

                        {/* Title */}
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: '#ffffff', marginBottom: 10, lineHeight: 1.3, flex: 1 }}>
                          {course.title}
                        </h3>

                        {/* Description */}
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.65, marginBottom: 18 }}>
                          {course.description.substring(0, 100)}…
                        </p>

                        {/* Trainer */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.65rem', fontWeight: 700, color: 'white', flexShrink: 0,
                          }}>
                            {course.trainer.split(' ').map(n => n[0]).join('').substring(0, 2)}
                          </div>
                          <span style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>{course.trainer}</span>
                        </div>

                        {/* Meta footer */}
                        <div style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.08)',
                        }}>
                          <div style={{ display: 'flex', gap: 16 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: '#64748b' }}>
                              <Clock size={12} /> {course.duration}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: '#64748b' }}>
                              <Users size={12} /> {course.enrolled}/{course.capacity}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontWeight: 700, color: '#a78bfa', fontSize: '0.95rem' }}>{course.price}</span>
                            <ArrowRight size={14} color="#8b5cf6" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
