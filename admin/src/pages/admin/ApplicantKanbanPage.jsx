import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';

export default function ApplicantKanbanPage() {
  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'TRACKING', className: 'badge-orange' }}
          title="Applicant Tracking"
          subtitle="Manage applicant workflow and status"
        >
          <Link to="/vacancies" className="btn btn-ghost btn-sm">← Back</Link>
        </PageHeader>
        <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
          <p>Kanban board coming soon...</p>
        </div>
      </div>
    </div>
  );
}
