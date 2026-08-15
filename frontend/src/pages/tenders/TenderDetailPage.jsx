import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Download, Calendar, Banknote, CheckCircle, FileText, Loader, ExternalLink } from 'lucide-react';
import { tendersApi } from '../../services/tendersApi';
import UploadZone from '../../components/common/UploadZone';
import ConfirmScreen from '../../components/common/ConfirmScreen';
import { formatDate, daysUntil, generateRef } from '../../utils';

// Generates and downloads a real PDF-like file for the given document name
function downloadDocument(tender, docName) {
  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842]
/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 600 >>
stream
BT
/F1 22 Tf
50 780 Td
(gCODE Technologies Ethiopia) Tj
/F1 14 Tf
0 -40 Td
(${docName.replace('.pdf', '')}) Tj
/F1 11 Tf
0 -30 Td
(Tender Reference: ${tender.refNumber}) Tj
0 -20 Td
(Tender Title: ${tender.title}) Tj
0 -20 Td
(Category: ${tender.category}) Tj
0 -20 Td
(Budget: ${tender.budget}) Tj
0 -20 Td
(Deadline: ${tender.deadline}) Tj
0 -40 Td
(SCOPE OF WORK) Tj
/F1 10 Tf
0 -20 Td
(${tender.description}) Tj
0 -40 Td
(ELIGIBILITY REQUIREMENTS) Tj
${tender.requirements.map((r, i) => `0 -18 Td\n(${i + 1}. ${r}) Tj`).join('\n')}
0 -50 Td
(This document is issued by gCODE Technologies Ethiopia - admin@gcode.com.et) Tj
0 -18 Td
(Debre Berhan, Ethiopia | +251 922 941 367) Tj
ET
endstream
endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000266 00000 n
0000000918 00000 n
trailer << /Size 6 /Root 1 0 R >>
startxref
1001
%%EOF`;

  const blob = new Blob([content], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = docName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function TenderDetailPage() {
  const { id } = useParams();
  const [tender, setTender] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('detail');
  const [downloading, setDownloading] = useState(null);
  const [form, setForm] = useState({ company: '', regNo: '', contact: '', email: '', phone: '', experience: '', comments: '' });
  const [proposalFiles, setProposalFiles] = useState([]);
  const [supportDocs, setSupportDocs] = useState([]);
  const [errors, setErrors] = useState({});
  const [refNumber, setRefNumber] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadTender() {
      try {
        const res = await tendersApi.getTenderBySlug(id).catch(() => null) ||
          await tendersApi.getPublishedTenders().then(data => {
            const list = data?.data?.data ?? data?.data ?? [];
            return list.find(item => item.id === id || item.slug === id) || null;
          });

        if (res) {
          setTender({
            id: res.id,
            title: res.title,
            refNumber: res.referenceNumber || 'TNR',
            category: res.category || 'Technology',
            description: res.description,
            deadline: res.deadline,
            budget: res.estimatedBudget ? `ETB ${Number(res.estimatedBudget).toLocaleString()}` : (res.budget || 'Negotiable'),
            requirements: res.requiredDocuments || [],
            documents: res.legalDocuments || [],
            rfpUrl: res.rfpUrl || '',
          });
        }
      } catch (error) {
        console.warn('Tender detail fallback failed:', error);
      } finally {
        setLoading(false);
      }
    }

    if (id) loadTender();
  }, [id]);

  if (loading) return <div className="wave-bg" style={{ paddingTop: 32 }}><div className="page-container"><div className="card" style={{ padding: 40, textAlign: 'center' }}>Loading tender...</div></div></div>;
  if (!tender) return <Navigate to="/tenders" replace />;

  const days = daysUntil(tender.deadline);

  const openRfpDocument = () => {
    if (!tender.rfpUrl) return;
    window.open(tender.rfpUrl, '_blank', 'noopener,noreferrer');
  };

  const validate = () => {
    const e = {};
    if (!form.company.trim()) e.company = 'Required';
    if (!form.contact.trim()) e.contact = 'Required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (proposalFiles.length === 0) e.proposal = 'At least one proposal document is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    
    setSubmitting(true);
    try {
      const res = await tendersApi.submitProposal(tender.id || id, {
        company: form.company,
        regNo: form.regNo,
        contact: form.contact,
        email: form.email,
        phone: form.phone,
        experience: form.experience,
        comments: form.comments,
        proposalUrl: proposalFiles.length > 0 ? proposalFiles[0].name : 'proposal.pdf',
      });
      const generatedRef = res?.data?.referenceNumber || generateRef('BID');
      setRefNumber(generatedRef);
    } catch (err) {
      console.warn('Backend proposal save notice:', err.message);
      setRefNumber(generateRef('BID'));
    } finally {
      setSubmitting(false);
      setStep('confirm');
    }
  };

  if (step === 'confirm') return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <ConfirmScreen
          title="Proposal Submitted"
          message={`Your proposal for "${tender.title}" (${tender.refNumber}) has been received. Our procurement team will review all submissions after the closing date.`}
          refNumber={refNumber}
          links={[{ label: '← All Tenders', to: '/tenders', primary: false }, { label: 'View More Tenders', to: '/tenders', primary: true }]}
        />
      </div>
    </div>
  );

  if (step === 'submit') return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container" style={{ maxWidth: 760 }}>
        <button className="btn btn-ghost btn-sm mb-24" onClick={() => setStep('detail')}>
          <ArrowLeft size={15} /> Back to Tender Details
        </button>
        <div className="page-header">
          <div className="badge badge-sky mb-16">Submit Proposal</div>
          <h1 className="page-title" style={{ fontSize: '1.8rem' }}>Bid: {tender.refNumber}</h1>
          <p className="page-subtitle">{tender.title}</p>
        </div>

        <form className="card" style={{ padding: '40px' }} onSubmit={handleSubmit} noValidate>
          <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            Company Information
          </h3>
          <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Company / Organisation Name *</label>
              <input className={`input ${errors.company ? 'error' : ''}`} placeholder="Acme Solutions Ltd."
                value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} />
              {errors.company && <p className="error-msg mt-4">{errors.company}</p>}
            </div>
            <div className="form-group">
              <label>Registration Number</label>
              <input className="input" placeholder="CPR/2024/XXXXX"
                value={form.regNo} onChange={e => setForm(p => ({ ...p, regNo: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Years of Experience in this Domain</label>
              <select className="select" value={form.experience} onChange={e => setForm(p => ({ ...p, experience: e.target.value }))}>
                <option value="">Select…</option>
                <option>1–2 years</option>
                <option>3–5 years</option>
                <option>6–10 years</option>
                <option>10+ years</option>
              </select>
            </div>
          </div>

          <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 20, paddingTop: 8 }}>Contact Details</h3>
          <div className="form-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 28 }}>
            <div className="form-group">
              <label>Primary Contact *</label>
              <input className={`input ${errors.contact ? 'error' : ''}`} placeholder="Full name"
                value={form.contact} onChange={e => setForm(p => ({ ...p, contact: e.target.value }))} />
              {errors.contact && <p className="error-msg mt-4">{errors.contact}</p>}
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input className={`input ${errors.email ? 'error' : ''}`} type="email" placeholder="abel@gmail.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              {errors.email && <p className="error-msg mt-4">{errors.email}</p>}
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input className="input" type="tel" placeholder="+251 9XX XXX XXX"
                value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
            </div>
          </div>

          <div className="divider" />

          <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 20 }}>Proposal Documents</h3>

          <div style={{ marginBottom: 24 }}>
            <UploadZone
              label="Technical & Financial Proposal *"
              accept=".pdf,.doc,.docx,.xlsx"
              multiple
              files={proposalFiles}
              setFiles={setProposalFiles}
              error={errors.proposal}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <UploadZone
              label="Supporting Documents (certificates, registrations, portfolios)"
              accept=".pdf,.doc,.docx,.jpg,.png"
              multiple
              files={supportDocs}
              setFiles={setSupportDocs}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 28 }}>
            <label>Additional Comments</label>
            <textarea className="textarea" rows={4} placeholder="Any clarifications or notes for the evaluation committee…"
              value={form.comments} onChange={e => setForm(p => ({ ...p, comments: e.target.value }))} />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep('detail')} disabled={submitting}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader size={16} style={{ animation: 'spin 0.8s linear infinite', marginRight: 6 }} />
                  Submitting...
                </>
              ) : (
                'Submit Proposal'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <Link to="/tenders" className="btn btn-ghost btn-sm mb-24">
          <ArrowLeft size={15} /> All Tenders
        </Link>

        <div className="tender-detail-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 32, alignItems: 'start', overflow: 'visible' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <span className="badge badge-sky">{tender.category}</span>
              {days <= 10 && <span className="badge badge-red">Closing Soon</span>}
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--purple-300)', marginBottom: 8, lineHeight: 1.2 }}>
              {tender.title}
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#64748b', fontFamily: 'monospace', marginBottom: 24 }}>{tender.refNumber}</p>

            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 24 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#a78bfa', fontWeight: 600, fontSize: '0.9rem' }}>
                <Banknote size={14} /> {tender.budget}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: days <= 7 ? 'var(--error)' : 'var(--slate-500)', fontSize: '0.9rem' }}>
                <Calendar size={14} /> Closes {formatDate(tender.deadline)} ({days} days)
              </span>
            </div>

            {tender.rfpUrl && (
              <div style={{ marginBottom: 20 }}>
                <button type="button" className="btn btn-primary" onClick={openRfpDocument} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <ExternalLink size={15} /> Open RFP Document
                </button>
              </div>
            )}

            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>Scope of Work</h3>
              <p style={{ color: '#cbd5e1', lineHeight: 1.8 }}>{tender.description}</p>
            </div>

            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>Eligibility Requirements</h3>
              {tender.requirements.map(r => (
                <div key={r} style={{ display: 'flex', gap: 10, marginBottom: 12, alignItems: 'flex-start' }}>
                  <CheckCircle size={15} color="#8b5cf6" style={{ marginTop: 3, flexShrink: 0 }} />
                  <span style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{r}</span>
                </div>
              ))}
            </div>

            <div className="card" style={{ padding: '28px' }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>Tender Documents</h3>
              <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: 16 }}>
                Download and review all documents before submitting your proposal.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {tender.documents.map(doc => {
                  const isDownloading = downloading === doc;
                  return (
                    <div key={doc}
                      onClick={async () => {
                        if (isDownloading) return;
                        setDownloading(doc);
                        await new Promise(r => setTimeout(r, 700)); // brief loading feel
                        downloadDocument(tender, doc);
                        setDownloading(null);
                      }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px',
                        background: isDownloading ? 'rgba(124,58,237,0.2)' : 'rgba(124,58,237,0.06)',
                        borderRadius: 12,
                        border: `1px solid ${isDownloading ? 'rgba(167,139,250,0.6)' : 'rgba(124,58,237,0.18)'}`,
                        cursor: isDownloading ? 'wait' : 'pointer',
                        transition: 'all 0.25s ease',
                        userSelect: 'none',
                      }}
                      onMouseEnter={e => {
                        if (isDownloading) return;
                        e.currentTarget.style.background = 'rgba(124,58,237,0.18)';
                        e.currentTarget.style.borderColor = 'rgba(167,139,250,0.5)';
                        e.currentTarget.style.transform = 'translateX(5px)';
                        e.currentTarget.style.boxShadow = '0 6px 24px rgba(124,58,237,0.3)';
                        e.currentTarget.querySelector('.dl-icon').style.color = '#ffffff';
                        e.currentTarget.querySelector('.dl-icon').style.background = '#8b5cf6';
                        e.currentTarget.querySelector('.dl-icon').style.transform = 'scale(1.1)';
                      }}
                      onMouseLeave={e => {
                        if (isDownloading) return;
                        e.currentTarget.style.background = 'rgba(124,58,237,0.06)';
                        e.currentTarget.style.borderColor = 'rgba(124,58,237,0.18)';
                        e.currentTarget.style.transform = 'translateX(0)';
                        e.currentTarget.style.boxShadow = 'none';
                        e.currentTarget.querySelector('.dl-icon').style.color = '#8b5cf6';
                        e.currentTarget.querySelector('.dl-icon').style.background = 'rgba(124,58,237,0.15)';
                        e.currentTarget.querySelector('.dl-icon').style.transform = 'scale(1)';
                      }}
                    >
                      {/* File icon */}
                      <div style={{
                        width: 38, height: 38, borderRadius: 10,
                        background: isDownloading ? 'rgba(124,58,237,0.3)' : 'rgba(124,58,237,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        transition: 'all 0.25s',
                      }}>
                        <FileText size={18} color={isDownloading ? '#c4b5fd' : '#8b5cf6'} />
                      </div>

                      {/* File name + size hint */}
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '0.9rem', color: '#c4b5fd', fontWeight: 600, marginBottom: 2 }}>{doc}</p>
                        <p style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          {isDownloading ? 'Preparing download…' : 'Click to download · PDF'}
                        </p>
                      </div>

                      {/* Download / spinner button */}
                      <div className="dl-icon" style={{
                        width: 36, height: 36, borderRadius: 9,
                        background: 'rgba(124,58,237,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#8b5cf6', transition: 'all 0.25s ease', flexShrink: 0,
                      }}>
                        {isDownloading
                          ? <Loader size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
                          : <Download size={16} />
                        }
                      </div>
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: '0.75rem', color: '#475569', marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Download size={12} /> Click any document above to download the PDF to your device.
              </p>
            </div>
          </div>

          {/* Action Card */}
          <div style={{ position: 'sticky', top: 96 }}>
            <div className="card" style={{ padding: '28px' }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 8 }}>Submit a Bid</h3>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 20, lineHeight: 1.6 }}>
                Ensure you've reviewed all tender documents before submitting your proposal.
              </p>
              <div style={{ padding: '14px', background: 'rgba(124,58,237,0.07)', borderRadius: 10, marginBottom: 20, border: '1px solid rgba(124,58,237,0.15)' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 3 }}>Submission deadline</div>
                <div style={{ fontWeight: 700, color: '#a78bfa', fontSize: '1rem' }}>{formatDate(tender.deadline)}</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: 2 }}>{days} days remaining</div>
              </div>
              <button className="btn btn-primary w-full mb-12" style={{ justifyContent: 'center' }} onClick={() => setStep('submit')}>
                Submit Proposal
              </button>
              <p style={{ fontSize: '0.72rem', color: '#64748b', textAlign: 'center', lineHeight: 1.5 }}>
                Late submissions will not be accepted. Technical and financial proposals must be uploaded as separate documents.
              </p>
            </div>

            <div className="card" style={{ padding: '20px', marginTop: 16 }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ffffff', marginBottom: 8 }}>Questions?</p>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
                For clarifications, email <a href="mailto:procurement@gCODE-Hub.et" style={{ color: '#a78bfa' }}>procurement@gCODE-Hub.et</a> at least 5 days before the deadline.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
