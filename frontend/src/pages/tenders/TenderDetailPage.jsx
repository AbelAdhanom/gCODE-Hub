import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ArrowLeft, Download, Calendar, Banknote, CheckCircle, 
  FileText, Loader2, ExternalLink, Sparkles, Building2, 
  User, Mail, Phone, ShieldCheck, ArrowRight, Check, AlertCircle, Lock 
} from 'lucide-react';
import { tendersApi } from '../../services/tendersApi';
import UploadZone from '../../components/common/UploadZone';
import { formatDate, daysUntil, generateRef } from '../../utils';
import '../styles/pages-shared.css';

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
00000000115 00000 n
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
  const { t, i18n } = useTranslation();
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
            slug: res.slug || res.id,
            title: res.title,
            category: res.category || res.department || t('tenderDetail.technology'),
            refNumber: res.referenceNumber || 'TNR',
            deadline: res.deadline,
            budget: res.estimatedBudget ? `ETB ${Number(res.estimatedBudget).toLocaleString()}` : (res.budget || t('tenderDetail.negotiable')),
            description: res.description,
            requirements: res.requiredDocuments || [
              t('tenderDetail.defaultRequirements.license'),
              t('tenderDetail.defaultRequirements.experience'),
              t('tenderDetail.defaultRequirements.financial'),
              t('tenderDetail.defaultRequirements.certificate'),
            ],
            documents: res.legalDocuments?.length ? res.legalDocuments : [
              'Technical-Specifications.pdf',
              'Terms-of-Reference-TOR.pdf',
              'Bill-of-Quantities-BOQ.pdf',
              'Standard-Bidding-Document.pdf',
            ],
            rfpUrl: res.rfpUrl || res.rfpDocument || null,
          });
        }
      } catch (err) {
        console.error('Failed to load tender:', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) loadTender();
  }, [id, i18n.language]);

  if (loading) {
    return (
      <div className="tap-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#f27c22', margin: '0 auto 16px' }} />
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>{t('tenderDetail.loading')}</p>
        </div>
      </div>
    );
  }

  if (!tender) return <Navigate to="/tenders" replace />;

  const days = daysUntil(tender.deadline);
  const isPast = tender.deadline ? new Date(tender.deadline) < new Date() : false;
  const isClosed = tender.status === 'closed' || tender.status === 'awarded' || isPast;

  const validate = () => {
    const e = {};
    if (!form.company.trim()) e.company = t('tenderDetail.errors.company');
    if (!form.contact.trim()) e.contact = t('tenderDetail.errors.contact');
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = t('tenderDetail.errors.email');
    if (proposalFiles.length === 0) e.proposal = t('tenderDetail.errors.proposal');
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }

    setSubmitting(true);
    try {
      const filesPayload = await Promise.all(
        proposalFiles.map(async f => {
          if (f instanceof File) {
            const dataUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.onerror = () => resolve(f.name);
              reader.readAsDataURL(f);
            });
            return { name: f.name, url: String(dataUrl) };
          }
          return { name: f.name || 'document.pdf', url: f.url || f.name || 'document.pdf' };
        })
      );

      const res = await tendersApi.submitProposal(tender.id || id, {
        company: form.company,
        regNo: form.regNo,
        contact: form.contact,
        email: form.email,
        phone: form.phone,
        experience: form.experience,
        comments: form.comments,
        files: filesPayload,
      });

      const serverRef = res?.data?.referenceNumber || generateRef('BID');
      setRefNumber(serverRef);
      setStep('confirm');
    } catch (err) {
      console.error('Proposal submission failed:', err);
      setErrors(prev => ({ ...prev, submit: err.message || t('tenderDetail.errors.submit') || 'Failed to submit proposal' }));
    } finally {
      setSubmitting(false);
    }
  };

  const openRfpDocument = () => {
    if (!tender.rfpUrl) return;
    const trimmed = String(tender.rfpUrl).trim();
    if (trimmed.startsWith('data:') || /\.(pdf|docx?|xlsx?)$/i.test(trimmed)) {
      const link = document.createElement('a');
      link.href = trimmed;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = `${tender.refNumber}-RFP-Document`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    window.open(trimmed, '_blank', 'noopener,noreferrer');
  };

  /* ── Confirm Step ── */
  if (step === 'confirm') {
    return (
      <div className="tap-page">
        <div className="tap-container">
          <div className="tap-card tap-success">
            <div className="tap-success__icon">
              <CheckCircle size={38} />
            </div>
            <h2 className="tap-success__title">{t('tenderDetail.confirmTitle')}</h2>
            <p className="tap-success__msg">
              {t('tenderDetail.confirmMessage', { title: tender.title, reference: tender.refNumber })}
            </p>
            {refNumber && (
              <div className="tap-ref-box">
                <div className="tap-ref-lbl">{t('tenderDetail.bidReference')}</div>
                <div className="tap-ref-val">{refNumber}</div>
                <small style={{ display: 'block', color: '#166534', marginTop: 4, fontSize: '0.78rem' }}>
                  {t('tenderDetail.keepReference')}
                </small>
              </div>
            )}
            <div className="tap-success-actions">
              <Link to="/tenders" className="tap-back-btn">
                ← {t('tenderDetail.allTenders')}
              </Link>
              <Link to="/my-applications" className="tap-submit-btn" style={{ textDecoration: 'none' }}>
                {t('tenderDetail.mySubmissions')} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Submit Bid Step ── */
  if (step === 'submit') {
    if (isClosed) {
      return (
        <div className="tap-page">
          <div className="tap-container" style={{ maxWidth: 680, margin: '40px auto' }}>
            <button className="tap-back-btn" onClick={() => setStep('detail')}>
              <ArrowLeft size={15} /> {t('tenderDetail.backToDetails', 'Back to Tender Details')}
            </button>
            <div className="tap-card" style={{ textAlign: 'center', padding: '50px 24px', marginTop: 20 }}>
              <AlertCircle size={48} color="#dc2626" style={{ margin: '0 auto 16px' }} />
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
                {t('tenderDetail.biddingClosed', 'Bidding Closed')}
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 24, maxWidth: 440, margin: '0 auto 24px' }}>
                {t('tenderDetail.closedDesc', 'The submission window for this tender has officially closed. No further proposals can be accepted.')}
              </p>
              <Link to="/tenders" className="tap-submit-btn" style={{ display: 'inline-flex', textDecoration: 'none', margin: '0 auto' }}>
                ← {t('tenderDetail.browseOtherTenders', 'Browse Other Open Tenders')}
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="tap-page">
        <div className="tap-container">
          {/* Top Bar */}
          <div className="tap-topbar">
            <button className="tap-back-btn" onClick={() => setStep('detail')}>
              <ArrowLeft size={15} /> {t('tenderDetail.backToDetails')}
            </button>
            <div className="tap-badge">
              <Sparkles size={13} /> {t('tenderDetail.submissionBadge')}
            </div>
          </div>

          <div className="tap-layout">
            {/* Sidebar Overview */}
            <aside className="tap-sidebar">
              <div className="tap-sidebar__header">
                <div className="tap-sidebar__icon">
                  <FileText size={24} />
                </div>
                <div>
                  <span className="tap-sidebar__cat">{tender.category}</span>
                  <h3 className="tap-sidebar__title">{tender.title}</h3>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: '#475569' }}>
                  <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#f27c22' }}>{tender.refNumber}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: '#475569' }}>
                  <Banknote size={14} color="#f27c22" />
                  <strong>{tender.budget}</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: days <= 7 ? '#dc2626' : '#475569', fontWeight: days <= 7 ? 600 : 400 }}>
                  <Calendar size={14} color={days <= 7 ? '#dc2626' : '#f27c22'} />
                  <span>{t('tenderDetail.closes', { date: formatDate(tender.deadline) })} ({days > 0 ? t('tenderDetail.daysLeft', { count: days }) : t('tenderDetail.today')})</span>
                </div>
              </div>

              <div className="tap-perks">
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>{t('tenderDetail.perks.evaluation')}</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>{t('tenderDetail.perks.transparent')}</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>{t('tenderDetail.perks.secure')}</span>
                </div>
              </div>

              <div className="tap-sidebar__help">
                <strong>{t('tenderDetail.support')}</strong>
                <p style={{ margin: '4px 0 0', color: '#64748b' }}>
                  {t('tenderDetail.supportText')}
                </p>
              </div>
            </aside>

            {/* Form Card */}
            <main className="tap-card">
              <div className="tap-card__header">
                <h1 className="tap-card__title">{t('tenderDetail.submitTitle')}</h1>
                <p className="tap-card__subtitle">
                  {t('tenderDetail.formSubtitle', { reference: tender.refNumber })}
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                {errors.submit && (
                  <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, color: '#dc2626', fontSize: '0.88rem', marginBottom: 20 }}>
                    {errors.submit}
                  </div>
                )}
                <div className="tap-form-grid">
                  {/* Company Name */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <Building2 size={14} /> {t('tenderDetail.company')} <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className={`tap-input ${errors.company ? 'error' : ''}`}
                      placeholder={t('tenderDetail.companyPlaceholder')}
                      value={form.company}
                      onChange={e => setForm(p => ({ ...p, company: e.target.value }))}
                      required
                    />
                    {errors.company && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.company}</span>}
                  </div>

                  {/* Registration Number */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <FileText size={14} /> {t('tenderDetail.registrationNumber')}
                    </label>
                    <input
                      type="text"
                      className="tap-input"
                      placeholder="e.g., TIN-12345678"
                      value={form.regNo}
                      onChange={e => setForm(p => ({ ...p, regNo: e.target.value }))}
                    />
                  </div>

                  {/* Domain Experience */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Building2 size={14} /> {t('tenderDetail.yearsInBusiness')}
                    </label>
                    <select
                      className="tap-select"
                      value={form.experience}
                      onChange={e => setForm(p => ({ ...p, experience: e.target.value }))}
                    >
                      <option value="">{t('tenderDetail.selectExperience')}</option>
                      <option value="1-2 years">{t('tenderDetail.experienceOptions.oneToTwo')}</option>
                      <option value="3-5 years">{t('tenderDetail.experienceOptions.threeToFive')}</option>
                      <option value="6-10 years">{t('tenderDetail.experienceOptions.sixToTen')}</option>
                      <option value="10+ years">{t('tenderDetail.experienceOptions.overTen')}</option>
                    </select>
                  </div>

                  {/* Primary Contact */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <User size={14} /> {t('tenderDetail.primaryContact')} <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className={`tap-input ${errors.contact ? 'error' : ''}`}
                      placeholder={t('tenderDetail.contactPlaceholder')}
                      value={form.contact}
                      onChange={e => setForm(p => ({ ...p, contact: e.target.value }))}
                      required
                    />
                    {errors.contact && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.contact}</span>}
                  </div>

                  {/* Email */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Mail size={14} /> {t('tenderDetail.contactEmail')} <span className="req">*</span>
                    </label>
                    <input
                      type="email"
                      className={`tap-input ${errors.email ? 'error' : ''}`}
                      placeholder="contact@company.com"
                      value={form.email}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                      required
                    />
                    {errors.email && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.email}</span>}
                  </div>

                  {/* Phone */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <Phone size={14} /> {t('tenderDetail.contactPhone')}
                    </label>
                    <input
                      type="tel"
                      className="tap-input"
                      placeholder="+251 9XX XXX XXX"
                      value={form.phone}
                      onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    />
                  </div>

                  {/* Technical & Financial Proposal */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <FileText size={14} /> {t('tenderDetail.proposal')} <span className="req">*</span>
                    </label>
                    <UploadZone
                      label={t('tenderDetail.uploadProposal')}
                      accept=".pdf,.doc,.docx,.xlsx"
                      multiple
                      files={proposalFiles}
                      setFiles={setProposalFiles}
                      error={errors.proposal}
                    />
                  </div>

                  {/* Supporting Documents */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <FileText size={14} /> {t('tenderDetail.supportingDocuments')}
                    </label>
                    <UploadZone
                      label={t('tenderDetail.uploadSupporting')}
                      accept=".pdf,.doc,.docx,.jpg,.png"
                      multiple
                      files={supportDocs}
                      setFiles={setSupportDocs}
                    />
                  </div>

                  {/* Comments */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <FileText size={14} /> {t('tenderDetail.comments')} <span style={{ color: '#94a3b8', fontWeight: 400 }}>({t('tenderDetail.optional')})</span>
                    </label>
                    <textarea
                      className="tap-textarea"
                      placeholder={t('tenderDetail.commentsPlaceholder')}
                      value={form.comments}
                      onChange={e => setForm(p => ({ ...p, comments: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="tap-action-row">
                  <div className="tap-security-note">
                    <ShieldCheck size={16} color="#16a34a" />
                    <span>{t('tenderDetail.secureSubmission')}</span>
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="button" className="tap-back-btn" onClick={() => setStep('detail')} disabled={submitting}>
                      {t('common.cancel')}
                    </button>
                    <button type="submit" className="tap-submit-btn" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                          {t('tenderDetail.submitting')}
                        </>
                      ) : (
                        <>
                          {t('tenderDetail.submitProposal')} <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </main>
          </div>
        </div>
      </div>
    );
  }

  /* ── Detail Step ── */
  return (
    <div className="tap-page">
      <div className="tap-container">
        {/* Top bar */}
        <div className="tap-topbar">
          <Link to="/tenders" className="tap-back-btn">
            <ArrowLeft size={15} /> {t('tenderDetail.allTenders')}
          </Link>
          <div className="tap-badge">
            <Sparkles size={13} /> {t('tenderDetail.tenderBadge')}
          </div>
        </div>

        {/* 2-Col Layout: Main Content + Sticky Action Card */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
              <span className="pp-badge pp-badge--dept">{tender.category}</span>
              {isClosed ? (
                <span className="pp-badge" style={{ background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1' }}>
                  {t('tenderDetail.closed', 'Closed')}
                </span>
              ) : days <= 10 ? (
                <span className="pp-badge pp-badge--urgent">{t('tenderDetail.closingSoon')}</span>
              ) : null}
            </div>

            {isClosed && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '14px 18px', borderRadius: 10, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0 }} />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.95rem' }}>{t('tenderDetail.biddingClosedBanner', 'Bidding Closed')}</strong>
                  <span style={{ fontSize: '0.85rem', color: '#7f1d1d' }}>{t('tenderDetail.closedBannerDesc', 'The deadline for this tender has passed. Submissions are now closed.')}</span>
                </div>
              </div>
            )}

            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px', lineHeight: 1.25 }}>
              {tender.title}
            </h1>
            <p style={{ fontSize: '0.85rem', color: '#64748b', fontFamily: 'monospace', margin: '0 0 20px', fontWeight: 600 }}>
              {t('tenderDetail.reference')}: {tender.refNumber}
            </p>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 24 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#c2410c', fontWeight: 700, fontSize: '0.92rem' }}>
                <Banknote size={15} /> {tender.budget}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: days <= 7 ? '#dc2626' : '#64748b', fontSize: '0.9rem' }}>
                <Calendar size={15} /> {t('tenderDetail.closes', { date: formatDate(tender.deadline) })} ({t('tenderDetail.daysCount', { count: days })})
              </span>
            </div>

            {tender.rfpUrl && (
              <div style={{ marginBottom: 20 }}>
                <button type="button" className="tap-submit-btn" onClick={openRfpDocument} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <ExternalLink size={15} /> {t('tenderDetail.openRfp')}
                </button>
              </div>
            )}

            {/* Scope of Work */}
            <div className="tap-card" style={{ marginBottom: 20, padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 12px' }}>{t('tenderDetail.scope')}</h3>
              <p style={{ color: '#475569', lineHeight: 1.75, margin: 0 }}>{tender.description}</p>
            </div>

            {/* Requirements */}
            <div className="tap-card" style={{ marginBottom: 20, padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 14px' }}>{t('tenderDetail.eligibility')}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {tender.requirements.map(r => (
                  <div key={r} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <CheckCircle size={15} color="#ea580c" style={{ marginTop: 3, flexShrink: 0 }} />
                    <span style={{ color: '#334155', fontSize: '0.9rem', lineHeight: 1.5 }}>{r}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tender Documents */}
            <div className="tap-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 6px' }}>{t('tenderDetail.documents')}</h3>
              <p style={{ fontSize: '0.86rem', color: '#64748b', margin: '0 0 16px' }}>
                {t('tenderDetail.documentsText')}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {tender.documents.map(doc => {
                  const isDownloading = downloading === doc;
                  return (
                    <div
                      key={doc}
                      onClick={async () => {
                        if (isDownloading) return;
                        setDownloading(doc);
                        await new Promise(r => setTimeout(r, 600));
                        downloadDocument(tender, doc);
                        setDownloading(null);
                      }}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '12px 16px', borderRadius: 10,
                        background: '#f8fafc', border: '1px solid #e2e8f0',
                        cursor: 'pointer', transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <FileText size={18} color="#ea580c" />
                        <div>
                          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a' }}>{doc}</div>
                          <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{t('tenderDetail.pdfDocument')}</div>
                        </div>
                      </div>
                      <div style={{ color: '#ea580c' }}>
                        {isDownloading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={16} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Bid Action Card */}
          <div style={{ position: 'sticky', top: 90 }}>
            <div className="tap-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 6px' }}>{t('tenderDetail.submitBid')}</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 18px', lineHeight: 1.6 }}>
                {t('tenderDetail.submitBidText')}
              </p>

              <div style={{
                padding: 14,
                borderRadius: 10,
                background: isClosed ? '#f8fafc' : days <= 7 ? '#fef2f2' : '#fff7ed',
                border: `1px solid ${isClosed ? '#cbd5e1' : days <= 7 ? '#fecaca' : '#fed7aa'}`,
                marginBottom: 18
              }}>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700, marginBottom: 2 }}>
                  {t('tenderDetail.deadline')}
                </div>
                <div style={{ fontWeight: 800, color: isClosed ? '#64748b' : days <= 7 ? '#dc2626' : '#c2410c', fontSize: '1rem' }}>
                  {formatDate(tender.deadline)}
                </div>
                <div style={{ fontSize: '0.78rem', color: isClosed ? '#dc2626' : days <= 7 ? '#dc2626' : '#ea580c', marginTop: 2, fontWeight: isClosed ? 600 : 400 }}>
                  {isClosed ? t('tenderDetail.deadlinePassed', 'Submission window closed') : days > 0 ? t('tenderDetail.daysRemaining', { count: days }) : t('tenderDetail.closingToday')}
                </div>
              </div>

              {isClosed ? (
                <button 
                  className="tap-submit-btn" 
                  style={{ width: '100%', marginBottom: 12, background: '#94a3b8', cursor: 'not-allowed', boxShadow: 'none' }} 
                  disabled
                >
                  <Lock size={15} /> {t('tenderDetail.biddingClosed', 'Bidding Closed')}
                </button>
              ) : (
                <button 
                  className="tap-submit-btn" 
                  style={{ width: '100%', marginBottom: 12 }} 
                  onClick={() => setStep('submit')}
                >
                  {t('tenderDetail.submitProposal')} <ArrowRight size={15} />
                </button>
              )}

              <p style={{ fontSize: '0.76rem', color: '#94a3b8', textAlign: 'center', margin: 0 }}>
                {t('tenderDetail.lateNotice')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
