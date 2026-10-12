import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Clock, RefreshCw, BookOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { formatDateTime } from '../../utils';
import { useTranslation } from 'react-i18next';

export default function AdminCourseList() {
  const { t } = useTranslation();
  const { courses, isSyncing, triggerSync, lastSync } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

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

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedCourses = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, catFilter]);


  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: t('admin.courses.management', 'MANAGEMENT'), className: 'badge-orange' }}
          title={t('admin.courses.title', 'Course Management')}
          subtitle={`${t('admin.courses.subtitle', 'LMS data last synced:')} ${formatDateTime(lastSync)}`}
        >
          <button className="btn btn-primary btn-sm" onClick={triggerSync} disabled={isSyncing}>
            <RefreshCw size={14} style={{ animation: isSyncing ? 'spin 0.8s linear infinite' : 'none' }} />
            {isSyncing ? t('admin.courses.syncing', 'Syncing…') : t('admin.courses.syncNow', 'Sync Now')}
          </button>
          <Link to="/" className="btn btn-ghost btn-sm">← {t('admin.sidebar.dashboard', 'Dashboard')}</Link>
        </PageHeader>

        {isSyncing && (
          <div className="alert alert-info mb-24">
            <RefreshCw size={15} style={{ animation: 'spin 0.8s linear infinite', flexShrink: 0 }} />
            <span>{t('admin.courses.syncingMessage', 'Syncing course data from LMS — please wait…')}</span>
          </div>
        )}

        {/* Filters */}
        <div className="admin-course-filters" style={{ marginBottom: 20 }}>
          <SearchBar value={search} onChange={setSearch} placeholder={t('admin.courses.searchPlaceholder', 'Search courses or trainers…')} style={{ maxWidth: 320 }} />
          <div className="tab-bar">
            {[
              { key: 'all', label: t('admin.courses.tabs.all', 'All') },
              { key: 'active', label: t('admin.courses.tabs.active', 'Active') },
              { key: 'full', label: t('admin.courses.tabs.full', 'Full') },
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
              <option key={c} value={c}>{c === 'all' ? t('admin.courses.allCategories', 'All Categories') : c}</option>
            ))}
          </select>
          {(search || statusFilter !== 'all' || catFilter !== 'all') && (
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>{t('admin.courses.clearFilters', 'Clear filters')}</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
          {t('admin.courses.showing', 'Showing')} <strong style={{ color: '#030359' }}>{filtered.length}</strong> {t('admin.courses.of', 'of')} {courses.length} {t('admin.courses.coursesText', 'courses')}
        </p>

        {/* Table */}
        {filtered.length > 0 ? (
          <div className="table-wrap admin-course-table-wrap">
            <table className="admin-course-table">
              <thead className="admin-course-table-head">
                <tr>
                  <th>{t('admin.courses.table.courseTitle', 'Course Title')}</th>
                  <th>{t('admin.courses.table.category', 'Category')}</th>
                  <th>{t('admin.courses.table.trainer', 'Trainer')}</th>
                  <th>{t('admin.courses.table.enrollment', 'Enrollment')}</th>
                  <th>{t('admin.courses.table.status', 'Status')}</th>
                  <th>{t('admin.courses.table.cpdPts', 'CPD Pts')}</th>
                  <th>{t('admin.courses.table.lastSync', 'Last Sync')}</th>
                  <th>{t('admin.courses.table.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCourses.map(course => {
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
                        <Link to={`/courses/${course.id}`} className="btn btn-secondary btn-sm">
                          <Edit2 size={12} /> {t('admin.courses.table.edit', 'Edit')}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '56px' }}>
            <BookOpen size={36} style={{ margin: '0 auto 16px', opacity: 0.25, color: '#030359' }} />
            <p style={{ marginBottom: 16, color: '#64748b', fontSize: '0.95rem' }}>{t('admin.courses.noCoursesMatch', 'No courses match your current filters.')}</p>
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>{t('admin.courses.clearFilters', 'Clear filters')}</button>
          </div>
        )}

      </div>
    </div>
  );
}
