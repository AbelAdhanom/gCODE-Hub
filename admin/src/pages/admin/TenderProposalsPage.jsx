import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, Calendar, Download, AlertCircle, RefreshCw, ArrowLeft } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { tendersApi } from '../../services/tendersApi';
import { formatDateTime, formatDate } from '../../utils';

export default function TenderProposalsPage() {
  const { t } = useTranslation();
  const { tenderId } = useParams();
  const [tender, setTender] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProposal, setSelectedProposal] = useState(null);

  useEffect(() => {
    loadProposals();
  }, [tenderId]);

  const loadProposals = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load tender details and proposals
      const [tenderRes, proposalsRes] = await Promise.all([
        tendersApi.getTenderById(tenderId).catch(() => null),
        tendersApi.getProposalsByTender(tenderId),
      ]);

      if (tenderRes) {
        setTender(tenderRes.data || tenderRes);
      }

      // Extract proposals from nested response structure
      const proposalData = proposalsRes.data?.proposals || proposalsRes.data || proposalsRes || [];
      const formatted = Array.isArray(proposalData) ? proposalData : [];
      setProposals(formatted);
      setSelectedProposal((prev) => prev && formatted.some(item => item.id === prev.id) ? prev : (formatted[0] ?? null));
    } catch (err) {
      console.error('Error loading proposals:', err);
      setError(err.message || 'Failed to load proposals');
    } finally {
      setLoading(false);
    }
  };

  const exportProposalsCsv = () => {
    const rows = proposals;
    const header = ['Bidder', 'Email', 'Company', 'Contact', 'Phone', 'Submitted At', 'Proposal URL'];
    const csv = [
      header.join(','),
      ...rows.map((item) => [
        `"${(item.user?.fullName || item.user?.email || '').replace(/"/g, '""')}"`,
        `"${(item.user?.email || '').replace(/"/g, '""')}"`,
        `"${(item.company || item.user?.profile?.firstName || '').replace(/"/g, '""')}"`,
        `"${(item.contact || item.user?.profile?.lastName || '').replace(/"/g, '""')}"`,
        `"${(item.user?.profile?.phone || '').replace(/"/g, '""')}"`,
        `"${(item.submittedAt || '').replace(/"/g, '""')}"`,
        `"${(item.proposalUrl || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(tender?.title || 'tender-bidders').replace(/\s+/g, '-').toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAwardWinner = async () => {
    if (!selectedProposal) return;

    const winnerName = selectedProposal.user?.fullName || selectedProposal.user?.email || 'Selected bidder';
    const confirmed = window.confirm(`Award this tender to ${winnerName}? This will mark the tender as awarded.`);
    if (!confirmed) return;

    try {
      await tendersApi.awardTender(tenderId, {
        userId: selectedProposal.user?.id,
        winnerName,
        awardedAt: new Date().toISOString(),
      });

      setTender((prev) => ({ ...prev, status: 'awarded' }));
      alert('Tender awarded successfully.');
    } catch (err) {
      alert(err.message || 'Failed to award tender');
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: t('admin.tenders.biddersBadge'), className: 'badge-orange' }}
          title={tender ? t('admin.tenders.biddersForTitle', { title: tender.title }) : t('admin.tenders.tenderBidders')}
          subtitle={t('admin.tenders.biddersSubtitle', { count: proposals.length })}
        >
          <button className="btn btn-primary btn-sm" onClick={exportProposalsCsv} disabled={!proposals.length}>
            {t('admin.tenders.exportCsv')}
          </button>
          <Link to="/tenders" className="btn btn-ghost btn-sm">← {t('admin.tenders.backToTenders')}</Link>
        </PageHeader>

        {error && (
          <div className="alert alert-error mb-24">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p>{t('admin.tenders.loadingProposals')}</p>
          </div>
        ) : proposals.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20 }}>
            {/* Proposals List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {proposals.map(proposal => {
                const isSelected = selectedProposal?.id === proposal.id;
                return (
                  <div
                    key={proposal.id}
                    className="card proposal-card"
                    onClick={() => setSelectedProposal(proposal)}
                    style={{
                      padding: 20,
                      cursor: 'pointer',
                      border: isSelected ? '2px solid #030359' : '1px solid #e2e8f0',
                      background: isSelected ? '#f8fafc' : 'white',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ color: '#1e293b', marginBottom: 4, fontWeight: 600 }}>
                          {proposal.user?.fullName || proposal.user?.email || 'Unknown'}
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 8 }}>
                          {proposal.user?.email}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                          <Calendar size={12} style={{ display: 'inline', marginRight: 4 }} />
                          {t('admin.tenders.submittedDate')} {formatDateTime(proposal.submittedAt)}
                        </p>
                      </div>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: 4,
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        background: '#d1fae5',
                        color: '#065f46',
                      }}>
                        {t('admin.tenders.statusReceived')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Proposal Details Panel */}
            <div>
              {selectedProposal ? (
                <div className="card" style={{ padding: 20, position: 'sticky', top: 20 }}>
                  <h3 style={{ color: '#1e293b', marginBottom: 16, fontWeight: 600 }}>
                    {t('admin.tenders.submissionDetails')}
                  </h3>

                  <div className="detail-item">
                    <label>{t('admin.tenders.contactPerson')}</label>
                    <p>{selectedProposal.user?.fullName || 'N/A'}</p>
                  </div>

                  <div className="detail-item">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={14} />
                      {t('admin.tenders.email')}
                    </label>
                    <p>
                      <a href={`mailto:${selectedProposal.user?.email}`} style={{ color: '#030359', textDecoration: 'none' }}>
                        {selectedProposal.user?.email}
                      </a>
                    </p>
                  </div>

                  {selectedProposal.user?.profile?.phone && (
                    <div className="detail-item">
                      <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Phone size={14} />
                        {t('admin.tenders.phone')}
                      </label>
                      <p>
                        <a href={`tel:${selectedProposal.user.profile.phone}`} style={{ color: '#030359', textDecoration: 'none' }}>
                          {selectedProposal.user.profile.phone}
                        </a>
                      </p>
                    </div>
                  )}

                  {(selectedProposal.company || selectedProposal.contact || selectedProposal.user?.profile?.firstName || selectedProposal.user?.profile?.lastName) && (
                    <>
                      {selectedProposal.company && (
                        <div className="detail-item">
                          <label>{t('admin.tenders.company')}</label>
                          <p>{selectedProposal.company}</p>
                        </div>
                      )}

                      {(selectedProposal.contact || selectedProposal.user?.profile?.firstName || selectedProposal.user?.profile?.lastName) && (
                        <div className="detail-item">
                          <label>{t('admin.tenders.contact')}</label>
                          <p>{selectedProposal.contact || `${selectedProposal.user?.profile?.firstName || ''} ${selectedProposal.user?.profile?.lastName || ''}`.trim() || 'N/A'}</p>
                        </div>
                      )}
                    </>
                  )}

                  {(selectedProposal.experience || selectedProposal.notes) && (
                    <div className="detail-item">
                      <label>{t('admin.tenders.experienceNotes')}</label>
                      <p style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>
                        {selectedProposal.experience || selectedProposal.notes || 'N/A'}
                      </p>
                    </div>
                  )}

                  <div className="detail-item">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={14} />
                      {t('admin.tenders.submittedDateLabel')}
                    </label>
                    <p>{formatDate(selectedProposal.submittedAt)}</p>
                  </div>

                  {selectedProposal.proposalUrl && (
                    <div className="detail-item">
                      <a 
                        href={selectedProposal.proposalUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}
                      >
                        <Download size={14} />
                        {t('admin.tenders.downloadProposal')}
                      </a>
                    </div>
                  )}

                  <div className="detail-item" style={{ marginTop: 12 }}>
                    <button
                      className="btn btn-primary"
                      onClick={handleAwardWinner}
                      disabled={!selectedProposal?.user?.id || tender?.status === 'awarded'}
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      {tender?.status === 'awarded' ? t('admin.tenders.tenderAwarded') : t('admin.tenders.awardBidder')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card" style={{ padding: 20, textAlign: 'center', color: '#94a3b8' }}>
                  <p>{t('admin.tenders.selectProposal')}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <p>{t('admin.tenders.noProposals')}</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .alert {
          padding: 12px 16px;
          border-radius: 6px;
          display: flex;
          gap: 12px;
          align-items: center;
          font-size: 0.9rem;
          margin-bottom: 24px;
        }
        .alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }
        .mb-24 {
          margin-bottom: 24px;
        }
        .card {
          background: white;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        .proposal-card:hover {
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        .detail-item {
          margin-bottom: 16px;
        }
        .detail-item label {
          font-weight: 500;
          color: #475569;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 4px;
        }
        .detail-item p {
          color: #1e293b;
          font-size: 0.9rem;
          margin: 0;
          word-break: break-word;
        }
        .btn {
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }
        .btn-primary {
          background: #030359;
          color: white;
        }
        .btn-primary:hover {
          background: #050047;
        }
        .btn-ghost {
          background: transparent;
          color: #030359;
          border: 1px solid #e2e8f0;
        }
        .btn-ghost:hover {
          background: #f1f5f9;
        }
      `}</style>
    </div>
  );
}
