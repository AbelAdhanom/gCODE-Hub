import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Banknote } from 'lucide-react';
import { tenders } from '../../data/mockData';
import SearchBar from '../../components/common/SearchBar';
import { formatDate, daysUntil } from '../../utils';

const categories = ['All', ...new Set(tenders.map(t => t.category))];
const sortOptions = ['Deadline (earliest)', 'Deadline (latest)', 'Budget (high–low)'];

export default function TendersPage() {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState(sortOptions[0]);

  const filtered = useMemo(() => {
    let list = tenders.filter(t => {
      const matchCat = cat === 'All' || t.category === cat;
      const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.refNumber.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
    if (sort === 'Deadline (earliest)') list = [...list].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    if (sort === 'Deadline (latest)') list = [...list].sort((a, b) => new Date(b.deadline) - new Date(a.deadline));
    return list;
  }, [search, cat, sort]);

  return (
    <div className="wave-bg" style={{ paddingTop: 68 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-sky mb-16">Open for Bids</div>
          <h1 className="page-title">Tenders & Procurement</h1>
          <p className="page-subtitle">Browse active procurement opportunities. Submissions are reviewed by our team and selected vendors are notified directly.</p>
        </div>

        <div className="layout-with-sidebar">
          <aside className="sidebar">
            <p className="sidebar-title">Filter Tenders</p>
            <div className="filter-group">
              <span className="filter-label">Category</span>
              {categories.map(c => (
                <div key={c} className={`filter-option ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
                  {c}
                  <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: '#64748b' }}>
                    {c === 'All' ? tenders.length : tenders.filter(t => t.category === c).length}
                  </span>
                </div>
              ))}
            </div>
            <div className="filter-group">
              <span className="filter-label">Sort By</span>
              {sortOptions.map(o => (
                <div key={o} className={`filter-option ${sort === o ? 'active' : ''}`} onClick={() => setSort(o)}>{o}</div>
              ))}
            </div>
          </aside>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>{filtered.length} tender{filtered.length !== 1 ? 's' : ''}</p>
              <SearchBar value={search} onChange={setSearch} placeholder="Search by title or ref…" style={{ maxWidth: 280 }} />
            </div>

            {filtered.length === 0 ? (
              <div className="card" style={{ padding: '48px', textAlign: 'center', color: '#64748b' }}>
                No tenders match your current filters.
                <button className="btn btn-ghost mt-16" onClick={() => { setCat('All'); setSearch(''); }}>Reset</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }} className="stagger">
                {filtered.map(t => {
                  const days = daysUntil(t.deadline);
                  return (
                    // ✅ Entire card is now a Link — .card:hover scale fires correctly
                    <Link key={t.id} to={`/tenders/${t.id}`} style={{ textDecoration: 'none' }}>
                      <div className="card" style={{ padding: '28px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <span className="badge badge-sky">{t.category}</span>
                            {days <= 10 && <span className="badge badge-red">Closing soon</span>}
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace', fontWeight: 600 }}>
                            {t.refNumber}
                          </span>
                        </div>
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: '#ffffff', marginBottom: 10, lineHeight: 1.3 }}>
                          {t.title}
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7, marginBottom: 20 }}>
                          {t.description}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', color: '#a78bfa', fontWeight: 600 }}>
                              <Banknote size={13} /> {t.budget}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.82rem', color: days <= 7 ? '#ef4444' : '#64748b' }}>
                              <Calendar size={13} /> Closes {formatDate(t.deadline)} · {days} days left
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
