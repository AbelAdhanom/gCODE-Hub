import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  X, 
  MapPin, 
  Calendar, 
  GraduationCap, 
  Briefcase, 
  ArrowRight, 
  Sparkles, 
  Code, 
  Rocket, 
  Award, 
  Loader2,
  Users
} from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import './InternshipsPage.css';

function formatDate(dateStr) {
  if (!dateStr) return 'Open';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Open';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return 'Open';
  }
}

export default function InternshipsPage() {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  useEffect(() => {
    let mounted = true;
    async function fetchInternships() {
      setLoading(true);
      setError('');
      try {
        const data = await publicApi.getInternships();
        if (mounted) {
          setInternships(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Failed to load internships:', err);
        if (mounted) {
          setError(err.message || 'Unable to load opportunities right now.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchInternships();
    return () => { mounted = false; };
  }, []);

  // Compute unique departments
  const departments = useMemo(() => {
    const set = new Set();
    internships.forEach(item => {
      if (item.department) set.add(item.department);
    });
    return ['All', ...Array.from(set)];
  }, [internships]);

  // Filtered internships
  const filtered = useMemo(() => {
    return internships.filter(item => {
      const matchesDept = selectedDept === 'All' || item.department === selectedDept;
      const term = search.toLowerCase().trim();
      const matchesSearch = !term || 
        (item.title && item.title.toLowerCase().includes(term)) ||
        (item.description && item.description.toLowerCase().includes(term)) ||
        (item.location && item.location.toLowerCase().includes(term)) ||
        (item.department && item.department.toLowerCase().includes(term)) ||
        (item.requiredEducation && item.requiredEducation.toLowerCase().includes(term));
      return matchesDept && matchesSearch;
    });
  }, [internships, selectedDept, search]);

  return (
    <div className="ip-page">
      {/* ── Hero Section ──────────────────────────────────────────────── */}
      <section className="ip-hero">
        <div className="ip-hero__glow-1" />
        <div className="ip-hero__glow-2" />
        <div className="ip-container">
          <div className="ip-hero__badge">
            <Sparkles size={15} /> 2026 Cohort Applications Open
          </div>
          <h1 className="ip-hero__title">Launch Your Tech Career at gCODE Hub</h1>
          <p className="ip-hero__subtitle">
            Gain hands-on software engineering experience, direct mentorship from senior architects, and build real digital products that impact thousands.
          </p>

          {/* Search Box */}
          <div className="ip-hero__search-wrap">
            <div className="ip-hero__search">
              <Search size={20} className="ip-hero__search-icon" />
              <input
                type="text"
                className="ip-hero__search-input"
                placeholder="Search by role, skill, or location (e.g. backend, react, remote)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="ip-hero__search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {/* KPI Chips */}
          <div className="ip-hero__stats">
            <div className="ip-stat-chip">
              <strong>{internships.length}</strong>
              <span>Active Roles</span>
            </div>
            <div className="ip-stat-chip">
              <strong>1-on-1</strong>
              <span>Senior Mentorship</span>
            </div>
            <div className="ip-stat-chip">
              <strong>Hybrid</strong>
              <span>Remote & On-site</span>
            </div>
            <div className="ip-stat-chip">
              <strong>Fast Track</strong>
              <span>To Full-Time Hiring</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Content Container ────────────────────────────────────── */}
      <main className="ip-container" style={{ marginTop: '24px' }}>
        {/* Controls Bar */}
        <div className="ip-controls">
          <div className="ip-tabs" role="tablist">
            {departments.map((dept) => {
              const count = dept === 'All' 
                ? internships.length 
                : internships.filter(i => i.department === dept).length;
              const isActive = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  className={`ip-tab ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedDept(dept)}
                >
                  {dept}
                  <span className="ip-tab-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="ip-count-badge">
            Showing <strong>{filtered.length}</strong> of {internships.length} {internships.length === 1 ? 'opening' : 'openings'}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="ip-loading">
            <Loader2 size={36} className="ip-spinner" />
            <p>Loading available internship opportunities…</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="ip-empty">
            <div className="ip-empty__icon"><X size={28} /></div>
            <h3>Unable to load opportunities</h3>
            <p>{error}</p>
            <button type="button" className="ip-reset-btn" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        )}

        {/* Empty Search Results */}
        {!loading && !error && filtered.length === 0 && (
          <div className="ip-empty">
            <div className="ip-empty__icon"><Briefcase size={28} /></div>
            <h3>No internships match your search</h3>
            <p>Try clearing your search terms or selecting a different department filter.</p>
            <button
              type="button"
              className="ip-reset-btn"
              onClick={() => { setSearch(''); setSelectedDept('All'); }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* ── Grid of Opportunities ───────────────────────────────────── */}
        {!loading && !error && filtered.length > 0 && (
          <div className="ip-grid">
            {filtered.map((item) => {
              const applyUrl = `/internships/${item.slug || item.id}/apply`;
              return (
                <article key={item.id} className="ip-card">
                  {/* Media / Cover Image */}
                  <div className="ip-card__media">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="ip-card__image"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      className="ip-card__fallback"
                      style={{ display: item.imageUrl ? 'none' : 'flex' }}
                    >
                      <Code size={40} />
                    </div>

                    <div className="ip-card__badge-overlay">
                      <span className="ip-badge ip-badge--type">
                        {item.type || 'Internship'}
                      </span>
                      {item.department && (
                        <span className="ip-badge ip-badge--dept">
                          {item.department}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="ip-card__body">
                    <h2 className="ip-card__title">{item.title}</h2>
                    <p className="ip-card__desc">{item.description}</p>

                    <div className="ip-card__meta-list">
                      <div className="ip-meta-item">
                        <MapPin size={15} />
                        <span>{item.location || 'Remote / Hybrid (Ethiopia)'}</span>
                      </div>
                      {item.requiredEducation && (
                        <div className="ip-meta-item">
                          <GraduationCap size={15} />
                          <span>{item.requiredEducation}</span>
                        </div>
                      )}
                      <div className="ip-meta-item deadline">
                        <Calendar size={15} />
                        <span>Deadline: {formatDate(item.deadline)}</span>
                      </div>
                    </div>

                    {/* Single Direct Action Button */}
                    <Link to={applyUrl} className="ip-card__apply-btn">
                      <span>Apply Now</span>
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ── Why Intern at gCODE Section ─────────────────────────────── */}
        <section className="ip-benefits">
          <div className="ip-benefits__header">
            <span className="ip-benefits__eyebrow">Why Join Us</span>
            <h3 className="ip-benefits__title">Built for Your Growth</h3>
            <p className="ip-benefits__desc">
              We provide an immersive launchpad where curious students and graduates turn theoretical knowledge into industry-grade engineering skills.
            </p>
          </div>

          <div className="ip-benefits__grid">
            <div className="ip-benefit-card">
              <div className="ip-benefit-icon"><Rocket size={24} /></div>
              <h4>Production Experience</h4>
              <p>Work directly on live enterprise platforms, API gateways, and web apps used by thousands of daily users.</p>
            </div>
            <div className="ip-benefit-card">
              <div className="ip-benefit-icon"><Award size={24} /></div>
              <h4>Dedicated Senior Mentors</h4>
              <p>Weekly 1-on-1 code reviews, architecture sessions, and career guidance from seasoned technology leads.</p>
            </div>
            <div className="ip-benefit-card">
              <div className="ip-benefit-icon"><Users size={24} /></div>
              <h4>Fast-Track Full-Time Roles</h4>
              <p>Over 80% of our top internship graduates transition directly into full-time junior and mid-level roles at gCODE.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
