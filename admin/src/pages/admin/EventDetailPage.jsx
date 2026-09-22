import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Edit3, MapPin, Users, Image as ImageIcon } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { eventsApi } from '../../services/eventsApi';

const unwrapOne = (r) => r?.data?.data ?? r?.data ?? r;

const normalizeEvent = (data) => ({
  id: data.id ?? data._id,
  title: data.title ?? data.name ?? '',
  description: data.description ?? data.summary ?? '',
  date: data.startsAt ?? data.date ?? data.startDate ?? '',
  endDate: data.endsAt ?? data.endDate ?? '',
  location: data.location ?? data.venue ?? '',
  status: data.isPublished ? 'published' : (data.status === 'cancelled' ? 'cancelled' : 'draft'),
  image: data.image ?? data.imageUrl ?? '',
  capacity: data.capacity ?? null,
});

const statusClass = { published: 'badge-green', draft: 'badge-slate', cancelled: 'badge-red' };

export default function EventDetailPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    eventsApi.getById(id)
      .then((r) => {
        const normalized = normalizeEvent(unwrapOne(r));
        setItem(normalized);
      })
      .catch((e) => setError(e.message || 'Unable to load event.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="admin-page admin-content-page">
        <div className="page-container">
          <div className="admin-empty-state">
            <div className="spinner" />
            <p>Loading event details…</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-page admin-content-page">
        <div className="page-container">
          <PageHeader badge={{ label: 'EVENT DETAILS', className: 'badge-orange' }} title="Event Details">
            <Link to="/events" className="btn btn-ghost">
              <ArrowLeft size={16} /> Back to Events
            </Link>
          </PageHeader>
          <div className="admin-alert admin-alert--error">{error}</div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="admin-page admin-content-page">
        <div className="page-container">
          <PageHeader badge={{ label: 'EVENT DETAILS', className: 'badge-orange' }} title="Event Details">
            <Link to="/events" className="btn btn-ghost">
              <ArrowLeft size={16} /> Back to Events
            </Link>
          </PageHeader>
          <div className="admin-empty-state">
            <CalendarDays size={34} />
            <h3>Event not found</h3>
            <p>The requested event could not be found.</p>
            <Link to="/events" className="btn btn-primary">View All Events</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page admin-content-page">
      <div className="page-container">
        <PageHeader badge={{ label: 'EVENT DETAILS', className: 'badge-orange' }} title="Event Details">
          <Link to="/events" className="btn btn-ghost">
            <ArrowLeft size={16} /> Back to Events
          </Link>
          {item && (
            <Link to={`/events/${id}/edit`} className="btn btn-primary">
              <Edit3 size={16} /> Edit Event
            </Link>
          )}
        </PageHeader>

        <article className="detail-card">
          <div className="detail-header">
            <span className={`badge ${statusClass[item.status] || 'badge-slate'}`}>
              {item.status?.toUpperCase() || 'DRAFT'}
            </span>
            {item.image && (
              <div style={{ 
                width: '100%', 
                maxHeight: '400px', 
                marginTop: '20px', 
                borderRadius: '8px', 
                overflow: 'hidden',
                background: '#f1f5f9'
              }}>
                <img 
                  src={item.image} 
                  alt={item.title}
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover',
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>

          <h1>{item.title || 'Untitled Event'}</h1>

          <div className="detail-meta">
            <span>
              <CalendarDays size={16} />
              {item.date ? new Date(item.date).toLocaleString(undefined, { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }) : 'Date not set'}
            </span>
            {item.endDate && (
              <span>
                <CalendarDays size={16} />
                Ends: {new Date(item.endDate).toLocaleString(undefined, { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            )}
            <span>
              <MapPin size={16} />
              {item.location || 'Location not set'}
            </span>
            {item.capacity && (
              <span>
                <Users size={16} />
                Capacity: {item.capacity}
              </span>
            )}
          </div>

          <div className="detail-content">
            <h3>Description</h3>
            <p>{item.description || 'No description provided.'}</p>
          </div>

          <div className="detail-actions">
            <Link to="/events" className="btn btn-ghost">
              <ArrowLeft size={16} /> Back to Events
            </Link>
            <Link to={`/events/${id}/edit`} className="btn btn-primary">
              <Edit3 size={16} /> Edit Event
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
