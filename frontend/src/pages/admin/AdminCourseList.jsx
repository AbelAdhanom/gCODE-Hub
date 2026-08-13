import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Clock, RefreshCw, ArrowRight, BookOpen, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import SearchBar from '../../components/common/SearchBar';
import { formatDateTime } from '../../utils';

export default function AdminCourseList() {
  const { courses, isSyncing, triggerSync, lastSync } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');

  const categories = ['all', ...new Set(courses.map(c => c.category))];

  const filtered = useMemo(() => courses.filter(c => {
    const matchSearch = !search ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.trainer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchCat = catFilter === 'all' || c.category === catFilter;
    return matchSearch && matchStatus && matchCat;
  }), [courses, search, statusFilter, catFilter]);

  const clearAll = () => { setSearch(''); setStatusFilter('all'); setCatFilter('all'); };

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">

        {/* Header */}
        <div className="admin-course-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="badge badge-teal mb-16">Admin</div>
            <h1 className="page-title">Course Management</h1>
            <p className="page-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={13} color="#64748b" />
              LMS data last synced: <strong style={{ color: '#030359' }}>{formatDateTime(lastSync)}</strong>
            </p>
          </div>
          <div className="admin-course-header-actions" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={triggerSync} disabled={isSyncing}>
              <RefreshCw size={14} style={{ animation: isSyncing ? 'spin 0.8s linear infinite' : 'none' }} />
              {isSyncing ? 'Syncing…' : 'Sync Now'}
            </button>
            <Link to="/admin" className="btn btn-ghost btn-sm">← Dashboard</Link>
          </div>
        </div>

        {isSyncing && (
          <div className="alert alert-info mb-24">
            <RefreshCw size={15} style={{ animation: 'spin 0.8s linear infinite', flexShrink: 0 }} />
            <span>Syncing course data from LMS — please wait…</span>
          </div>
        )}

        {/* Filters */}
        <div className="admin-course-filters" style={{ marginBottom: 20 }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search courses or trainers…" style={{ maxWidth: 320 }} />
          <div className="tab-bar">
            {[
              { key: 'all', label: 'All' },
              { key: 'active', label: 'Active' },
              { key: 'full', label: 'Full' },
            ].map(({ key, label }) => (
              <button
                key={key}
                className={`tab-btn ${statusFilter === key ? 'active' : ''}`}
                onClick={() => setStatusFilter(key)}
              >
                {label}
                <span style={{
                  marginLeft: 5, fontSize: '0.7rem', fontWeight: 700,
                  color: statusFilter === key ? 'rgba(255,255,255,0.7)' : '#64748b',
                }}>
                  {key === 'all' ? courses.length : courses.filter(c => c.status === key).length}
                </span>
              </button>
            ))}
          </div>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 180 }}
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
          >
            {categories.map(c => (
              <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
            ))}
          </select>
          {(search || statusFilter !== 'all' || catFilter !== 'all') && (
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>Clear filters</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
          Showing <strong style={{ color: '#030359' }}>{filtered.length}</strong> of {courses.length} courses
        </p>

        {/* Table */}
        <div className="table-wrap admin-course-table-wrap">
          <table className="admin-course-table">
            <thead className="admin-course-table-head">
              <tr>
                <th>Course Title</th>
                <th>Category</th>
                <th>Trainer</th>
                <th>Enrollment</th>
                <th>Status</th>
                <th>CPD Pts</th>
                <th>Last Sync</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(course => {
                const pct = Math.round((course.enrolled / course.capacity) * 100);
                return (
                  <tr key={course.id}>
                    <td>
                      <div className="admin-course-title">{course.title}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 3 }}>{course.price} · {course.duration}</div>
                    </td>
                    <td><span className="badge badge-slate">{course.category}</span></td>
                    <td className="admin-course-trainer">{course.trainer}</td>
                    <td>
                      <div className="admin-course-enrollment">
                        {course.enrolled}/{course.capacity}
                        <span style={{ marginLeft: 4, color: pct >= 100 ? '#fca5a5' : pct >= 80 ? '#fcd34d' : '#6ee7b7', fontSize: '0.72rem', fontWeight: 600 }}>
                          {pct}%
                        </span>
                      </div>
                      {/* Progress bar */}
                      <div style={{ height: 5, background: 'rgba(255,255,255,0.08)', borderRadius: 3, width: 90, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', width: `${pct}%`, borderRadius: 3,
                          background: pct >= 100 ? '#ef4444' : pct >= 80 ? '#f59e0b' : '#8b5cf6',
                          transition: 'width 0.4s ease',
                        }} />
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${course.status === 'full' ? 'badge-red' : 'badge-green'}`}>
                        {course.status}
                      </span>
                    </td>
                    <td className="admin-course-cpd">
                      {course.enrichment?.cpdPoints || <span style={{ color: '#475569' }}>—</span>}
                    </td>
                    <td style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={11} color="#64748b" />
                        {formatDateTime(course.lmsSync).split(',')[0]}
                      </div>
                    </td>
                    <td>
                      <Link to={`/admin/courses/${course.id}`} className="btn btn-secondary btn-sm">
                        <Edit2 size={12} /> Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '56px', color: '#64748b' }}>
            <BookOpen size={36} style={{ margin: '0 auto 16px', opacity: 0.25 }} />
            <p style={{ marginBottom: 16 }}>No courses match your current filters.</p>
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>Clear filters</button>
          </div>
        )}

      </div>
    </div>
  );
}
