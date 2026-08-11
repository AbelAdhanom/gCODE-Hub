import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Banknote, ArrowRight } from 'lucide-react';
import { vacancies } from '../../data/mockData';
import SearchBar from '../../components/common/SearchBar';
import { formatDate, daysUntil } from '../../utils';

const departments = ['All', ...new Set(vacancies.map(v => v.department))];
const types = ['All Types', 'Full-time', 'Contract', 'Part-time'];

export default function VacanciesPage() {
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All');
  const [type, setType] = useState('All Types');

  const filtered = useMemo(() => vacancies.filter(v => {
    const matchDept = dept === 'All' || v.department === dept;
    const matchType = type === 'All Types' || v.type === type;
    const matchSearch = !search || v.title.toLowerCase().includes(search.toLowerCase()) || v.department.toLowerCase().includes(search.toLowerCase());
    return matchDept && matchType && matchSearch;
  }), [search, dept, type]);

  const urgentCount = filtered.filter(v => daysUntil(v.deadline) <= 14).length;

  return (
    <div className="wave-bg" style={{ paddingTop: 68 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal mb-16">We're Hiring</div>
          <h1 className="page-title">Open Positions</h1>
          <p className="page-subtitle">Join a team that values craft, ambition, and impact. We are building Ethiopia's leading technology company — come build it with us.</p>
        </div>

        {urgentCount > 0 && (
          <div className="alert alert-warning mb-24">
            <Clock size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span><strong>{urgentCount}</strong> position{urgentCount !== 1 ? 's' : ''} closing within 14 days — apply soon.</span>
          </div>
        )}

        <div className="layout-with-sidebar">
          <aside className="sidebar">
            <p className="sidebar-title">Filters</p>
            <div className="filter-group">
              <span className="filter-label">Department</span>
              {departments.map(d => (
                <div key={d} className={`filter-option ${dept === d ? 'active' : ''}`} onClick={() => setDept(d)}>
                  {d}
                  <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#64748b' }}>
                    {d === 'All' ? vacancies.length : vacancies.filter(v => v.department === d).length}
                  </span>
                </div>
              ))}
            </div>
            <div className="filter-group">
              <span className="filter-label">Employment Type</span>
              {types.map(t => (
                <div key={t} className={`filter-option ${type === t ? 'active' : ''}`} onClick={() => setType(t)}>{t}</div>
              ))}
            </div>
            {(dept !== 'All' || type !== 'All Types' || search) && (
              <button className="btn btn-ghost btn-sm w-full" style={{ justifyContent: 'center', marginTop: 8 }}
                onClick={() => { setDept('All'); setType('All Types'); setSearch(''); }}>
                Clear all filters
              </button>
            )}
          </aside>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>{filtered.length} position{filtered.length !== 1 ? 's' : ''} found</p>
              <SearchBar value={search} onChange={setSearch} placeholder="Search roles…" style={{ maxWidth: 280 }} />
            </div>

            {filtered.length === 0 ? (
              <div className="card" style={{ padding: '48px', textAlign: 'center', color: '#64748b' }}>
                <p>No positions match your current filters.</p>
                <button className="btn btn-ghost mt-16" onClick={() => { setDept('All'); setType('All Types'); setSearch(''); }}>Reset filters</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="stagger">
                {filtered.map(v => {
                  const days = daysUntil(v.deadline);
                  return (
                    // ✅ Entire card is now a Link — .card:hover scale fires correctly
                    <Link key={v.id} to={`/vacancies/${v.id}`} style={{ textDecoration: 'none' }}>
                      <div className="card" style={{ padding: '24px 28px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                              <span className="badge badge-teal">{v.department}</span>
                              <span className="badge badge-slate">{v.type}</span>
                              {days <= 7 && <span className="badge badge-red">Urgent</span>}
                            </div>
                            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: '#ffffff', marginBottom: 8 }}>
                              {v.title}
                            </h3>
                            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', color: '#94a3b8' }}>
                                <MapPin size={12} /> {v.location}
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', color: '#94a3b8' }}>
                                <Banknote size={12} /> {v.salary}
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', color: days <= 7 ? '#ef4444' : '#64748b' }}>
                                <Clock size={12} /> Closes {formatDate(v.deadline)} · {days > 0 ? `${days} days left` : 'Closing today'}
                              </span>
                            </div>
                          </div>
                          <span className="btn btn-primary btn-sm" style={{ flexShrink: 0, pointerEvents: 'none' }}>
                            View & Apply <ArrowRight size={13} />
                          </span>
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
