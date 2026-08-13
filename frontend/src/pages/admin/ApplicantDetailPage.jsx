import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { applicantsApi } from '../../services/applicantsApi';
import { vacanciesApi } from '../../services/vacanciesApi';
import '../../styles/applicant-detail.css';
import { ArrowLeft, Mail, Phone, MapPin, Download, Star, MessageSquare, Calendar, Trash2 } from 'lucide-react';

export default function ApplicantDetailPage() {
  const { vacancyId, applicantId } = useParams();
  const navigate = useNavigate();

  const [applicant, setApplicant] = useState(null);
  const [vacancy, setVacancy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rating, setRating] = useState(0);
  const [newNote, setNewNote] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [newStage, setNewStage] = useState('');
  const [updating, setUpdating] = useState(false);

  const stages = ['applied', 'shortlisted', 'interviewed', 'offered', 'rejected', 'hired'];

  useEffect(() => {
    loadData();
  }, [vacancyId, applicantId]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [applicantRes, vacancyRes] = await Promise.all([
        applicantsApi.getApplicantById(vacancyId, applicantId),
        vacanciesApi.getVacancyById(vacancyId),
      ]);
      setApplicant(applicantRes.data);
      setVacancy(vacancyRes.data);
      setRating(applicantRes.data.rating || 0);
      setNewStage(applicantRes.data.pipelineStage || 'applied');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRating = async (newRating) => {
    setUpdating(true);
    try {
      const res = await applicantsApi.updateRating(vacancyId, applicantId, newRating);
      setApplicant(res.data);
      setRating(newRating);
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setUpdating(true);
    try {
      const res = await applicantsApi.addNote(vacancyId, applicantId, newNote);
      setApplicant(res.data);
      setNewNote('');
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleScheduleInterview = async () => {
    if (!interviewDate) return;
    setUpdating(true);
    try {
      const res = await applicantsApi.scheduleInterview(vacancyId, applicantId, interviewDate);
      setApplicant(res.data);
      setInterviewDate('');
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateStage = async () => {
    if (newStage === applicant.pipelineStage) return;
    setUpdating(true);
    try {
      const res = await applicantsApi.updatePipelineStage(vacancyId, applicantId, newStage);
      setApplicant(res.data);
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this applicant?')) return;
    setUpdating(true);
    try {
      await applicantsApi.deleteApplicant(vacancyId, applicantId);
      navigate(`/admin/vacancies/${vacancyId}/applicants`);
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="applicant-detail-loading">Loading applicant details...</div>;
  if (error) return <div className="applicant-detail-error">{error}</div>;
  if (!applicant) return <div className="applicant-detail-error">Applicant not found</div>;

  return (
    <div className="applicant-detail-page">
      <button
        className="btn-back"
        onClick={() => navigate(`/admin/vacancies/${vacancyId}/applicants`)}
      >
        <ArrowLeft size={18} /> Back to Applicants
      </button>

      <div className="detail-container">
        {/* Left Column - Applicant Info */}
        <div className="detail-main">
          <div className="applicant-header">
            <div className="applicant-avatar">
              {applicant.user?.profile?.avatarUrl ? (
                <img src={applicant.user.profile.avatarUrl} alt="Avatar" />
              ) : (
                <div className="avatar-placeholder">
                  {(applicant.user?.fullName || 'A').charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="applicant-info">
              <h1>{applicant.user?.fullName || 'Unknown'}</h1>
              <p className="position">{vacancy?.title}</p>

              <div className="contact-info">
                <a href={`mailto:${applicant.user?.email}`} className="contact-link">
                  <Mail size={16} /> {applicant.user?.email}
                </a>
                {applicant.user?.profile?.phone && (
                  <a href={`tel:${applicant.user.profile.phone}`} className="contact-link">
                    <Phone size={16} /> {applicant.user.profile.phone}
                  </a>
                )}
              </div>

              <div className="status-badges">
                <span className={`badge status-${applicant.status}`}>
                  {applicant.status?.replace('_', ' ').toUpperCase()}
                </span>
                <span className={`badge stage-${applicant.pipelineStage}`}>
                  {applicant.pipelineStage?.charAt(0).toUpperCase() + applicant.pipelineStage?.slice(1)}
                </span>
              </div>
            </div>

            <button
              className="btn-delete-applicant"
              onClick={handleDelete}
              disabled={updating}
            >
              <Trash2 size={18} /> Delete
            </button>
          </div>

          {/* Application Details */}
          <div className="section">
            <h2>Application Details</h2>
            <div className="details-grid">
              <div className="detail-item">
                <span className="label">Applied</span>
                <span className="value">
                  {new Date(applicant.appliedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className="detail-item">
                <span className="label">Last Updated</span>
                <span className="value">
                  {new Date(applicant.updatedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className="detail-item">
                <span className="label">Status Changed</span>
                <span className="value">
                  {new Date(applicant.statusChangedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>

            {applicant.cvUrl && (
              <div className="cv-section">
                <a href={applicant.cvUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  <Download size={16} /> Download CV
                </a>
              </div>
            )}

            {applicant.coverLetter && (
              <div className="cover-letter">
                <h3>Cover Letter</h3>
                <p>{applicant.coverLetter}</p>
              </div>
            )}
          </div>

          {/* Interviews */}
          {applicant.interviewDates && applicant.interviewDates.length > 0 && (
            <div className="section">
              <h2>Scheduled Interviews</h2>
              <div className="interviews-list">
                {applicant.interviewDates.map((date, idx) => (
                  <div key={idx} className="interview-item">
                    <Calendar size={16} />
                    <span>{new Date(date).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {applicant.notes && (
            <div className="section">
              <h2>Notes</h2>
              <div className="notes-content">
                {applicant.notes.split('---').map((note, idx) => (
                  <div key={idx} className="note-item">
                    {note.trim()}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Actions */}
        <div className="detail-sidebar">
          {/* Pipeline Stage */}
          <div className="action-section">
            <h3>Pipeline Stage</h3>
            <select
              value={newStage}
              onChange={(e) => setNewStage(e.target.value)}
              className="form-select"
            >
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {stage.charAt(0).toUpperCase() + stage.slice(1)}
                </option>
              ))}
            </select>
            <button
              className="btn btn-primary btn-full"
              onClick={handleUpdateStage}
              disabled={updating || newStage === applicant.pipelineStage}
            >
              Update Stage
            </button>
          </div>

          {/* Rating */}
          <div className="action-section">
            <h3>Rating</h3>
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  className={`star ${star <= rating ? 'active' : ''}`}
                  onClick={() => handleUpdateRating(star)}
                  disabled={updating}
                >
                  <Star size={24} />
                </button>
              ))}
            </div>
            <p className="rating-text">{rating > 0 ? `${rating} out of 5` : 'No rating'}</p>
          </div>

          {/* Schedule Interview */}
          <div className="action-section">
            <h3>Schedule Interview</h3>
            <input
              type="datetime-local"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              className="form-input"
            />
            <button
              className="btn btn-primary btn-full"
              onClick={handleScheduleInterview}
              disabled={updating || !interviewDate}
            >
              Schedule Interview
            </button>
          </div>

          {/* Add Note */}
          <div className="action-section">
            <h3>Add Note</h3>
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Write a note..."
              className="form-textarea"
              rows={4}
            />
            <button
              className="btn btn-primary btn-full"
              onClick={handleAddNote}
              disabled={updating || !newNote.trim()}
            >
              <MessageSquare size={16} /> Add Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
