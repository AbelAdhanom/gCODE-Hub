import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ArrowRight, Calendar, Banknote, Search, SlidersHorizontal, 
  X, Grid, List, Clock, RotateCcw, Filter, FileText, Sparkles,
  Cpu, Code, Briefcase, Layers, Loader2
} from 'lucide-react';
import { tendersApi } from '../../services/tendersApi';
import { formatDate, daysUntil } from '../../utils';
import '../styles/pages-shared.css';

const categoryIcons = {
  All: Layers,
  Technology: Cpu,
  Software: Code,
  Services: Briefcase,
};

const sortOptions = [
  { id: 'deadline_asc', label: 'Earliest Deadline' },
  { id: 'deadline_desc', label: 'Latest Deadline' },
  { id: 'budget_desc', label: 'Highest Budget' },
];

const urgencyOptions = [
  { id: 'all', label: 'All Deadlines' },
  { id: 'closing_soon', label: 'Closing Soon (≤ 14 days)' },
  { id: 'urgent', label: 'Urgent (≤ 7 days)' },
];

const budgetOptions = [
  { id: 'all', label: 'All Budget Scales' },
  { id: 'under_100,000', label: 'Micro Tenders (< 100k ETB)' },
  { id: '100,000_350,000', label: 'Mid-Scale (100k – 350k ETB)' },
  { id: 'over_350,000', label: 'Major / Enterprise (> 350k ETB)' },
];

function getBudgetBounds(budgetStr) {
  if (!budgetStr) return { min: 0, max: 0 };
  const matches = budgetStr.match(/\d[\d,]*/g);
  if (!matches) return { min: 0, max: 0 };
  const nums = matches.map(n => parseInt(n.replace(/,/g, ''), 10));
  return { min: Math.min(...nums), max: Math.max(...nums) };
}

export default function TendersPage() {
  const { t, i18n } = useTranslation();
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [urgency, setUrgency] = useState('all');
  const [budgetTier, setBudgetTier] = useState('all');
  const [sort, setSort] = useState('deadline_asc');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    async function loadTenders() {
      try {
        const response = await tendersApi.getPublishedTenders();
        const list = response?.data?.data ?? response?.data ?? [];
        setTenders(list.map(tender => ({
          id: tender.id,
          title: tender.title,
          category: tender.category || tender.department || 'Technology',
          refNumber: tender.referenceNumber || 'TNR',
          deadline: tender.deadline,
          budget: tender.estimatedBudget ? `ETB ${Number(tender.estimatedBudget).toLocaleString()}` : (tender.budget || 'Negotiable'),
          description: tender.description,
          requirements: tender.requiredDocuments || [],
          documents: tender.legalDocuments || [],
        })));
      } catch (error) {
        console.warn('Falling back to empty tender list:', error);
        setTenders([]);
      } finally {
        setLoading(false);
      }
    }

    loadTenders();
  }, [i18n.language]);

  const categories = ['All', ...new Set(tenders.map(t => t.category))];

  const filtered = useMemo(() => {
    let list = tenders.filter(t => {
      const matchCat = cat === 'All' || t.category === cat;
      const matchSearch = !search || 
        t.title.toLowerCase().includes(search.toLowerCase()) || 
        t.refNumber.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase());
      
      const days = daysUntil(t.deadline);
      const matchUrgency = 
        urgency === 'all' ? true :
        urgency === 'closing_soon' ? days <= 14 :
        urgency === 'urgent' ? days <= 7 : true;

      const { min: bMin, max: bMax } = getBudgetBounds(t.budget);
      const matchBudget = 
        budgetTier === 'all' ? true :
        budgetTier === 'under_100,000' ? bMin < 100000 :
        budgetTier === '100,000_350,000' ? (bMax >= 100000 && bMin <= 350000) :
        budgetTier === 'over_350,000' ? bMax > 350000 : true;

      return matchCat && matchSearch && matchUrgency && matchBudget;
    });

    if (sort === 'deadline_asc') {
      list = [...list].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    } else if (sort === 'deadline_desc') {
      list = [...list].sort((a, b) => new Date(b.deadline) - new Date(a.deadline));
    } else if (sort === 'budget_desc') {
      list = [...list].sort((a, b) => {
        const { max: maxA } = getBudgetBounds(a.budget);
        const { max: maxB } = getBudgetBounds(b.budget);
        return maxB - maxA;
      });
    }

    return list;
  }, [tenders, search, cat, urgency, budgetTier, sort]);

  const activeFilterCount = (cat !== 'All' ? 1 : 0) + 
    (urgency !== 'all' ? 1 : 0) + 
    (budgetTier !== 'all' ? 1 : 0) + 
    (search ? 1 : 0);

  const resetAllFilters = () => {
    setSearch('');
    setCat('All');
    setUrgency('all');
    setBudgetTier('all');
    setSort('deadline_asc');
  };

  const closingSoonCount = tenders.filter(t => daysUntil(t.deadline) <= 10).length;

  return (
    <div className="pp-page">
      {/* ── Hero Section ── */}
      <section className="pp-hero">
        <div className="pp-hero__inner">
          <div className="pp-hero__badge">
            <Sparkles size={13} /> {t('tenders.badge', 'Open for Bids')}
          </div>
          <h1 className="pp-hero__title">{t('tenders.title', 'Tenders & Procurement Hub')}</h1>
          <p className="pp-hero__subtitle">
            {t('tenders.subtitle', 'Browse active enterprise procurement tenders. Filter by category, urgency, or budget tier and submit proposals directly.')}
          </p>
        </div>
      </section>

      <div className="pp-container">
        {/* ── Metrics Bar ── */}
        <div className="pp-metrics-bar">
          <div className="pp-metric-card">
            <div className="pp-metric-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <FileText size={22} />
            </div>
            <div>
              <div className="pp-metric-val">{tenders.length}</div>
              <div className="pp-metric-lbl">{t('tenders.metrics.active', 'Active Procurement Notices')}</div>
            </div>
          </div>

          <div className="pp-metric-card">
            <div className="pp-metric-icon" style={{ background: '#fff7ed', color: '#ea580c' }}>
              <Clock size={22} />
            </div>
            <div>
              <div className="pp-metric-val">{closingSoonCount}</div>
              <div className="pp-metric-lbl">{t('tenders.metrics.closingSoon', 'Closing Soon (≤ 10 days)')}</div>
            </div>
          </div>

          <div className="pp-metric-card">
            <div className="pp-metric-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
              <Banknote size={22} />
            </div>
            <div>
              <div className="pp-metric-val">ETB 2.5M+</div>
              <div className="pp-metric-lbl">{t('tenders.metrics.budgetPool', 'Combined Budget Pool')}</div>
            </div>
          </div>
        </div>

        {/* ── Main Layout: Sidebar + List ── */}
        <div className="pp-layout-with-sidebar">
          {/* ── Sidebar Filters ── */}
          <aside className="pp-sidebar">
            <div className="pp-sidebar__header">
              <div className="pp-sidebar__title">
                <SlidersHorizontal size={17} color="#f27c22" />
                <span>{t('tenders.filters', 'Filters')}</span>
              </div>
              {activeFilterCount > 0 && (
                <button className="pp-sidebar__reset" onClick={resetAllFilters}>
                  <RotateCcw size={11} /> {t('tenders.reset', 'Reset')} ({activeFilterCount})
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="pp-sidebar__section">
              <label className="pp-sidebar__label">{t('tenders.category', 'Category')}</label>
              <div className="pp-sidebar__list">
                {categories.map(c => {
                  const count = c === 'All' ? tenders.length : tenders.filter(t => t.category === c).length;
                  const isActive = cat === c;
                  const IconComp = categoryIcons[c] || Layers;
                  return (
                    <button
                      key={c}
                      className={`pp-sidebar__btn ${isActive ? 'active' : ''}`}
                      onClick={() => setCat(c)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <IconComp size={15} color={isActive ? '#c2410c' : '#94a3b8'} />
                        <span>{t(`tenders.cats.${c}`, c)}</span>
                      </div>
                      <span className="pp-sidebar__count">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Urgency */}
            <div className="pp-sidebar__section">
              <label className="pp-sidebar__label">{t('tenders.urgency', 'Deadline Urgency')}</label>
              <div className="pp-sidebar__list">
                {urgencyOptions.map(u => {
                  const isActive = urgency === u.id;
                  const dotColor = u.id === 'urgent' ? '#dc2626' : u.id === 'closing_soon' ? '#ea580c' : '#0284c7';
                  return (
                    <button
                      key={u.id}
                      className={`pp-sidebar__btn ${isActive ? 'active' : ''}`}
                      onClick={() => setUrgency(u.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: dotColor }} />
                        <span>{t(`tenders.urgencyOptions.${u.id}`, u.label)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget */}
            <div className="pp-sidebar__section">
              <label className="pp-sidebar__label">{t('tenders.budget', 'Budget Scale')}</label>
              <div className="pp-sidebar__list">
                {budgetOptions.map(b => {
                  const isActive = budgetTier === b.id;
                  return (
                    <button
                      key={b.id}
                      className={`pp-sidebar__btn ${isActive ? 'active' : ''}`}
                      onClick={() => setBudgetTier(b.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Banknote size={14} color={isActive ? '#c2410c' : '#94a3b8'} />
                        <span>{t(`tenders.budgetOptions.${b.id.replace(/,/g, '_')}`, b.label)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* ── Main Tenders Content ── */}
          <div>
            {/* Top Toolbar */}
            <div className="pp-controls" style={{ margin: '0 0 20px', padding: '14px 18px' }}>
              <div className="pp-controls__top">
                {/* Search */}
                <div className="pp-search-wrap">
                  <Search size={16} className="pp-search-icon" />
                  <input
                    className="pp-search-input"
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={t('tenders.searchPlaceholder', 'Search by tender title, reference, or keywords…')}
                  />
                  {search && (
                    <button className="pp-search-clear" onClick={() => setSearch('')}>
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Sort */}
                <select className="pp-select" value={sort} onChange={e => setSort(e.target.value)}>
                  {sortOptions.map(s => (
                    <option key={s.id} value={s.id}>{t(`tenders.sortOptions.${s.id}`, s.label)}</option>
                  ))}
                </select>

                {/* View switcher */}
                <div className="pp-view-toggle">
                  <button
                    className={`pp-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    title="Grid View"
                  >
                    <Grid size={16} />
                  </button>
                  <button
                    className={`pp-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => setViewMode('list')}
                    title="List View"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>

              {/* Active Filter Pills */}
              {activeFilterCount > 0 && (
                <div className="pp-active-filters" style={{ marginTop: 14 }}>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>{t('tenders.active', 'Active:')}</span>
                  {cat !== 'All' && (
                    <span className="pp-active-pill">
                      {t('tenders.category', 'Category')}: {t(`tenders.cats.${cat}`, cat)}
                      <button onClick={() => setCat('All')}><X size={10} /></button>
                    </span>
                  )}
                  {urgency !== 'all' && (
                    <span className="pp-active-pill">
                      {t('tenders.urgency', 'Deadline Urgency')}: {t(`tenders.urgencyOptions.${urgency}`, urgencyOptions.find(u => u.id === urgency)?.label)}
                      <button onClick={() => setUrgency('all')}><X size={10} /></button>
                    </span>
                  )}
                  {budgetTier !== 'all' && (
                    <span className="pp-active-pill">
                      {t('tenders.budget', 'Budget Scale')}: {t(`tenders.budgetOptions.${budgetTier.replace(/,/g, '_')}`, budgetOptions.find(b => b.id === budgetTier)?.label)}
                      <button onClick={() => setBudgetTier('all')}><X size={10} /></button>
                    </span>
                  )}
                  {search && (
                    <span className="pp-active-pill">
                      "{search}"
                      <button onClick={() => setSearch('')}><X size={10} /></button>
                    </span>
                  )}
                  <button
                    onClick={resetAllFilters}
                    style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.78rem', textDecoration: 'underline', cursor: 'pointer', marginLeft: 4 }}
                  >
                    {t('tenders.clearAll', 'Clear all')}
                  </button>
                </div>
              )}
            </div>

            {/* Results Count Bar */}
            <div className="pp-results-meta">
              <span>{t('tenders.showing', { count: filtered.length, total: tenders.length, defaultValue: `Showing ${filtered.length} of ${tenders.length} opportunities` })}</span>
            </div>

            {/* Loading */}
            {loading && (
              <div className="pp-loading">
                <Loader2 size={34} className="pp-spinner" />
                <p>{t('tenders.loading', 'Loading procurement opportunities…')}</p>
              </div>
            )}

            {/* Empty state */}
            {!loading && filtered.length === 0 && (
              <div className="pp-empty">
                <div className="pp-empty__icon"><Filter size={26} /></div>
                <h3>{t('tenders.emptyTitle', 'No Tenders Match Your Search')}</h3>
                <p>{t('tenders.emptyText', 'Try adjusting your category selection, keyword search, or urgency filters.')}</p>
                <button className="pp-cta-btn" style={{ maxWidth: 180, margin: '0 auto' }} onClick={resetAllFilters}>
                  {t('tenders.clearFiltersBtn', 'Clear All Filters')}
                </button>
              </div>
            )}

            {/* Tenders Grid View */}
            {!loading && filtered.length > 0 && viewMode === 'grid' && (
              <div className="pp-grid pp-stagger" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
                {filtered.map(tender => {
                  const days = daysUntil(tender.deadline);
                  const isPast = tender.deadline ? new Date(tender.deadline) < new Date() : false;
                  const isClosed = tender.status === 'closed' || tender.status === 'awarded' || isPast;
                  const isClosingSoon = !isClosed && days <= 10;
                  const isUrgent = !isClosed && days <= 5;

                  return (
                    <Link key={tender.id} to={`/tenders/${tender.id}`} style={{ textDecoration: 'none', opacity: isClosed ? 0.82 : 1 }}>
                      <div className="pp-card" style={{
                        height: '100%',
                        borderLeft: isClosed ? '4px solid #94a3b8' : isUrgent ? '4px solid #dc2626' : isClosingSoon ? '4px solid #ea580c' : undefined
                      }}>
                        <div className="pp-card__body">
                          {/* Top Badges */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 6 }}>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <span className="pp-badge pp-badge--dept">{t(`tenders.cats.${tender.category}`, tender.category)}</span>
                              {isClosed ? (
                                <span className="pp-badge" style={{ background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1' }}>
                                  {t('tenders.closed', 'Closed')}
                                </span>
                              ) : isUrgent ? (
                                <span className="pp-badge pp-badge--urgent">{t('tenders.urgentLeft', { days, defaultValue: `Urgent: ${days}d left` })}</span>
                              ) : isClosingSoon ? (
                                <span className="pp-badge pp-badge--type">{t('tenders.closingSoon', 'Closing soon')}</span>
                              ) : null}
                            </div>
                            <span style={{ fontSize: '0.74rem', color: '#64748b', fontFamily: 'monospace', fontWeight: 600, background: '#f1f5f9', padding: '3px 8px', borderRadius: 6 }}>
                              {tender.refNumber}
                            </span>
                          </div>

                          {/* Title */}
                          <h3 className="pp-card__title" style={{ fontSize: '1.05rem', minHeight: '2.6em' }}>
                            {tender.title}
                          </h3>

                          {/* Description */}
                          <p className="pp-card__desc" style={{ minHeight: '3em' }}>
                            {tender.description}
                          </p>

                          {/* Meta items */}
                          <div className="pp-card__meta">
                            <div className="pp-meta-item">
                              <Banknote size={15} />
                              <strong style={{ color: '#c2410c' }}>{tender.budget}</strong>
                            </div>
                            <div className={`pp-meta-item ${isClosingSoon ? 'urgent' : ''}`}>
                              <Calendar size={15} />
                              <span>{t('tenders.closes', 'Closes')} {formatDate(tender.deadline)} {isClosed ? <small style={{ color: '#dc2626', fontWeight: 600 }}>({t('tenders.closed', 'Closed')})</small> : days > 0 ? t('tenders.daysLeft', { days, defaultValue: `(${days}d left)` }) : t('tenders.today', '(Today)')}</span>
                            </div>
                          </div>

                          {/* CTA */}
                          <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                            <span className="pp-cta-btn" style={{ fontSize: '0.86rem', padding: '10px 16px', ...(isClosed ? { background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' } : {}) }}>
                              {isClosed ? t('tenders.viewDetails', 'View Details') : t('tenders.viewTender', 'View Tender')} <ArrowRight size={14} />
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Tenders Compact List View */}
            {!loading && filtered.length > 0 && viewMode === 'list' && (
              <div className="pp-vacancy-list pp-stagger">
                {filtered.map(tender => {
                  const days = daysUntil(tender.deadline);
                  const isPast = tender.deadline ? new Date(tender.deadline) < new Date() : false;
                  const isClosed = tender.status === 'closed' || tender.status === 'awarded' || isPast;
                  const isClosingSoon = !isClosed && days <= 10;
                  const isUrgent = !isClosed && days <= 5;

                  return (
                    <Link key={tender.id} to={`/tenders/${tender.id}`} className="pp-vacancy-row" style={{
                      borderLeft: isClosed ? '4px solid #94a3b8' : isUrgent ? '4px solid #dc2626' : isClosingSoon ? '4px solid #ea580c' : undefined,
                      opacity: isClosed ? 0.82 : 1
                    }}>
                      <div className="pp-vacancy-row__main">
                        <div className="pp-vacancy-row__badges">
                          <span className="pp-badge pp-badge--dept">{t(`tenders.cats.${tender.category}`, tender.category)}</span>
                          <span style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'monospace', padding: '2px 6px', background: '#f1f5f9', borderRadius: 4 }}>
                            {tender.refNumber}
                          </span>
                          {isClosed ? (
                            <span className="pp-badge" style={{ background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1' }}>
                              {t('tenders.closed', 'Closed')}
                            </span>
                          ) : isUrgent ? (
                            <span className="pp-badge pp-badge--urgent">{t('tenders.urgent', 'Urgent')}</span>
                          ) : null}
                        </div>
                        <h3>{tender.title}</h3>
                      </div>

                      <div className="pp-vacancy-row__col">
                        <Banknote size={15} />
                        <strong style={{ color: '#c2410c' }}>{tender.budget}</strong>
                      </div>

                      <div className={`pp-vacancy-row__col ${isClosingSoon ? 'urgent' : ''}`}>
                        <Calendar size={15} />
                        <span>{formatDate(tender.deadline)} {isClosed && <small style={{ color: '#dc2626', fontWeight: 600 }}>({t('tenders.closed', 'Closed')})</small>}</span>
                      </div>

                      <span className="pp-cta-btn" style={{ width: 'auto', padding: '9px 16px', fontSize: '0.84rem', whiteSpace: 'nowrap', ...(isClosed ? { background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' } : {}) }}>
                        {isClosed ? t('tenders.viewDetails', 'View Details') : t('tenders.viewTender', 'View Tender')} <ArrowRight size={13} />
                      </span>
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
