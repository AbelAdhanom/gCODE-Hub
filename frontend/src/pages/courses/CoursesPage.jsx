import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Clock, Users, ArrowRight, GraduationCap, Search, SlidersHorizontal, 
  X, Grid, List, RotateCcw, Filter, Sparkles, Layers, Code, 
  BarChart3, ShieldCheck, Award, BookOpen, CheckCircle2, Banknote
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const levels = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];

const sortOptions = [
  { id: 'start_asc', label: 'Next Start Date' },
  { id: 'price_asc', label: 'Price (Low to High)' },
  { id: 'price_desc', label: 'Price (High to Low)' },
  { id: 'title_asc', label: 'Title (A–Z)' },
];

const priceOptions = [
  { id: 'all', label: 'All Price Tiers' },
  { id: 'under_25,000', label: 'Under 25,000 ETB' },
  { id: '25,000_35,000', label: '25,000 – 35,000 ETB' },
  { id: 'over_35,000', label: 'Premium (> 35,000 ETB)' },
];

const categoryIcons = {
  All: Layers,
  'Data & Analytics': BarChart3,
  'Software Development': Code,
  'Cybersecurity': ShieldCheck,
  'Leadership & Project Mgt': Award,
  'Business & Tech': BookOpen,
};

function parsePrice(priceStr) {
  if (!priceStr) return 0;
  const num = parseInt(priceStr.replace(/[^0-9]/g, ''), 10);
  return isNaN(num) ? 0 : num;
}

export default function CoursesPage() {
  const { t } = useTranslation();
  const { courses } = useApp();
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('All Levels');
  const [cat, setCat] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [priceTier, setPriceTier] = useState('all');
  const [sort, setSort] = useState('start_asc');
  const [viewMode, setViewMode] = useState('grid');

  const categories = useMemo(() => ['All', ...new Set(courses.map(c => c.category))], [courses]);
  const categoryKeys = {
    All: 'all',
    'Data & Analytics': 'dataAnalytics',
    'Software Development': 'softwareDevelopment',
    Cybersecurity: 'cybersecurity',
    'Leadership & Project Mgt': 'leadership',
    'Business & Tech': 'businessTech',
  };
  const translateCategory = category => t(`courses.categories.${categoryKeys[category] || 'other'}`, {
    category,
    defaultValue: category,
  });
  const translateLevel = value => t(`courses.levels.${{
    'All Levels': 'all', Beginner: 'beginner', Intermediate: 'intermediate', Advanced: 'advanced',
  }[value] || 'other'}`, { defaultValue: value });

  const filtered = useMemo(() => {
    let list = courses.filter(c => {
      const matchLevel = level === 'All Levels' || c.level === level;
      const matchCat = cat === 'All' || c.category === cat;
      const matchAvail =
        availability === 'All' ||
        (availability === 'Available' && c.status !== 'full') ||
        (availability === 'Full' && c.status === 'full');

      const numericPrice = parsePrice(c.price);
      const matchPrice = 
        priceTier === 'all' ? true :
        priceTier === 'under_25,000' ? numericPrice < 25000 :
        priceTier === '25,000_35,000' ? (numericPrice >= 25000 && numericPrice <= 35000) :
        priceTier === 'over_35,000' ? numericPrice > 35000 : true;

      const matchSearch = !search ||
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.trainer.toLowerCase().includes(search.toLowerCase()) ||
        c.category.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());

      return matchLevel && matchCat && matchAvail && matchPrice && matchSearch;
    });

    if (sort === 'start_asc') {
      list = [...list].sort((a, b) => new Date(a.nextStart || '2099-01-01') - new Date(b.nextStart || '2099-01-01'));
    } else if (sort === 'price_asc') {
      list = [...list].sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (sort === 'price_desc') {
      list = [...list].sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    } else if (sort === 'title_asc') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }

    return list;
  }, [courses, search, level, cat, availability, priceTier, sort]);

  const activeFilterCount = (cat !== 'All' ? 1 : 0) +
    (level !== 'All Levels' ? 1 : 0) +
    (availability !== 'All' ? 1 : 0) +
    (priceTier !== 'all' ? 1 : 0) +
    (search ? 1 : 0);

  const clearAll = () => {
    setCat('All');
    setLevel('All Levels');
    setAvailability('All');
    setPriceTier('all');
    setSearch('');
    setSort('start_asc');
  };

  const availableCount = courses.filter(c => c.status !== 'full').length;
  const levelColor = { Beginner: 'badge-teal', Intermediate: 'badge-sky', Advanced: 'badge-amber' };
  const statusColor = { active: 'badge-green', full: 'badge-red' };

  return (
    <div className="wave-bg" style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div className="page-container">
        
        {/* Header Hero Section */}
        <div className="page-header" style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <span className="badge badge-teal" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} /> {t('courses.instructorLed')}
            </span>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', background: 'rgba(255,255,255,0.06)', padding: '4px 12px', borderRadius: 100, border: '1px solid rgba(255,255,255,0.08)' }}>
              {t('courses.accreditedCount', { count: courses.length })}
            </span>
          </div>
          <h1 className="page-title">{t('courses.title')}</h1>
          <p className="page-subtitle" style={{ maxWidth: 720 }}>
            {t('courses.subtitle')}
          </p>

          {/* Quick Metrics Bar */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16,
            marginTop: 24, padding: '16px 20px', borderRadius: 'var(--radius-lg)',
            background: 'rgba(26, 21, 53, 0.6)', backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(124, 58, 237, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <GraduationCap size={20} color="#a78bfa" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>{courses.length}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{t('courses.totalActive')}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle2 size={20} color="#34d399" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>{availableCount}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{t('courses.openForEnrollment')}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(14, 165, 233, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BookOpen size={20} color="#38bdf8" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>{categories.length - 1}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{t('courses.specializedTracks')}</div>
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
                <SlidersHorizontal size={18} color="#a78bfa" />
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: '#ffffff' }}>
                  {t('courses.filterCourses')}
                </span>
              </div>
              {activeFilterCount > 0 && (
                <button 
                  onClick={clearAll}
                  style={{
                    background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#fca5a5', padding: '4px 10px', borderRadius: 6, fontSize: '0.75rem',
                    fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer'
                  }}
                >
                  <RotateCcw size={12} /> {t('courses.resetCount', { count: activeFilterCount })}
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 12 }}>
                {t('courses.category')}
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {categories.map(c => {
                  const count = c === 'All' ? courses.length : courses.filter(x => x.category === c).length;
                  const isActive = cat === c;
                  const IconComp = categoryIcons[c] || Layers;
                  return (
                    <button className="brand-filter-option"
                      key={c}
                      onClick={() => setCat(c)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                        background: isActive ? 'linear-gradient(135deg, rgba(124, 58, 237, 0.25), rgba(14, 165, 233, 0.2))' : 'rgba(255, 255, 255, 0.03)',
                        border: isActive ? '1px solid rgba(139, 92, 246, 0.5)' : '1px solid rgba(255, 255, 255, 0.05)',
                        color: isActive ? '#ffffff' : '#cbd5e1',
                        fontSize: '0.88rem', fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer', transition: 'all 0.2s ease', textAlign: 'left'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <IconComp size={14} color={isActive ? '#a78bfa' : '#94a3b8'} />
                        <span>{translateCategory(c)}</span>
                      </div>
                      <span style={{
                        fontSize: '0.72rem', padding: '2px 8px', borderRadius: 10,
                        background: isActive ? 'rgba(139, 92, 246, 0.3)' : 'rgba(255, 255, 255, 0.08)',
                        color: isActive ? '#c4b5fd' : '#64748b', fontWeight: 600
                      }}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Level / Difficulty Filter */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 12 }}>
                {t('courses.difficulty')}
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {levels.map(l => {
                  const isActive = level === l;
                  return (
                    <button className="brand-filter-option"
                      key={l}
                      onClick={() => setLevel(l)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '9px 12px', borderRadius: 'var(--radius-sm)',
                        background: isActive ? 'rgba(14, 165, 233, 0.18)' : 'transparent',
                        border: isActive ? '1px solid rgba(14, 165, 233, 0.4)' : '1px solid transparent',
                        color: isActive ? '#7dd3fc' : '#94a3b8',
                        fontSize: '0.85rem', fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer', transition: 'all 0.18s ease'
                      }}
                    >
                      <div style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: l === 'Beginner' ? '#10b981' : l === 'Intermediate' ? '#0ea5e9' : l === 'Advanced' ? '#f59e0b' : '#a78bfa'
                      }} />
                      <span>{translateLevel(l)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Availability Filter */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 12 }}>
                {t('courses.seatAvailability')}
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {['All', 'Available', 'Full'].map(s => {
                  const isActive = availability === s;
                  const count = s === 'All' ? courses.length : s === 'Available' ? courses.filter(c => c.status !== 'full').length : courses.filter(c => c.status === 'full').length;
                  return (
                    <button className="brand-filter-option"
                      key={s}
                      onClick={() => setAvailability(s)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '9px 12px', borderRadius: 'var(--radius-sm)',
                        background: isActive ? 'rgba(16, 185, 129, 0.18)' : 'transparent',
                        border: isActive ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid transparent',
                        color: isActive ? '#6ee7b7' : '#94a3b8',
                        fontSize: '0.85rem', fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer', transition: 'all 0.18s ease'
                      }}
                    >
                      <span>{t(`courses.availability.${s === 'All' ? 'all' : s === 'Available' ? 'available' : 'full'}`)}</span>
                      <span style={{ fontSize: '0.72rem', opacity: 0.7 }}>({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Tier Filter */}
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8', marginBottom: 12 }}>
                {t('courses.tuitionTier')}
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {priceOptions.map(p => {
                  const isActive = priceTier === p.id;
                  return (
                    <button className="brand-filter-option"
                      key={p.id}
                      onClick={() => setPriceTier(p.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '9px 12px', borderRadius: 'var(--radius-sm)',
                        background: isActive ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                        border: isActive ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid transparent',
                        color: isActive ? '#fcd34d' : '#94a3b8',
                        fontSize: '0.85rem', fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer', transition: 'all 0.18s ease'
                      }}
                    >
                      <Banknote size={14} opacity={isActive ? 1 : 0.6} />
                      <span>{t(`courses.prices.${p.id === 'all' ? 'all' : p.id === 'under_25,000' ? 'under' : p.id === '25,000_35,000' ? 'mid' : 'premium'}`)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Content Listing */}
          <div>
            
            {/* Search & Sort Toolbar */}
            <div className="course-toolbar" style={{
              display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
              gap: 16, marginBottom: 20, padding: '16px 20px', borderRadius: 'var(--radius-md)',
              background: 'rgba(26, 21, 53, 0.75)', backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              {/* Search Bar */}
              <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
                <Search size={16} color="#64748b" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  className="course-search-input"
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={t('courses.searchPlaceholder')}
                  style={{
                    width: '100%', padding: '10px 36px 10px 38px', borderRadius: 'var(--radius-sm)',
                    background: 'rgba(13, 11, 30, 0.6)', border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#ffffff', fontSize: '0.88rem', outline: 'none'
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
                <span style={{ fontSize: '0.8rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>{t('courses.sortBy')}</span>
                <select
                  className="course-sort-select"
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
                      {t(`courses.sort.${s.id}`)}
                    </option>
                  ))}
                </select>
              </div>

              {/* View Mode Toggle */}
              <div className="course-view-switcher" style={{ display: 'flex', gap: 4, background: 'rgba(13, 11, 30, 0.6)', padding: 4, borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)' }}>
                <button
                  className={`course-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title={t('courses.gridView')}
                  style={{
                    padding: '6px 10px', borderRadius: 6, border: 'none',
                    background: viewMode === 'grid' ? 'rgba(124, 58, 237, 0.3)' : 'transparent',
                    color: viewMode === 'grid' ? '#a78bfa' : '#64748b', cursor: 'pointer'
                  }}
                >
                  <Grid size={16} />
                </button>
                <button
                  className={`course-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title={t('courses.listView')}
                  style={{
                    padding: '6px 10px', borderRadius: 6, border: 'none',
                    background: viewMode === 'list' ? 'rgba(124, 58, 237, 0.3)' : 'transparent',
                    color: viewMode === 'list' ? '#a78bfa' : '#64748b', cursor: 'pointer'
                  }}
                >
                  <List size={16} />
                </button>
              </div>
            </div>

            {/* Active Filter Tags Bar */}
            {activeFilterCount > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
                <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600 }}>{t('courses.activeFilters')}</span>
                
                {cat !== 'All' && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(124, 58, 237, 0.15)', border: '1px solid rgba(124, 58, 237, 0.3)',
                    color: '#c4b5fd', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    {t('courses.category')}: {translateCategory(cat)}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setCat('All')} />
                  </span>
                )}

                {level !== 'All Levels' && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(14, 165, 233, 0.15)', border: '1px solid rgba(14, 165, 233, 0.3)',
                    color: '#7dd3fc', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    {t('courses.level')}: {translateLevel(level)}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setLevel('All Levels')} />
                  </span>
                )}

                {availability !== 'All' && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)',
                    color: '#6ee7b7', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    {t('courses.seats')}: {t(`courses.availability.${availability.toLowerCase()}`)}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setAvailability('All')} />
                  </span>
                )}

                {priceTier !== 'all' && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)',
                    color: '#fcd34d', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    {t('courses.price')}: {t(`courses.prices.${priceTier === 'under_25,000' ? 'under' : priceTier === '25,000_35,000' ? 'mid' : 'premium'}`)}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setPriceTier('all')} />
                  </span>
                )}

                {search && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 100,
                    background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#ffffff', fontSize: '0.78rem', fontWeight: 500
                  }}>
                    {t('courses.search')}: "{search}"
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSearch('')} />
                  </span>
                )}

                <button 
                  onClick={clearAll}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.78rem', textDecoration: 'underline', cursor: 'pointer', marginLeft: 4 }}
                >
                  {t('courses.clearAll')}
                </button>
              </div>
            )}

            {/* Results Count Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                {t('courses.showing', { count: filtered.length, total: courses.length })}
              </p>
            </div>

            {/* Empty State */}
            {filtered.length === 0 ? (
              <div className="card" style={{ padding: '56px 24px', textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(124, 58, 237, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Filter size={28} color="#a78bfa" />
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: 'var(--purple-300)', marginBottom: 8 }}>
                  {t('courses.emptyTitle')}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', maxWidth: 420, margin: '0 auto 20px', lineHeight: 1.6 }}>
                  {t('courses.emptyText')}
                </p>
                <button className="btn btn-primary btn-sm" onClick={clearAll} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <RotateCcw size={14} /> {t('courses.clearAllFilters')}
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              
              /* GRID VIEW */
              <div className="grid-2 stagger">
                {filtered.map(course => {
                  const spotsLeft = course.capacity - course.enrolled;
                  const isFull = course.status === 'full';
                  
                  return (
                    <Link key={course.id} to={`/courses/${course.id}`} style={{ textDecoration: 'none' }}>
                      <div className="card" style={{ padding: '28px', height: '100%', display: 'flex', flexDirection: 'column', transition: 'all 0.25s ease' }}>

                        {/* Top Badges */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                          <span className={`badge ${levelColor[course.level]}`}>{translateLevel(course.level)}</span>
                          <span className={`badge ${statusColor[course.status] || 'badge-slate'}`}>
                            {isFull ? t('courses.full') : t('courses.spotsLeft', { count: spotsLeft })}
                          </span>
                        </div>

                        {/* Category */}
                        <p style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#a78bfa', marginBottom: 8 }}>
                          {translateCategory(course.category)}
                        </p>

                        {/* Title */}
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--purple-300)', marginBottom: 10, lineHeight: 1.35, flex: 1 }}>
                          {course.title}
                        </h3>

                        {/* Description snippet */}
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.65, marginBottom: 18 }}>
                          {course.description.substring(0, 100)}…
                        </p>

                        {/* Trainer Info */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #7c3aed, #0ea5e9)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.7rem', fontWeight: 700, color: 'white', flexShrink: 0,
                          }}>
                            {course.trainer.split(' ').map(n => n[0]).join('').substring(0, 2)}
                          </div>
                          <div style={{ overflow: 'hidden' }}>
                            <div style={{ fontSize: '0.82rem', color: '#ffffff', fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{course.trainer}</div>
                            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{t('courses.leadInstructor')}</div>
                          </div>
                        </div>

                        {/* Meta Footer */}
                        <div style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: 'auto'
                        }}>
                          <div style={{ display: 'flex', gap: 16 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: '#94a3b8' }}>
                              <Clock size={13} color="#a78bfa" /> {course.duration}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: '#94a3b8' }}>
                              <Users size={13} color="#38bdf8" /> {course.enrolled}/{course.capacity}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.98rem' }}>{course.price}</span>
                            <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <ArrowRight size={13} color="#a78bfa" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (

              /* COMPACT LIST VIEW */
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filtered.map(course => {
                  const spotsLeft = course.capacity - course.enrolled;
                  const isFull = course.status === 'full';
                  return (
                    <Link key={course.id} to={`/courses/${course.id}`} style={{ textDecoration: 'none' }}>
                      <div className="card" style={{
                        padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr auto auto auto',
                        alignItems: 'center', gap: 16, transition: 'all 0.2s ease'
                      }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span className={`badge ${levelColor[course.level]}`}>{translateLevel(course.level)}</span>
                            <span style={{ fontSize: '0.75rem', color: '#a78bfa', fontWeight: 600 }}>{translateCategory(course.category)}</span>
                          </div>
                          <h4 style={{ color: 'var(--purple-300)', fontSize: '0.98rem', fontWeight: 600, margin: 0 }}>
                            {course.title}
                          </h4>
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 2 }}>
                            {t('courses.trainer')}: {course.trainer} · {course.duration}
                          </div>
                        </div>

                        <div style={{ fontSize: '0.82rem', color: isFull ? '#ef4444' : '#34d399', whiteSpace: 'nowrap', fontWeight: 600 }}>
                          {isFull ? t('courses.full') : t('courses.spotsLeft', { count: spotsLeft })}
                        </div>

                        <div style={{ fontSize: '0.95rem', color: '#ffffff', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {course.price}
                        </div>

                        <span className="btn btn-primary btn-sm" style={{ pointerEvents: 'none', padding: '6px 12px', fontSize: '0.78rem' }}>
                          {t('courses.enroll')} <ArrowRight size={12} />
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
