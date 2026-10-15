import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MapPin, Clock, Banknote, ArrowRight, X, Search, Loader2,
  Briefcase, SlidersHorizontal, Sparkles
} from 'lucide-react';
import { formatDate, daysUntil, localizeVacancyDisplay } from '../../utils';
import { vacanciesApi } from '../../services/vacanciesApi';
import '../styles/pages-shared.css';

const TYPES = ['full-time', 'contract', 'part-time'];
const SORT_OPTIONS = [
  { value: 'relevance' },
  { value: 'newest' },
  { value: 'deadline' },
  { value: 'salary' },
];

const DEPARTMENT_KEYS = {
  Sales: 'sales',
  Design: 'design',
  Operations: 'operations',
  Engineering: 'engineering',
};

export default function VacanciesPage() {
  const { t, i18n } = useTranslation();
  const translateDepartment = department => t(`vacancies.departments.${DEPARTMENT_KEYS[department] || 'other'}`, {
    department,
    defaultValue: department,
  });
  const translateType = type => {
    const normalizedType = String(type).toLowerCase().replace(/[-_ ]/g, '');
    const typeKey = normalizedType === 'fulltime' ? 'fullTime' : normalizedType === 'parttime' ? 'partTime' : 'contract';
    return t(`vacancies.types.${typeKey}`, { defaultValue: type });
  };
  const [searchParams, setSearchParams] = useSearchParams();
  const [vacanciesList, setVacanciesList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search,        setSearch]        = useState(searchParams.get('search') || '');
  const [selectedDepts, setSelectedDepts] = useState(
    searchParams.get('departments') ? searchParams.get('departments').split(',') : []
  );
  const [selectedTypes, setSelectedTypes] = useState(
    searchParams.get('types') ? searchParams.get('types').split(',') : []
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'relevance');

  useEffect(() => {
    async function load() {
      try {
        const res = await vacanciesApi.getPublishedVacancies();
        const list = res?.data?.data ?? res?.data?.items ?? [];
        if (Array.isArray(list)) {
          const onlyJobs = list.filter(v => (v.type || '').toLowerCase() !== 'internship');
          setVacanciesList(onlyJobs.map(v => localizeVacancyDisplay({
            ...v,
            salary:     v.salary || v.salaryRange || 'Competitive',
            deadline:   v.deadline,
            postedDate: v.createdAt || v.publishedAt,
          }, t)));
        }
      } catch (err) {
        console.error('Failed to load vacancies:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [t, i18n.language]);

  useEffect(() => {
    const p = new URLSearchParams();
    if (search)               p.set('search', search);
    if (selectedDepts.length) p.set('departments', selectedDepts.join(','));
    if (selectedTypes.length) p.set('types', selectedTypes.join(','));
    if (sortBy !== 'relevance') p.set('sort', sortBy);
    setSearchParams(p, { replace: true });
  }, [search, selectedDepts, selectedTypes, sortBy, setSearchParams]);

  const departments = useMemo(
    () => [...new Set(vacanciesList.map(v => v.department).filter(Boolean))],
    [vacanciesList]
  );

  const filtered = useMemo(() => {
    let r = vacanciesList.filter(v => {
      const matchDept   = !selectedDepts.length || selectedDepts.includes(v.department);
      const matchType   = !selectedTypes.length || selectedTypes.some(t => t.toLowerCase() === String(v.type || '').toLowerCase());
      const matchSearch = !search || [v.title, v.department, v.location].some(f => f?.toLowerCase().includes(search.toLowerCase()));
      return matchDept && matchType && matchSearch;
    });
    if (sortBy === 'newest')   r.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    if (sortBy === 'deadline') r.sort((a, b) => daysUntil(a.deadline) - daysUntil(b.deadline));
    if (sortBy === 'salary')   r.sort((a, b) => parseInt(b.salary) - parseInt(a.salary));
    return r;
  }, [vacanciesList, search, selectedDepts, selectedTypes, sortBy]);

  const urgentCount = filtered.filter(v => daysUntil(v.deadline) <= 14).length;
  const activeCount = selectedDepts.length + selectedTypes.length + (search ? 1 : 0);

  const clearAll = () => { setSearch(''); setSelectedDepts([]); setSelectedTypes([]); setSortBy('relevance'); };
  const toggleDept = d => setSelectedDepts(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d]);
  const toggleType = t => setSelectedTypes(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);

  return (
    <div className="pp-page">
      {/* ── Hero ── */}
      <section className="pp-hero">
        <div className="pp-hero__inner">
          <div className="pp-hero__badge"><Sparkles size={13} /> {t('vacancies.hiringBadge', "We're Hiring")}</div>
          <h1 className="pp-hero__title">{t('vacancies.title', 'Open Positions at gCODE Hub')}</h1>
          <p className="pp-hero__subtitle">
            {t('vacancies.subtitle', "Join a team that values craft, ambition, and impact. We're building Ethiopia's leading technology company — come build it with us.")}
          </p>
        </div>
      </section>

      {/* ── Main Content ── */}
      <div className="pp-container">
        {/* Controls */}
        <div className="pp-controls">
          <div className="pp-controls__top">
            <div className="pp-search-wrap">
              <Search size={16} className="pp-search-icon" />
              <input
                className="pp-search-input"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={t('vacancies.searchPlaceholder', "Search by role, department, or location…")}
              />
              {search && (
                <button className="pp-search-clear" onClick={() => setSearch('')}><X size={14} /></button>
              )}
            </div>
            <select className="pp-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{t(`vacancies.sort.${o.value}`)}</option>)}
            </select>
            {activeCount > 0 && (
              <button className="pp-reset-btn" onClick={clearAll}>{t('vacancies.resetFilters', 'Reset filters')}</button>
            )}
          </div>

          {/* Department / Type filters */}
          {(departments.length > 0 || TYPES.length > 0) && (
            <div className="pp-controls__filters">
              {departments.length > 0 && (
                <>
                  <span className="pp-filter-label">{t('vacancies.dept', 'Dept:')}</span>
                  {departments.map(d => (
                    <button
                      key={d}
                      className={`pp-chip ${selectedDepts.includes(d) ? 'active' : ''}`}
                      onClick={() => toggleDept(d)}
                    >{translateDepartment(d)}</button>
                  ))}
                  <span style={{ width: 1, height: 20, background: '#e2e8f0', margin: '0 4px' }} />
                </>
              )}
              <span className="pp-filter-label">{t('vacancies.type', 'Type:')}</span>
              {TYPES.map(t => (
                <button
                  key={t}
                  className={`pp-chip ${selectedTypes.includes(t) ? 'active' : ''}`}
                  onClick={() => toggleType(t)}
                >{translateType(t)}</button>
              ))}
            </div>
          )}

          {/* Active pills */}
          {activeCount > 0 && (
            <div className="pp-active-filters">
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>{t('vacancies.active', 'Active:')}</span>
              {search && (
                <span className="pp-active-pill">
                  "{search}"
                  <button onClick={() => setSearch('')}><X size={10} /></button>
                </span>
              )}
              {selectedDepts.map(d => (
                <span key={d} className="pp-active-pill">
                  {translateDepartment(d)} <button onClick={() => toggleDept(d)}><X size={10} /></button>
                </span>
              ))}
              {selectedTypes.map(t => (
                <span key={t} className="pp-active-pill">
                  {translateType(t)} <button onClick={() => toggleType(t)}><X size={10} /></button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Results meta */}
        <div className="pp-results-meta">
          <span><strong>{filtered.length}</strong> {t('vacancies.found', { count: filtered.length, defaultValue: `position${filtered.length !== 1 ? 's' : ''} found` })}</span>
          {sortBy !== 'relevance' && (
            <span>{t('vacancies.sortedBy', 'Sorted by:')} {t(`vacancies.sort.${sortBy}`)}</span>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="pp-loading">
            <div><Loader2 size={34} className="pp-spinner" /></div>
            <p>{t('vacancies.loading', 'Loading open positions…')}</p>
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="pp-empty">
            <div className="pp-empty__icon"><Briefcase size={26} /></div>
            <h3>{t('vacancies.emptyTitle', 'No positions found')}</h3>
            <p>{t('vacancies.emptyText', 'Try adjusting your search or filter criteria.')}</p>
            <button className="pp-cta-btn" style={{ maxWidth: 180, margin: '0 auto' }} onClick={clearAll}>
              {t('vacancies.clearAll', 'Clear all filters')}
            </button>
          </div>
        )}

        {/* Vacancy List */}
        {!loading && filtered.length > 0 && (
          <div className="pp-grid pp-stagger">
            {filtered.map(v => {
              const days = daysUntil(v.deadline);
              const isPast = v.deadline ? new Date(v.deadline) < new Date() : false;
              const isClosed = v.status === 'closed' || isPast;
              return (
                <Link key={v.id} to={`/vacancies/${v.slug || v.id}`} className="pp-card pp-job-card" style={{ textDecoration: 'none', opacity: isClosed ? 0.8 : 1 }}>
                  <div className="pp-card__body">
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      {v.department && <span className="pp-badge pp-badge--dept">{v.displayDepartment}</span>}
                      {v.type       && <span className="pp-badge pp-badge--type">{v.displayType}</span>}
                      {isClosed ? (
                        <span className="pp-badge" style={{ background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1' }}>
                          {t('vacancies.closed', 'Closed')}
                        </span>
                      ) : days <= 7 ? (
                        <span className="pp-badge pp-badge--urgent">{t('vacancies.urgent', 'Urgent')}</span>
                      ) : null}
                    </div>
                    
                    <h3 className="pp-card__title" style={{ minHeight: '52px' }}>{v.displayTitle}</h3>
                    
                    <div className="pp-card__meta" style={{ marginTop: 'auto', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', paddingTop: '14px', paddingBottom: '14px', marginBottom: '20px', gap: '10px' }}>
                      <div className="pp-meta-item">
                        <MapPin size={16} /> {v.displayLocation || t('vacancies.defaultLocation')}
                      </div>
                      <div className="pp-meta-item">
                        <Banknote size={16} /> {v.displaySalary}
                      </div>
                      <div className={`pp-meta-item ${!isClosed && days <= 7 ? 'urgent' : ''}`}>
                        <Clock size={16} />
                        <span>{formatDate(v.deadline)} &bull; <small style={{ color: isClosed ? '#dc2626' : undefined, fontWeight: isClosed ? 600 : undefined }}>{isClosed ? t('vacancies.closed', 'Closed') : days > 0 ? t('vacancies.daysLeft', { count: days, defaultValue: `${days} days left` }) : t('vacancies.closingToday', 'Closing today')}</small></span>
                      </div>
                    </div>
                    
                    <div className="pp-cta-btn" style={isClosed ? { background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' } : {}}>
                      {isClosed ? t('vacancies.viewDetails', 'View Details') : t('vacancies.viewApply', 'View & Apply')} <ArrowRight size={15} />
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
