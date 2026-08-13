import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { applicantsApi } from '../../services/applicantsApi';
import '../../styles/applicant-kanban.css';
import { ChevronDown, Plus, Search } from 'lucide-react';

export default function ApplicantKanbanPage() {
  const { vacancyId } = useParams();
  const [applicants, setApplicants] = useState({
    applied: [],
    shortlisted: [],
    interviewed: [],
    offered: [],
    rejected: [],
    hired: [],
  });
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [draggedApplicant, setDraggedApplicant] = useState(null);

  const stages = ['applied', 'shortlisted', 'interviewed', 'offered', 'rejected', 'hired'];
  const stageLabels = {
    applied: 'Applied',
    shortlisted: 'Shortlisted',
    interviewed: 'Interviewed',
    offered: 'Offered',
    rejected: 'Rejected',
    hired: 'Hired',
  };

  useEffect(() => {
    fetchData();
  }, [vacancyId]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicantsApi.getApplicantsByVacancy(vacancyId, { limit: 1000 });
      const statsResponse = await applicantsApi.getPipelineStats(vacancyId);

      // Group applicants by pipeline stage
      const grouped = {
        applied: [],
        shortlisted: [],
        interviewed: [],
        offered: [],
        rejected: [],
        hired: [],
      };

      response.data.data.forEach((applicant) => {
        const stage = applicant.pipelineStage || 'applied';
        if (grouped[stage]) {
          grouped[stage].push(applicant);
        }
      });

      setApplicants(grouped);
      setStats(statsResponse.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (e, applicant, fromStage) => {
    setDraggedApplicant({ applicant, fromStage });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, toStage) => {
    e.preventDefault();
    if (!draggedApplicant || draggedApplicant.fromStage === toStage) {
      setDraggedApplicant(null);
      return;
    }

    try {
      await applicantsApi.updatePipelineStage(vacancyId, draggedApplicant.applicant.id, toStage);
      
      // Update local state
      setApplicants((prev) => {
        const updated = { ...prev };
        const index = updated[draggedApplicant.fromStage].indexOf(draggedApplicant.applicant);
        if (index > -1) {
          updated[draggedApplicant.fromStage].splice(index, 1);
        }
        updated[toStage].push(draggedApplicant.applicant);
        return updated;
      });
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setDraggedApplicant(null);
    }
  };

  const filteredApplicants = (stage) => {
    return applicants[stage].filter(
      (app) =>
        !search ||
        app.user?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        app.user?.email?.toLowerCase().includes(search.toLowerCase())
    );
  };

  if (loading) {
    return <div className="kanban-loading">Loading pipeline...</div>;
  }

  return (
    <div className="applicant-kanban-page">
      <div className="kanban-header">
        <h1>Applicant Pipeline</h1>
        <div className="kanban-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="kanban-board">
        {stages.map((stage) => (
          <div
            key={stage}
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage)}
          >
            <div className="column-header">
              <h2>{stageLabels[stage]}</h2>
              <span className="count-badge">{filteredApplicants(stage).length}</span>
            </div>

            <div className="column-cards">
              {filteredApplicants(stage).length === 0 ? (
                <div className="empty-column">No applicants</div>
              ) : (
                filteredApplicants(stage).map((applicant) => (
                  <div
                    key={applicant.id}
                    className="applicant-card"
                    draggable
                    onDragStart={(e) => handleDragStart(e, applicant, stage)}
                    onClick={() => window.location.href = `/admin/vacancies/${applicant.vacancyId || vacancyId}/applicants/${applicant.id}`}
                  >
                    <div className="card-header">
                      <h3>{applicant.user?.fullName || 'Unknown'}</h3>
                      {applicant.rating > 0 && (
                        <div className="rating-badge">⭐ {applicant.rating}/5</div>
                      )}
                    </div>

                    {applicant.vacancy?.title && (
                      <p style={{ fontSize: '0.78rem', color: '#a78bfa', fontWeight: 600, margin: '4px 0' }}>
                        💼 {applicant.vacancy.title}
                      </p>
                    )}

                    <p className="card-email">{applicant.user?.email}</p>

                    <div className="card-footer">
                      <span className="applied-date">
                        {new Date(applicant.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
