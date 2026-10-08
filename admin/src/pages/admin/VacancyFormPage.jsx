import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link, useLocation } from 'react-router-dom';
import { Save, AlertCircle, CheckCircle2, RefreshCw, Briefcase } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { vacanciesApi } from '../../services/vacanciesApi';
import { useTranslation } from 'react-i18next';

const initialForm = {
  title: '',
  department: 'Engineering',
  type: 'Full-time',
  genderPreference: 'any',
  location: '',
  imageUrl: '',
  salaryRange: '',
  requiredEducation: '',
  requiredExperience: '',
  description: '',
  deadline: '',
  status: 'draft',
};

export default function VacancyFormPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEditing = !!id;
  const isInternshipPath = location.pathname.startsWith('/internships');

  const [form, setForm] = useState(() => ({
    ...initialForm,
    type: isInternshipPath ? 'Internship' : location.state?.type || initialForm.type,
  }));
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const isInternshipForm = form.type === 'Internship';

  useEffect(() => {
    if (!isEditing) return;

    const fetchVacancy = async () => {
      try {
        setLoading(true);
        const response = await vacanciesApi.getVacancyById(id);
        const vacancy = response?.data ?? response;
        setForm({
          title: vacancy.title || '',
          department: vacancy.department || 'Engineering',
          type: vacancy.type || 'Full-time',
          genderPreference: vacancy.genderPreference || 'any',
          location: vacancy.location || '',
          imageUrl: vacancy.imageUrl || '',
          salaryRange: vacancy.salaryRange || '',
          requiredEducation: vacancy.requiredEducation || '',
          requiredExperience: vacancy.requiredExperience || '',
          description: vacancy.description || '',
          deadline: vacancy.deadline ? new Date(vacancy.deadline).toISOString().split('T')[0] : '',
          status: vacancy.status || 'draft',
        });
      } catch (err) {
        setError(err.message || 'Failed to load vacancy');
      } finally {
        setLoading(false);
      }
    };

    fetchVacancy();
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess(false);

      if (!form.title.trim()) throw new Error('Title is required');
      if (!form.description.trim()) throw new Error('Description is required');
      if (!form.deadline) throw new Error('Deadline is required');

      const payload = {
        title: form.title.trim(),
        department: form.department,
        type: form.type,
        genderPreference: form.genderPreference,
        location: form.location.trim(),
        imageUrl: form.imageUrl.trim(),
        salaryRange: form.salaryRange.trim(),
        requiredEducation: form.requiredEducation.trim(),
        requiredExperience: form.requiredExperience.trim(),
        description: form.description.trim(),
        deadline: form.deadline,
        status: form.status,
      };

      if (isEditing) {
        await vacanciesApi.updateVacancy(id, payload);
      } else {
        await vacanciesApi.createVacancy(payload);
      }

      setSuccess(true);
      setTimeout(() => navigate(isInternshipForm ? '/internships' : '/vacancies'), 1200);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: isEditing ? t('admin.form.edit', 'EDIT') : t('admin.form.create', 'CREATE'), className: 'badge-orange' }}
          title={isInternshipForm ? (isEditing ? 'Edit Internship' : 'Create Internship') : (isEditing ? 'Edit Vacancy' : 'Create Vacancy')}
          subtitle={isInternshipForm ? 'Create or update an internship programme' : isEditing ? 'Update the vacancy details' : 'Add a new job opening'}
        >
          <Link to={isInternshipForm ? '/internships' : '/vacancies'} className="btn btn-ghost btn-sm">← {t('admin.form.backToList', 'Back to List')}</Link>
        </PageHeader>

        {error && (
          <div className="alert alert-error mb-24">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success mb-24">
            <CheckCircle2 size={15} />
            <span>{isInternshipForm ? 'Internship' : 'Vacancy'} {isEditing ? 'updated' : 'created'} successfully! Redirecting...</span>
          </div>
        )}

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p style={{ color: '#94a3b8' }}>Loading vacancy...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="editor-card vacancy-editor-card">
              <div className="editor-heading">
                <div className="content-icon"><Briefcase size={19} /></div>
                <div><h2>{isInternshipForm ? 'Internship details' : 'Vacancy details'}</h2><p>{t('admin.form.manageInfo', 'Provide clear information so applicants can understand the opportunity.')}</p></div>
              </div>
              <div className="form-group full">
                <label htmlFor="title">{isInternshipForm ? 'Programme Title *' : 'Job Title *'}</label>
                <input id="title" name="title" value={form.title} onChange={handleChange} className="form-input" placeholder="Senior Frontend Developer" disabled={saving} />
              </div>

              <div className="form-grid">
                {!isInternshipForm && (
                  <div className="form-group">
                    <label htmlFor="department">Department</label>
                    <select id="department" name="department" value={form.department} onChange={handleChange} className="form-input" disabled={saving}>
                      <option value="Engineering">Engineering</option>
                      <option value="Product">Product</option>
                      <option value="Design">Design</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Operations">Operations</option>
                      <option value="Finance">Finance</option>
                      <option value="Human Resources">Human Resources</option>
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="type">{isInternshipForm ? 'Programme Type' : 'Employment Type'}</label>
                  <select id="type" name="type" value={form.type} onChange={handleChange} className="form-input" disabled={saving}>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    {isInternshipForm && <option value="Internship">Internship</option>}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="genderPreference">Target Gender Preference</label>
                  <select id="genderPreference" name="genderPreference" value={form.genderPreference} onChange={handleChange} className="form-input" disabled={saving}>
                    <option value="any">Any / No Preference</option>
                    <option value="female">Female Only (Diversity Hiring Target)</option>
                    <option value="male">Male Only</option>
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="location">Location</label>
                  <input id="location" name="location" value={form.location} onChange={handleChange} className="form-input" placeholder="Addis Ababa, Ethiopia" disabled={saving} />
                </div>

                <div className="form-group">
                  <label htmlFor="salaryRange">Salary Range</label>
                  <input id="salaryRange" name="salaryRange" value={form.salaryRange} onChange={handleChange} className="form-input" placeholder="ETB 40,000 - 80,000" disabled={saving} />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="requiredEducation">Required Education</label>
                  <input id="requiredEducation" name="requiredEducation" value={form.requiredEducation} onChange={handleChange} className="form-input" placeholder="Bachelor's degree in Computer Science" disabled={saving} />
                </div>

                <div className="form-group">
                  <label htmlFor="requiredExperience">Required Experience</label>
                  <input id="requiredExperience" name="requiredExperience" value={form.requiredExperience} onChange={handleChange} className="form-input" placeholder="2+ years" disabled={saving} />
                </div>
              </div>

              <div className="form-group full">
                <label htmlFor="description">{t('admin.form.description', 'Description')} *</label>
                <textarea id="description" name="description" value={form.description} onChange={handleChange} className="form-input" rows={7} placeholder="Describe the role and responsibilities" disabled={saving} />
              </div>

              <div className="form-group full">
                <label htmlFor="imageUrl">{t('admin.form.imageUrl', 'Opportunity Image')}</label>
                <input id="imageUrl" name="imageUrl" value={form.imageUrl} onChange={handleChange} className="form-input" placeholder="https://example.com/internship-image.jpg" disabled={saving} />
                {form.imageUrl && (
                  <div style={{ marginTop: '12px' }}>
                    <img 
                      src={form.imageUrl} 
                      alt="Preview" 
                      style={{ 
                        maxWidth: '200px', 
                        maxHeight: '150px', 
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                      }} 
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="deadline">Application Deadline *</label>
                  <input id="deadline" name="deadline" type="date" value={form.deadline} onChange={handleChange} className="form-input" disabled={saving} />
                </div>

                <div className="form-group">
                  <label htmlFor="status">{t('admin.form.status', 'Status')}</label>
                  <select id="status" name="status" value={form.status} onChange={handleChange} className="form-input" disabled={saving}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="editor-actions">
                <Link to={isInternshipForm ? '/internships' : '/vacancies'} className="btn btn-ghost">
                  {t('admin.form.cancel', 'Cancel')}
                </Link>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={15} />
                  {saving ? 'Saving...' : isEditing ? (isInternshipForm ? 'Update Internship' : 'Update Vacancy') : (isInternshipForm ? 'Create Internship' : 'Create Vacancy')}
                </button>
              </div>
          </form>
        )}
      </div>
    </div>
  );
}
