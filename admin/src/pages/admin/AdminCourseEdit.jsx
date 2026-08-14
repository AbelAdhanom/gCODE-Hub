import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Save, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import PageHeader from '../../components/common/PageHeader';

/**
 * GCH-150: Enrichment Editing Form
 * GCH-151: Course Visibility Control
 */
export default function AdminCourseEdit() {
  const { id } = useParams();
  const { courses, updateCourseEnrichment } = useApp();
  const course = courses.find(c => c.id === Number(id));
  const [enrichment, setEnrichment] = useState(course ? { 
    ...course.enrichment,
    isVisiblePublic: course.isVisiblePublic !== false, // GCH-151
  } : { isVisiblePublic: true });
  const [saved, setSaved] = useState(false);

  if (!course) return <Navigate to="/courses" replace />;

  const handleSave = (e) => {
    e.preventDefault();
    updateCourseEnrichment(course.id, enrichment);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'EDIT', className: 'badge-orange' }}
          title={course.title}
          subtitle="Edit course enrichment & visibility settings"
        >
          <Link to="/courses" className="btn btn-ghost btn-sm"><ArrowLeft size={15} /> All Courses</Link>
          <Link to="/" className="btn btn-ghost btn-sm">← Dashboard</Link>
        </PageHeader>

        <form className="card" style={{ padding: '28px', maxWidth: 600 }} onSubmit={handleSave}>
          {saved && <div className="alert alert-success mb-20">Course updated successfully!</div>}

          {/* GCH-151: Course Visibility Control */}
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input 
                type="checkbox" 
                checked={enrichment.isVisiblePublic ?? true}
                onChange={e => setEnrichment(p => ({ ...p, isVisiblePublic: e.target.checked }))}
                style={{ width: 18, height: 18, cursor: 'pointer' }}
              />
              <span>Show on Public Course Catalog</span>
            </label>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: 6 }}>
              {enrichment.isVisiblePublic 
                ? '✅ Visible to public' 
                : '🔒 Hidden from public (admin only)'}
            </div>
          </div>

          {/* GCH-150: CPD Points */}
          <div className="form-group">
            <label>CPD Points</label>
            <input className="input" type="number" min={0} max={100}
              placeholder="e.g. 12 (Continuing Professional Development)"
              value={enrichment.cpdPoints ?? ''}
              onChange={e => setEnrichment(p => ({ ...p, cpdPoints: Number(e.target.value) || null }))}
            />
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: 4 }}>
              Accreditation points for this course
            </div>
          </div>

          {/* GCH-150: Certification Body */}
          <div className="form-group">
            <label>Certification Body</label>
            <input className="input" type="text"
              placeholder="e.g. IIBA, PMI, CompTIA"
              value={enrichment.certificationBody || ''}
              onChange={e => setEnrichment(p => ({ ...p, certificationBody: e.target.value }))}
            />
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: 4 }}>
              Issuing organization (if accredited)
            </div>
          </div>

          {/* GCH-150: Internal Notes */}
          <div className="form-group">
            <label>Internal Admin Notes</label>
            <textarea className="textarea" rows={3}
              placeholder="Private notes for admins only..."
              value={enrichment.internalNote || ''}
              onChange={e => setEnrichment(p => ({ ...p, internalNote: e.target.value }))}
            />
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: 4 }}>
              Not visible to learners
            </div>
          </div>

          {/* Meta Info */}
          <div style={{
            background: 'rgba(124,58,237,0.1)',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: 8,
            padding: 16,
            marginBottom: 20
          }}>
            <div style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              <div><strong>Synced From:</strong> {course.lmsSync ? new Date(course.lmsSync).toLocaleDateString() : 'Manual'}</div>
              <div><strong>Trainer:</strong> {course.trainer || 'Unassigned'}</div>
              <div><strong>Status:</strong> {course.status === 'full' ? '🔴 Full' : '🟢 Active'}</div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary">
            <Save size={16} /> Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}
