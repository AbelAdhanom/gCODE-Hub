import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Clock, User, Calendar, CheckCircle, Phone, Mail, MapPin, Star, FileText, Target, Lightbulb, Users, Award } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { isNetworkError } from '../../services/publicApi';
import { formatDate } from '../../utils';
import './ConsultationDetailPage.css';

export default function ConsultationDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [relatedConsultations, setRelatedConsultations] = useState([]);

  useEffect(() => {
    const loadConsultation = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await publicApi.getConsultation(id);
        setConsultation(data);
        
        // Load related consultations
        const allConsultations = await publicApi.getConsultations();
        const related = allConsultations
          .filter(c => c.id !== id && c.category === data.category)
          .slice(0, 3);
        setRelatedConsultations(related);
      } catch (err) {
        if (!isNetworkError(err)) {
          setError(err.message || t('consultationDetail.loadError'));
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) loadConsultation();
  }, [id, t]);

  if (loading) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '100px 0' }}>
          <div className="spinner" />
          <p style={{ color: '#64748b', marginTop: 16 }}>{t('consultationDetail.loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !consultation) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ fontSize: '4rem', marginBottom: 20 }}>🔍</div>
          <h1 style={{ fontSize: '2rem', marginBottom: 12, color: '#1f2937' }}>{t('consultationDetail.notFound')}</h1>
          <p style={{ color: '#64748b', marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>
            {error || t('consultationDetail.notFoundText')}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/services?cat=consultations"
              className="btn btn-primary"
              style={{ textDecoration: 'none' }}
            >
              {t('consultationDetail.browse')}
            </Link>
            <button
              onClick={() => navigate(-1)}
              className="btn btn-ghost"
              style={{ textDecoration: 'none' }}
            >
              {t('consultationDetail.goBack')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const benefits = [
    { icon: Target, title: t('consultationDetail.benefits.personalized'), description: t('consultationDetail.benefits.personalizedText') },
    { icon: Lightbulb, title: t('consultationDetail.benefits.expert'), description: t('consultationDetail.benefits.expertText') },
    { icon: Users, title: t('consultationDetail.benefits.collaborative'), description: t('consultationDetail.benefits.collaborativeText') },
    { icon: Award, title: t('consultationDetail.benefits.results'), description: t('consultationDetail.benefits.resultsText') },
  ];

  const getStatusClass = (status) => {
    const classes = {
      'new': 'status-new',
      'contacted': 'status-contacted',
      'in_progress': 'status-in_progress',
      'closed_won': 'status-closed_won',
      'closed_lost': 'status-closed_lost',
    };
    return classes[status] || '';
  };

  return (
    <div className="consultation-detail-page">
      <div className="page-container">
        {/* Back Navigation */}
        <Link
          to="/services?cat=consultations"
          className="btn btn-ghost btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 24 }}
        >
          <ArrowLeft size={15} /> {t('consultationDetail.back')}
        </Link>

        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Header Section */}
          <div style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              <span className="badge badge-slate">{consultation.category || t('consultationFlow.defaultCategory')}</span>
              <span className="badge badge-teal">{consultation.duration || t('consultationFlow.defaultDuration')}</span>
              {consultation.status && (
                <span className={`consultation-status-badge ${getStatusClass(consultation.status)}`}>
                  {t(`myConsultations.status.${consultation.status}`, { defaultValue: consultation.status.replace('_', ' ') }).toUpperCase()}
                </span>
              )}
            </div>
            
            <h1 className="page-title" style={{ textAlign: 'left', marginBottom: 12 }}>
              {consultation.title}
            </h1>
            <p className="page-subtitle" style={{ marginLeft: 0, maxWidth: 800 }}>
              {consultation.description}
            </p>
          </div>

          <div className="consultation-detail-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 380px', gap: 32, alignItems: 'start' }}>
            {/* Main Content */}
            <div>
              {/* Description Section */}
              <div className="card" style={{ padding: 32, marginBottom: 24 }}>
                <h2 style={{ color: '#030359', marginBottom: 16, fontSize: '1.5rem' }}>{t('consultationDetail.about')}</h2>
                <p style={{ color: '#475569', lineHeight: 1.8, fontSize: '1.05rem' }}>
                  {consultation.description || t('consultationDetail.descriptionFallback')}
                </p>
              </div>

              {/* Benefits Section */}
              <div className="card" style={{ padding: 32, marginBottom: 24 }}>
                <h2 style={{ color: '#030359', marginBottom: 24, fontSize: '1.5rem' }}>{t('consultationDetail.benefitsTitle')}</h2>
                <div style={{ display: 'grid', gap: 20 }}>
                  {benefits.map((benefit, index) => (
                    <div key={index} className="benefit-card" style={{ display: 'flex', gap: 16, alignItems: 'start' }}>
                      <div style={{ 
                        flex: '0 0 auto', 
                        width: 48, 
                        height: 48, 
                        borderRadius: 12, 
                        background: 'linear-gradient(135deg, #f27c22 0%, #f59e0b 100%)',
                        display: 'grid',
                        placeItems: 'center',
                        color: 'white'
                      }}>
                        <benefit.icon size={24} />
                      </div>
                      <div>
                        <h3 style={{ color: '#1f2937', marginBottom: 4, fontSize: '1.1rem' }}>{benefit.title}</h3>
                        <p style={{ color: '#64748b', lineHeight: 1.6, fontSize: '0.95rem' }}>{benefit.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Consultant Information */}
              <div className="card" style={{ padding: 32, marginBottom: 24 }}>
                <h2 style={{ color: '#030359', marginBottom: 20, fontSize: '1.5rem' }}>{t('consultationDetail.consultant')}</h2>
                <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 20 }}>
                  <div className="consultant-avatar">
                    {consultation.consultant?.charAt(0) || 'G'}
                  </div>
                  <div>
                    <h3 style={{ color: '#1f2937', marginBottom: 4, fontSize: '1.2rem' }}>
                      {consultation.consultant || t('consultationDetail.advisoryTeam')}
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '0.95rem' }}>{t('consultationDetail.expertConsultant')}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#64748b' }}>
                    <Star size={16} color="#f27c22" fill="#f27c22" />
                    <span>{t('consultationDetail.rating')}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#64748b' }}>
                    <Users size={16} />
                    <span>{t('consultationDetail.consultationsCount')}</span>
                  </div>
                </div>
              </div>

              {/* Related Consultations */}
              {relatedConsultations.length > 0 && (
                <div className="card" style={{ padding: 32 }}>
                  <h2 style={{ color: '#030359', marginBottom: 20, fontSize: '1.5rem' }}>{t('consultationDetail.related')}</h2>
                  <div style={{ display: 'grid', gap: 16 }}>
                    {relatedConsultations.map(related => (
                      <Link
                        key={related.id}
                        to={`/consultations/${related.id}`}
                        className="related-consultation-item"
                        style={{ 
                          textDecoration: 'none', 
                          display: 'flex', 
                          gap: 16, 
                          padding: 16, 
                          borderRadius: 12, 
                          background: '#f8fafc',
                          border: '1px solid transparent'
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <h3 style={{ color: '#1f2937', marginBottom: 4, fontSize: '1.1rem' }}>{related.title}</h3>
                          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: 8 }}>{related.category}</p>
                          <span className="badge badge-slate" style={{ fontSize: '0.8rem' }}>{related.duration}</span>
                        </div>
                        <div style={{ display: 'grid', placeItems: 'center' }}>
                          <ArrowLeft size={20} style={{ transform: 'rotate(-90deg)', color: '#f27c22' }} />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside>
              {/* Booking Card */}
              <div className="card booking-sidebar" style={{ padding: 28, position: 'sticky', top: 100, marginBottom: 24 }}>
                <h3 style={{ color: '#030359', marginBottom: 20, fontSize: '1.3rem' }}>{t('consultationDetail.book')}</h3>
                
                <div style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Clock size={20} color="#f27c22" />
                    <div>
                      <span style={{ display: 'block', fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>{t('consultationFlow.duration')}</span>
                      <strong style={{ color: '#1f2937' }}>{consultation.duration || t('consultationFlow.defaultDuration')}</strong>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <User size={20} color="#f27c22" />
                    <div>
                      <span style={{ display: 'block', fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>{t('consultationDetail.format')}</span>
                      <strong style={{ color: '#1f2937' }}>{t('consultationDetail.oneOnOne')}</strong>
                    </div>
                  </div>

                  {consultation.preferredDate && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Calendar size={20} color="#f27c22" />
                      <div>
                        <span style={{ display: 'block', fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>{t('consultationDetail.availableFrom')}</span>
                        <strong style={{ color: '#1f2937' }}>{formatDate(consultation.preferredDate)}</strong>
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  to={`/consultations/${consultation.id}/apply`}
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
                >
                  {t('consultationDetail.apply')}
                </Link>
                
                <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                  {t('consultationDetail.cancellation')}
                </p>
              </div>

              {/* Contact Information */}
              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ color: '#030359', marginBottom: 16, fontSize: '1.1rem' }}>{t('consultationDetail.needHelp')}</h3>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#64748b' }}>
                    <Phone size={16} />
                    <span style={{ fontSize: '0.9rem' }}>+251 911 234 567</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#64748b' }}>
                    <Mail size={16} />
                    <span style={{ fontSize: '0.9rem' }}>consultations@gcodehub.com</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#64748b' }}>
                    <MapPin size={16} />
                    <span style={{ fontSize: '0.9rem' }}>Addis Ababa, Ethiopia</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}