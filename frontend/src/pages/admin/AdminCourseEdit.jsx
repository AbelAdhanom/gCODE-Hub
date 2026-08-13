import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Save, CheckCircle, RefreshCw, Users, Clock, Calendar, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTime, formatDate } from '../../utils';

export default function AdminCourseEdit() {
  const { id } = useParams();
  const { courses, updateCourseEnrichment, triggerSync, isSyncing } = useApp();
  const course = courses.find(c => c.id === Number(id));
  const [enrichment, setEnrichment] = useState(course ? { ...course.enrichment } : {});
  const [saved, setSaved] = useState(false);

  if (!course) return <Navigate to="/admin/courses" replace />;

  const handleSave = (e) => {
    e.preventDefault();
    updateCourseEnrichment(course.id, enrichment);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <Link to="/admin/courses" className="btn btn-ghost btn-sm"><ArrowLeft size={15} /> All Courses</Link>
          <Link to="/admin" className="btn btn-ghost btn-sm">← Dashboard</Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' }}>

          {/* ── Left column ── */}
          <div>
            <div className="page-header">
              <div className="badge badge-teal mb-16">Admin · Course Editor</div>
              <h1 className="page-title" style={{ fontSize: '1.8rem' }}>{course.title}</h1>
            </div>

            {/* LMS read-only panel */}
            <div className="card mb-24" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Lock size={15} color="#64748b" />
                  <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>LMS Source Data</h3>
                  <span className="badge badge-slate" style={{ fontSize: '0.65rem' }}>Read-only</span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    <Clock size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                    Synced {formatDateTime(course.lmsSync)}
                  </span>
                  <button className="btn btn-ghost btn-sm" onClick={triggerSync} disabled={isSyncing}>
                    <RefreshCw size={12} style={{ animation: isSyncing ? 'spin 0.8s linear infinite' : 'none' }} />
                    Sync
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                {[
                  ['Category', course.category],
                  ['Level', course.level],
                  ['Duration', course.duration],
                  ['Price', course.price],
                  ['Trainer', course.trainer],
                  ['Schedule', course.schedule],
                  ['Enrolled', `${course.enrolled} / ${course.capacity}`],
                  ['Next Start', formatDate(course.nextStart)],
                ].map(([label, value]) => (
                  <div key={label} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
                    <p style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>{label}</p>
                    <p style={{ fontSize: '0.875rem', color: '#e2e8f0', fontWeight: 500 }}>{value}</p>
                  </div>
                ))}
              </div>

              <div style={{ padding: '14px', background: 'rgba(255,255,255,0.04)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
                <p style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 6 }}>Description</p>
                <p style={{ fontSize: '0.875rem', color: '#cbd5e1', lineHeight: 1.7 }}>{course.description}</p>
              </div>

              <div className="alert alert-info mt-16">
                <Lock size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                <span style={{ fontSize: '0.82rem' }}>
                  These fields are read-only — managed by the LMS. Changes will appear automatically after the next sync.
                </span>
              </div>
            </div>

            {/* Enrichment form */}
            <form className="card" style={{ padding: '28px' }} onSubmit={handleSave}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 6 }}>Local Enrichment Fields</h3>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 24 }}>
                Managed locally — these supplement the LMS data shown on the public course page.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                <div className="form-group">
                  <label>Internal Notes <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 400 }}>(admin only, not shown publicly)</span></label>
                  <textarea className="textarea" rows={3}
                    placeholder="e.g. High demand — consider second cohort, coordinate with Dr. Bekele…"
                    value={enrichment.internalNote || ''}
                    onChange={e => setEnrichment(p => ({ ...p, internalNote: e.target.value }))}
                    style={{ minHeight: 90 }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label>CPD Points Awarded</label>
                    <input className="input" type="number" min={0} max={100}
                      placeholder="e.g. 12"
                      value={enrichment.cpdPoints ?? ''}
                      onChange={e => setEnrichment(p => ({ ...p, cpdPoints: Number(e.target.value) }))}
                    />
                    <p className="text-xs text-muted mt-4">Shown on public course page & enroll card.</p>
                  </div>
                  <div className="form-group">
                    <label>Certification Body</label>
                    <input className="input" placeholder="e.g. PMI, IIBA, CompTIA"
                      value={enrichment.certificationBody || ''}
                      onChange={e => setEnrichment(p => ({ ...p, certificationBody: e.target.value }))}
                    />
                    <p className="text-xs text-muted mt-4">Displayed as accreditation badge.</p>
                  </div>
                </div>

                <div className="form-group">
                  <label>Featured on Homepage</label>
                  <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                    {['Yes', 'No'].map(opt => (
                      <label key={opt} style={{
                        display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px',
                        borderRadius: 10,
                        border: `1.5px solid ${enrichment.featured === (opt === 'Yes') ? '#a78bfa' : 'rgba(255,255,255,0.1)'}`,
                        background: enrichment.featured === (opt === 'Yes') ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                        cursor: 'pointer', transition: 'all 0.15s',
                      }}>
                        <input type="radio" name="featured"
                          checked={enrichment.featured === (opt === 'Yes')}
                          onChange={() => setEnrichment(p => ({ ...p, featured: opt === 'Yes' }))}
                          style={{ accentColor: '#8b5cf6' }}
                        />
                        <span style={{ fontSize: '0.875rem', color: enrichment.featured === (opt === 'Yes') ? '#e2e8f0' : '#94a3b8', fontWeight: enrichment.featured === (opt === 'Yes') ? 600 : 400 }}>
                          {opt}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Additional Prerequisites</label>
                  <textarea className="textarea" rows={2}
                    placeholder="Any prerequisites beyond what the LMS lists…"
                    value={enrichment.prerequisites || ''}
                    onChange={e => setEnrichment(p => ({ ...p, prerequisites: e.target.value }))}
                    style={{ minHeight: 72 }}
                  />
                </div>

              </div>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 28 }}>
                <Link to="/admin/courses" className="btn btn-ghost">Cancel</Link>
                <button type="submit" className="btn btn-primary">
                  {saved
                    ? <><CheckCircle size={15} /> Saved!</>
                    : <><Save size={15} /> Save Enrichment</>}
                </button>
              </div>

              {saved && (
                <div className="alert alert-success mt-16">
                  <CheckCircle size={15} style={{ flexShrink: 0 }} />
                  <span>Enrichment saved. Changes are now live on the public course page.</span>
                </div>
              )}
            </form>
          </div>

          {/* ── Right: live preview ── */}
          <div style={{ position: 'sticky', top: 96 }}>
            <div className="card" style={{ padding: '24px' }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#64748b', marginBottom: 16 }}>
                Live Preview
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span className="badge badge-teal">{course.level}</span>
                <span className={`badge ${course.status === 'full' ? 'badge-red' : 'badge-green'}`}>
                  {course.status === 'full' ? 'Full' : `${course.capacity - course.enrolled} spots left`}
                </span>
              </div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--purple-300)', marginBottom: 8, lineHeight: 1.4 }}>{course.title}</h3>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: 14 }}>
                {course.description.substring(0, 115)}…
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14, fontSize: '0.78rem', color: '#64748b' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Users size={11} color="#8b5cf6" /> {course.enrolled}/{course.capacity} enrolled
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={11} color="#8b5cf6" /> Starts {formatDate(course.nextStart)}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={11} color="#8b5cf6" /> {course.duration}
                </span>
              </div>

              {/* Enrichment badges preview */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                {enrichment.cpdPoints > 0 && (
                  <span className="badge badge-sky">{enrichment.cpdPoints} CPD Points</span>
                )}
                {enrichment.certificationBody && (
                  <span className="badge badge-teal">Accredited: {enrichment.certificationBody}</span>
                )}
                {enrichment.featured && (
                  <span className="badge badge-amber">⭐ Featured</span>
                )}
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: '#a78bfa', fontSize: '1rem' }}>{course.price}</span>
                <Link to={`/courses/${course.id}`} className="btn btn-secondary btn-sm" target="_blank">
                  View Public ↗
                </Link>
              </div>
            </div>

            {/* Modules list */}
            <div className="card mt-16" style={{ padding: '20px' }}>
              <h4 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14, fontSize: '0.875rem' }}>
                Modules <span style={{ color: '#64748b', fontWeight: 400 }}>({course.modules.length})</span>
              </h4>
              {course.modules.map((m, i) => (
                <div key={m} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: 6, background: 'rgba(124,58,237,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.65rem', fontWeight: 700, color: '#a78bfa', flexShrink: 0,
                  }}>
                    {i + 1}
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#cbd5e1', paddingTop: 2 }}>{m}</span>
                </div>
              ))}
            </div>

            {/* Internal note preview */}
            {enrichment.internalNote && (
              <div className="card mt-16" style={{ padding: '16px', border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.05)' }}>
                <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f59e0b', marginBottom: 6 }}>
                  Internal Note
                </p>
                <p style={{ fontSize: '0.82rem', color: '#fcd34d', lineHeight: 1.6 }}>{enrichment.internalNote}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
