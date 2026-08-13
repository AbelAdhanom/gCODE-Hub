import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tendersApi } from '../../services/tendersApi';
import {
  ArrowLeft, Users, Mail, Phone, Building2, FileText,
  Calendar, Search, Download, ChevronDown
} from 'lucide-react';

export default function TenderProposalsPage() {
  const { tenderId } = useParams();
  const navigate = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [tenderTitle, setTenderTitle] = useState('');
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchProposals();
  }, [tenderId]);

  const fetchProposals = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await tendersApi.getProposalsByTender(tenderId);
      const data = res.data || res;
      setProposals(data.proposals || []);
      setTotal(data.total || 0);
      if (data.proposals?.length > 0) {
        setTenderTitle(data.proposals[0]?.tender?.title || '');
      } else {
        // Fetch tender info separately
        try {
          const tenderRes = await tendersApi.getTenderById(tenderId);
          setTenderTitle(tenderRes?.data?.title || '');
        } catch {}
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filtered = proposals.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.user?.fullName?.toLowerCase().includes(q) ||
      p.user?.email?.toLowerCase().includes(q) ||
      p.notes?.toLowerCase().includes(q)
    );
  });

  const parseNotes = (notes) => {
    if (!notes) return {};
    const result = {};
    notes.split('|').forEach((part) => {
      const [key, ...rest] = part.split(':');
      if (key && rest.length) {
        result[key.trim()] = rest.join(':').trim();
      }
    });
    return result;
  };

  return (
    <div style={{ padding: '32px 24px', minHeight: '100vh', background: 'var(--bg-base, #0d0b1e)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button
          onClick={() => navigate('/admin/tenders')}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            color: '#94a3b8', padding: '8px 14px', borderRadius: 8, cursor: 'pointer',
            fontSize: '0.85rem', fontWeight: 500,
          }}
        >
          <ArrowLeft size={16} /> Back to Tenders
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={20} color="#a78bfa" />
            </div>
            <h1 style={{ fontFamily: 'var(--font-display, sans-serif)', fontSize: '1.6rem', color: '#ffffff', margin: 0 }}>
              Tender Proposals
            </h1>
          </div>
          {tenderTitle && (
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0, paddingLeft: 50 }}>
              {tenderTitle}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
            borderRadius: 10, padding: '8px 14px',
          }}>
            <Users size={18} color="#a78bfa" />
            <span style={{ color: '#a78bfa', fontWeight: 700, fontSize: '1.1rem' }}>{total}</span>
            <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>proposals</span>
          </div>
        </div>
      </div>

      {/* Search bar */}
      <div style={{
        position: 'relative', marginBottom: 24, maxWidth: 480,
      }}>
        <Search size={16} color="#64748b" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type="text"
          placeholder="Search by name, email, or notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '10px 14px 10px 40px', borderRadius: 10,
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: '#ffffff', fontSize: '0.88rem', outline: 'none',
          }}
        />
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
          <div style={{ width: 48, height: 48, border: '3px solid rgba(124,58,237,0.3)', borderTopColor: '#8b5cf6', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
          Loading proposals…
        </div>
      ) : error ? (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '20px 24px', color: '#fca5a5' }}>
          Error: {error}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(124,58,237,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <FileText size={36} color="#7c3aed" />
          </div>
          <h3 style={{ color: '#a78bfa', fontFamily: 'var(--font-display)', marginBottom: 8, fontSize: '1.3rem' }}>
            {search ? 'No proposals match your search' : 'No proposals yet'}
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            {search ? 'Try clearing the search filter.' : 'Proposals submitted by vendors will appear here.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map((proposal, idx) => {
            const notes = parseNotes(proposal.notes);
            const isExpanded = expandedId === proposal.id;
            const companyName = notes['Company'] || proposal.user?.fullName || 'Unknown Vendor';
            const contactName = notes['Contact'] || proposal.user?.profile?.firstName || '';
            const phone = notes['Phone'] || proposal.user?.profile?.phone || '';
            const submittedAt = proposal.submittedAt
              ? new Date(proposal.submittedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
              : '—';

            return (
              <div
                key={proposal.id}
                style={{
                  background: 'rgba(26,21,53,0.9)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 14, overflow: 'hidden',
                  transition: 'border-color 0.2s ease',
                  borderLeftWidth: 4,
                  borderLeftColor: isExpanded ? '#8b5cf6' : 'rgba(124,58,237,0.3)',
                }}
              >
                {/* Proposal row header */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : proposal.id)}
                  style={{
                    padding: '18px 24px', display: 'flex', alignItems: 'center',
                    justifyContent: 'space-between', cursor: 'pointer', gap: 16,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    {/* Avatar */}
                    <div style={{
                      width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                      background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1rem', fontWeight: 700, color: 'white',
                    }}>
                      {companyName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                        <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.95rem' }}>
                          {companyName}
                        </span>
                        <span style={{
                          fontSize: '0.7rem', padding: '2px 8px', borderRadius: 100,
                          background: 'rgba(124,58,237,0.2)', color: '#c4b5fd',
                          border: '1px solid rgba(124,58,237,0.3)',
                        }}>
                          #{idx + 1}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Mail size={12} /> {proposal.user?.email || '—'}
                        </span>
                        {phone && (
                          <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Phone size={12} /> {phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Calendar size={13} /> {submittedAt}
                    </span>
                    <ChevronDown
                      size={18}
                      color="#64748b"
                      style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
                    />
                  </div>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div style={{
                    padding: '0 24px 24px',
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                    paddingTop: 20,
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                      {[
                        { icon: Building2, label: 'Company / Organisation', value: notes['Company'] || '—' },
                        { icon: Users, label: 'Primary Contact', value: contactName || '—' },
                        { icon: Phone, label: 'Phone', value: phone || '—' },
                        { icon: Mail, label: 'Email', value: proposal.user?.email || '—' },
                      ].map(({ icon: Icon, label, value }) => (
                        <div key={label} style={{
                          padding: '14px 16px', background: 'rgba(255,255,255,0.03)',
                          borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                            <Icon size={13} color="#8b5cf6" />
                            <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b' }}>
                              {label}
                            </span>
                          </div>
                          <p style={{ fontSize: '0.88rem', color: '#e2e8f0', fontWeight: 500, margin: 0 }}>{value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Notes / Additional comments */}
                    {proposal.notes && (
                      <div style={{ marginTop: 16, padding: '14px 16px', background: 'rgba(124,58,237,0.06)', borderRadius: 10, border: '1px solid rgba(124,58,237,0.15)' }}>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', marginBottom: 8 }}>
                          Full Submission Notes
                        </p>
                        <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.7, margin: 0, wordBreak: 'break-word' }}>
                          {proposal.notes}
                        </p>
                      </div>
                    )}

                    {/* Proposal document */}
                    {proposal.proposalUrl && (
                      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ padding: '10px 16px', background: 'rgba(14,165,233,0.1)', borderRadius: 8, border: '1px solid rgba(14,165,233,0.25)', display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Download size={14} color="#38bdf8" />
                          <span style={{ fontSize: '0.85rem', color: '#7dd3fc' }}>
                            {proposal.proposalUrl}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
