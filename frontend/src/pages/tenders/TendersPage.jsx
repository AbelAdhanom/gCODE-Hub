import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, Calendar, Banknote, Search, SlidersHorizontal, 
  X, Grid, List, Clock, RotateCcw, Filter, FileText, Sparkles,
  Cpu, Code, Briefcase, Layers, CheckCircle2
} from 'lucide-react';
import { tendersApi } from '../../services/tendersApi';
import { formatDate, daysUntil } from '../../utils';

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
  { id: 'under_100,000', label: 'Micro Tenders (< 100,000 ETB)' },
  { id: '100,000_350,000', label: 'Mid-Scale (100,000 – 350,000 ETB)' },
  { id: 'over_350,000', label: 'Enterprise / Major (> 350,000 ETB)' },
];

// Helper to extract numbers from budget string e.g. "250,000 – 500,000 Birr" -> { min: 250000, max: 500000 }
function getBudgetBounds(budgetStr) {
  if (!budgetStr) return { min: 0, max: 0 };
  const matches = budgetStr.match(/\d[\d,]*/g);
  if (!matches) return { min: 0, max: 0 };
  const nums = matches.map(n => parseInt(n.replace(/,/g, ''), 10));
  return { min: Math.min(...nums), max: Math.max(...nums) };
}

export default function TendersPage() {
  const [tenders, setTenders] = useState([]);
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
      }
    }

    loadTenders();
  }, []);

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
  }, [search, cat, urgency, budgetTier, sort]);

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
    <div className="wave-bg" style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div className="page-container">
        
        {/* Header Hero Section */}
        <div className="page-header" style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <span className="badge badge-sky" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} /> Open for Bids
            </span>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', background: 'rgba(255,255,255,0.06)', padding: '4px 12px', borderRadius: 100, border: '1px solid rgba(255,255,255,0.08)' }}>
              {tenders.length} Total Procurement Opportunities
            </span>
          </div>
          <h1 className="page-title">Tenders & Procurement Hub</h1>
          <p className="page-subtitle" style={{ maxWidth: 720 }}>
            Browse active enterprise procurement tenders. Filter by category, urgency, or budget tier and submit proposals directly.
          </p>

          {/* Quick Metrics Bar */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16,
            marginTop: 24, padding: '16px 20px', borderRadius: 'var(--radius-lg)',
            background: 'rgba(26, 21, 53, 0.6)', backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(14, 165, 233, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={20} color="#38bdf8" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>{tenders.length}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Active Open Tenders</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Clock size={20} color="#f87171" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>{closingSoonCount}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Closing Soon (≤10d)</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Banknote size={20} color="#34d399" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>ETB 2.5M+</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Combined Budget Pool</div>
              </div>
            </div>
          </div>
        </div>

        {/* Layout Grid: Modern Sidebar + Main Content */}
        <div className="layout-with-sidebar">
          
          {/* Modern Filter Sidebar */}
          <aside className="sidebar brand-filter-sidebar" style={{
            background: 'rgba(26, 21, 53, 0.85)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-lg)',
            padding: 24, alignSelf: 'flex-start'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <SlidersHorizontal size={18} color="#38bdf8" />
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: '#ffffff' }}>
                  Filter Opportunities
                </span>
              </div>
              {activeFilterCount > 0 && (
                <button 
                  onClick={resetAllFilters}
                  style={{
                    background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#fca5a5', padding: '4px 10px', borderRadius: 6, fontSize: '0.75rem',
                    fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer'
                  }}
                >
                  <RotateCcw size={12} /> Reset ({activeFilterCount})
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 12 }}>
                Category
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {categories.map(c => {
                  const count = c === 'All' ? tenders.length : tenders.filter(t => t.category === c).length;
                  const isActive = cat === c;
                  const IconComp = categoryIcons[c] || Layers;
                  return (
                    <button className="brand-filter-option"
                      key={c}
                      onClick={() => setCat(c)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                        background: isActive ? 'linear-gradient(135deg, rgba(14, 165, 233, 0.25), rgba(124, 58, 237, 0.2))' : 'rgba(255, 255, 255, 0.03)',
                        border: isActive ? '1px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(255, 255, 255, 0.05)',
                        color: isActive ? '#ffffff' : '#cbd5e1',
                        fontSize: '0.88rem', fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer', transition: 'all 0.2s ease', textAlign: 'left'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <IconComp size={14} color={isActive ? '#38bdf8' : '#94a3b8'} />
                        <span>{c}</span>
                      </div>
                      <span style={{
                        fontSize: '0.72rem', padding: '2px 8px', borderRadius: 10,
                        background: isActive ? 'rgba(56, 189, 248, 0.3)' : 'rgba(255, 255, 255, 0.08)',
                        color: isActive ? '#38bdf8' : '#64748b', fontWeight: 600
                      }}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Urgency Filter */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 12 }}>
                Deadline Urgency
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {urgencyOptions.map(u => {
                  const isActive = urgency === u.id;
                  return (
                    <button className="brand-filter-option"
                      key={u.id}
                      onClick={() => setUrgency(u.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '9px 12px', borderRadius: 'var(--radius-sm)',
                        background: isActive ? 'rgba(124, 58, 237, 0.2)' : 'transparent',
                        border: isActive ? '1px solid rgba(139, 92, 246, 0.5)' : '1px solid transparent',
                        color: isActive ? '#a78bfa' : '#94a3b8',
                        fontSize: '0.85rem', fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer', transition: 'all 0.18s ease'
                      }}
                    >
                      <div style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: u.id === 'urgent' ? '#ef4444' : u.id === 'closing_soon' ? '#f59e0b' : '#38bdf8'
                      }} />
                      <span>{u.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget Tier Filter */}
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 12 }}>
                Budget Scale
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {budgetOptions.map(b => {
                  const isActive = budgetTier === b.id;
                  return (
                    <button className="brand-filter-option"
                      key={b.id}
                      onClick={() => setBudgetTier(b.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '9px 12px', borderRadius: 'var(--radius-sm)',
                        background: isActive ? 'rgba(16, 185, 129, 0.18)' : 'transparent',
                        border: isActive ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid transparent',
                        color: isActive ? '#6ee7b7' : '#94a3b8',
                        fontSize: '0.85rem', fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer', transition: 'all 0.18s ease'
                      }}
                    >
                      <Banknote size={14} opacity={isActive ? 1 : 0.6} />
                      <span>{b.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Tenders Listing Content */}
          <div>
            
            {/* Top Toolbar: Search + Sort + View Mode */}
            <div className="tender-toolbar" style={{
              display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
              gap: 16, marginBottom: 20, padding: '16px 20px', borderRadius: 'var(--radius-md)',
              background: 'rgba(26, 21, 53, 0.75)', backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              {/* Search Bar with live icon */}
              <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
                <Search size={16} color="#64748b" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  className="tender-search-input"
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by tender title, reference, or keywords…"
                  style={{
                    width: '100%', padding: '10px 36px 10px 38px', borderRadius: 'var(--radius-sm)',
                    background: 'rgba(13, 11, 30, 0.6)', border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#ffffff', fontSize: '0.88rem', outline: 'none', transition: 'border-color 0.2s ease'
                  }}
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Sort Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>Sort by:</span>
                <select
                  className="tender-sort-select"
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                  style={{
                    padding: '9px 14px', borderRadius: 'var(--radius-sm)',
                    background: 'rgba(13, 11, 30, 0.7)', border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#e2e8f0', fontSize: '0.85rem', cursor: 'pointer', outline: 'none'
                  }}
                >
                  {sortOptions.map(s => (
                    <option key={s.id} value={s.id} style={{ background: '#120f2d', color: '#ffffff' }}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* View Switcher Toggle */}
              <div className="tender-view-switcher" style={{ display: 'flex', gap: 4, background: 'rgba(13, 11, 30, 0.6)', padding: 4, borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)' }}>
                <button
                  onClick={() => setViewMode('grid')}
                  title="Card Grid View"
                  className={`tender-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                  style={{
                    padding: '6px 10px', borderRadius: 6, border: 'none',
                    background: viewMode === 'grid' ? 'rgba(14, 165, 233, 0.3)' : 'transparent',
                    color: viewMode === 'grid' ? '#38bdf8' : '#64748b', cursor: 'pointer'
                  }}
                >
                  <Grid size={16} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  title="Compact List View"
                  className={`tender-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                  style={{
                    padding: '6px 10px', borderRadius: 6, border: 'none',
                    background: viewMode === 'list' ? 'rgba(14, 165, 233, 0.3)' : 'transparent',
                    color: viewMode === 'list' ? '#38bdf8' : '#64748b', cursor: 'pointer'
                  }}
                >
                  <List size={16} />
                </button>
              </div>
            </div>

            {/* Active Filter Tags Bar */}
            {activeFilterCount > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600 }}>Active Filters:</span>
                
                {cat !== 'All' && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(14, 165, 233, 0.15)', border: '1px solid rgba(14, 165, 233, 0.3)',
                    color: '#7dd3fc', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    Category: {cat}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setCat('All')} />
                  </span>
                )}

                {urgency !== 'all' && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(124, 58, 237, 0.15)', border: '1px solid rgba(124, 58, 237, 0.3)',
                    color: '#c4b5fd', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    Deadline: {urgencyOptions.find(u => u.id === urgency)?.label}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setUrgency('all')} />
                  </span>
                )}

                {budgetTier !== 'all' && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)',
                    color: '#6ee7b7', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    Budget: {budgetOptions.find(b => b.id === budgetTier)?.label}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setBudgetTier('all')} />
                  </span>
                )}

                {search && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)',
                    color: '#fcd34d', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    Search: "{search}"
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSearch('')} />
                  </span>
                )}

                <button 
                  onClick={resetAllFilters}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.78rem', textDecoration: 'underline', cursor: 'pointer', marginLeft: 4 }}
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Results Count Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                Showing <strong style={{ color: '#ffffff' }}>{filtered.length}</strong> of {tenders.length} opportunities
              </p>
            </div>

            {/* Empty State */}
            {filtered.length === 0 ? (
              <div className="card" style={{ padding: '56px 24px', textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(14, 165, 233, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Filter size={28} color="#38bdf8" />
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--purple-300)', marginBottom: 8 }}>
                  No Tenders Match Your Search
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', maxWidth: 420, margin: '0 auto 20px', lineHeight: 1.6 }}>
                  Try adjusting your category selection, keyword search, or urgency filters to view available procurement listings.
                </p>
                <button className="btn btn-primary btn-sm" onClick={resetAllFilters} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <RotateCcw size={14} /> Clear All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              
              /* GRID VIEW */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} className="stagger">
                {filtered.map(t => {
                  const days = daysUntil(t.deadline);
                  const isClosingSoon = days <= 10;
                  const isUrgent = days <= 5;
                  
                  return (
                    <Link key={t.id} to={`/tenders/${t.id}`} style={{ textDecoration: 'none' }}>
                      <div className="card" style={{
                        padding: '28px', position: 'relative', overflow: 'hidden',
                        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                        borderLeft: isUrgent ? '4px solid #ef4444' : isClosingSoon ? '4px solid #f59e0b' : '1px solid rgba(255,255,255,0.08)'
                      }}>
                        {/* Top Badges Bar */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            <span className="badge badge-sky">{t.category}</span>
                            {isUrgent ? (
                              <span className="badge badge-red" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                <Clock size={11} /> Urgent: {days}d left
                              </span>
                            ) : isClosingSoon ? (
                              <span className="badge badge-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                <Clock size={11} /> Closing soon
                              </span>
                            ) : null}
                          </div>
                          
                          <span style={{ fontSize: '0.78rem', color: '#64748b', fontFamily: 'monospace', fontWeight: 600, background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: 6 }}>
                            {t.refNumber}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--purple-300)', marginBottom: 10, lineHeight: 1.35 }}>
                          {t.title}
                        </h3>

                        {/* Description */}
                        <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 20 }}>
                          {t.description}
                        </p>

                        {/* Card Footer Info */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, paddingTop: 16, borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: '#a78bfa', fontWeight: 600 }}>
                              <Banknote size={15} /> {t.budget}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: isClosingSoon ? '#f87171' : '#94a3b8' }}>
                              <Calendar size={15} /> Closes {formatDate(t.deadline)}
                            </span>
                          </div>

                          <span className="btn btn-primary btn-sm" style={{ pointerEvents: 'none' }}>
                            View Tender <ArrowRight size={13} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (

              /* COMPACT LIST VIEW */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filtered.map(t => {
                  const days = daysUntil(t.deadline);
                  const isClosingSoon = days <= 10;
                  return (
                    <Link key={t.id} to={`/tenders/${t.id}`} style={{ textDecoration: 'none' }}>
                      <div className="card" style={{
                        padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr auto auto auto',
                        alignItems: 'center', gap: 16, transition: 'all 0.2s ease'
                      }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 600, background: 'rgba(14,165,233,0.12)', padding: '2px 8px', borderRadius: 4 }}>
                              {t.category}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' }}>{t.refNumber}</span>
                          </div>
                          <h4 style={{ color: 'var(--purple-300)', fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>
                            {t.title}
                          </h4>
                        </div>

                        <div style={{ fontSize: '0.85rem', color: '#a78bfa', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          <Banknote size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                          {t.budget}
                        </div>

                        <div style={{ fontSize: '0.82rem', color: isClosingSoon ? '#f87171' : '#94a3b8', whiteSpace: 'nowrap' }}>
                          <Calendar size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                          {formatDate(t.deadline)}
                        </div>

                        <span className="btn btn-primary btn-sm" style={{ pointerEvents: 'none', padding: '6px 12px', fontSize: '0.78rem' }}>
                          Details <ArrowRight size={12} />
                        </span>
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
