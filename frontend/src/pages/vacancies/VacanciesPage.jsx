import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Clock, Banknote, ArrowRight, Filter, X, Search } from 'lucide-react';
import { vacancies } from '../../data/mockData';
import { formatDate, daysUntil } from '../../utils';

const departments = [...new Set(vacancies.map(v => v.department))];
const types = ['Full-time', 'Contract', 'Part-time'];
const sortOptions = [
  { value: 'relevance', label: 'Most Relevant' },
  { value: 'newest', label: 'Newest First' },
  { value: 'deadline', label: 'Deadline Soon' },
  { value: 'salary', label: 'Highest Salary' },
];

export default function VacanciesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State from URL params
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedDepts, setSelectedDepts] = useState(
    searchParams.get('departments') ? searchParams.get('departments').split(',') : []
  );
  const [selectedTypes, setSelectedTypes] = useState(
    searchParams.get('types') ? searchParams.get('types').split(',') : []
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'relevance');

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (selectedDepts.length) params.set('departments', selectedDepts.join(','));
    if (selectedTypes.length) params.set('types', selectedTypes.join(','));
    if (sortBy !== 'relevance') params.set('sort', sortBy);
    setSearchParams(params, { replace: true });
  }, [search, selectedDepts, selectedTypes, sortBy, setSearchParams]);

  const filtered = useMemo(() => {
    let result = vacancies.filter(v => {
      const matchDept = selectedDepts.length === 0 || selectedDepts.includes(v.department);
      const matchType = selectedTypes.length === 0 || selectedTypes.includes(v.type);
      const matchSearch = !search || 
        v.title.toLowerCase().includes(search.toLowerCase()) || 
        v.department.toLowerCase().includes(search.toLowerCase()) ||
        v.location.toLowerCase().includes(search.toLowerCase());
      return matchDept && matchType && matchSearch;
    });

    // Sort results
    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
        break;
      case 'deadline':
        result.sort((a, b) => daysUntil(a.deadline) - daysUntil(b.deadline));
        break;
      case 'salary':
        result.sort((a, b) => {
          const getSalary = (salary) => parseInt(salary.replace(/[^\d]/g, ''));
          return getSalary(b.salary) - getSalary(a.salary);
        });
        break;
      default: // relevance
        if (search) {
          result.sort((a, b) => {
            const aScore = a.title.toLowerCase().includes(search.toLowerCase()) ? 2 : 1;
            const bScore = b.title.toLowerCase().includes(search.toLowerCase()) ? 2 : 1;
            return bScore - aScore;
          });
        }
    }

    return result;
  }, [search, selectedDepts, selectedTypes, sortBy]);

  const urgentCount = filtered.filter(v => daysUntil(v.deadline) <= 14).length;
  const activeFiltersCount = selectedDepts.length + selectedTypes.length + (search ? 1 : 0);

  const clearAllFilters = () => {
    setSearch('');
    setSelectedDepts([]);
    setSelectedTypes([]);
    setSortBy('relevance');
  };

  const toggleDepartment = (dept) => {
    setSelectedDepts(prev => 
      prev.includes(dept) ? prev.filter(d => d !== dept) : [...prev, dept]
    );
  };

  const toggleType = (type) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const removeFilter = (type, value) => {
    if (type === 'department') {
      setSelectedDepts(prev => prev.filter(d => d !== value));
    } else if (type === 'type') {
      setSelectedTypes(prev => prev.filter(t => t !== value));
    } else if (type === 'search') {
      setSearch('');
    }
  };

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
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

        {/* Professional Filter Bar */}
        <div className="card" style={{ position: 'relative', zIndex: 10, padding: '20px 24px', marginBottom: 24, overflow: 'visible' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 0 }}>
              <Search size={16} style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
                pointerEvents: 'none'
              }} />
              <input
                className="input"
                style={{ paddingLeft: '40px', margin: 0 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by role, department, or location..."
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, flex: '1 1 200px', minWidth: 0 }}>
              <select
                className="select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ minWidth: '140px', flex: '1 1 140px' }}
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <button className="btn btn-ghost" onClick={clearAllFilters} style={{ minWidth: '120px' }}>
                Reset filters
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginTop: 18 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: 600 }}>Department</span>
                <span style={{ color: '#64748b', fontSize: '0.8rem' }}>{selectedDepts.length} selected</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {departments.map(dept => (
                  <button
                    key={dept}
                    type="button"
                    className={`btn btn-sm ${selectedDepts.includes(dept) ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleDepartment(dept)}
                    style={{ borderRadius: '999px', padding: '8px 14px', whiteSpace: 'nowrap' }}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: 600 }}>Employment type</span>
                <span style={{ color: '#64748b', fontSize: '0.8rem' }}>{selectedTypes.length} selected</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {types.map(type => (
                  <button
                    key={type}
                    type="button"
                    className={`btn btn-sm ${selectedTypes.includes(type) ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleType(type)}
                    style={{ borderRadius: '999px', padding: '8px 14px', whiteSpace: 'nowrap' }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeFiltersCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Active filters:</span>
              {search && (
                <span style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 8px',
                  background: 'rgba(124,58,237,0.15)',
                  color: 'var(--purple-300)',
                  borderRadius: '16px',
                  fontSize: '0.75rem',
                  fontWeight: 500
                }}>
                  Search: "{search}"
                  <button
                    onClick={() => removeFilter('search')}
                    style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, marginLeft: 2 }}
                  >
                    <X size={12} />
                  </button>
                </span>
              )}
              {selectedDepts.map(dept => (
                <span key={dept} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 8px',
                  background: 'rgba(124,58,237,0.15)',
                  color: 'var(--purple-300)',
                  borderRadius: '16px',
                  fontSize: '0.75rem',
                  fontWeight: 500
                }}>
                  {dept}
                  <button
                    onClick={() => removeFilter('department', dept)}
                    style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, marginLeft: 2 }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {selectedTypes.map(type => (
                <span key={type} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 8px',
                  background: 'rgba(14,165,233,0.15)',
                  color: '#7dd3fc',
                  borderRadius: '16px',
                  fontSize: '0.75rem',
                  fontWeight: 500
                }}>
                  {type}
                  <button
                    onClick={() => removeFilter('type', type)}
                    style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, marginLeft: 2 }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              <button
                className="btn btn-ghost btn-sm"
                onClick={clearAllFilters}
                style={{ padding: '4px 12px', fontSize: '0.75rem', marginLeft: 8 }}
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 8 }}>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
            {filtered.length} position{filtered.length !== 1 ? 's' : ''} found
            {sortBy !== 'relevance' && (
              <span> • sorted by {sortOptions.find(s => s.value === sortBy)?.label.toLowerCase()}</span>
            )}
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ padding: '48px', textAlign: 'center', color: '#64748b' }}>
            <Filter size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
            <h3 style={{ color: '#ffffff', marginBottom: 8 }}>No positions found</h3>
            <p style={{ marginBottom: 24 }}>Try adjusting your filters or search terms.</p>
            <button className="btn btn-primary" onClick={clearAllFilters}>Clear all filters</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="stagger">
            {filtered.map(v => {
              const days = daysUntil(v.deadline);
              return (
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
  );
}
