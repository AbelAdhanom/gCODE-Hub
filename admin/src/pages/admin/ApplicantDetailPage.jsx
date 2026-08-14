import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';

export default function ApplicantDetailPage() {
  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'DETAILS', className: 'badge-orange' }}
          title="Applicant Details"
          subtitle="View applicant information and status"
        >
          <Link to="/vacancies" className="btn btn-ghost btn-sm">← Back</Link>
        </PageHeader>
        <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
          <p>Applicant details coming soon...</p>
        </div>
      </div>
    </div>
  );
}
