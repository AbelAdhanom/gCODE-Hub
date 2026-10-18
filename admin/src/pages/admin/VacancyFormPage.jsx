import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link, useLocation } from 'react-router-dom';
import { Save, AlertCircle, CheckCircle2, RefreshCw, Briefcase, Trash2 } from 'lucide-react';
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
  const isInternshipState = Boolean(location.state?.isInternship || location.state?.from?.startsWith('/internships'));

  const [form, setForm] = useState(() => ({
    ...initialForm,
    type: (isInternshipPath || isInternshipState) ? 'Internship' : location.state?.type || initialForm.type,
    department: (isInternshipPath || isInternshipState) ? 'Internship' : initialForm.department,
  }));
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const isInternshipForm = isInternshipPath ||
    isInternshipState ||
    form.type?.toLowerCase() === 'internship' ||
    form.department?.toLowerCase() === 'internship';

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${form.title || (isInternshipForm ? 'this programme' : 'this vacancy')}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await vacanciesApi.deleteVacancy(id);
      navigate(isInternshipForm ? '/internships' : '/vacancies');
    } catch (err) {
      alert('Failed to delete: ' + (err.message || 'Unknown error'));
      setDeleting(false);
    }
  };

  useEffect(() => {
    if (!isEditing) return;

    const fetchVacancy = async () => {
      try {
        setLoading(true);
        const response = await vacanciesApi.getVacancyById(id);
        const vacancy = response?.data ?? response;
        const isIntern = isInternshipPath ||
          isInternshipState ||
          vacancy.type?.toLowerCase() === 'internship' ||
          vacancy.department?.toLowerCase() === 'internship';

        setForm({
          title: vacancy.title || '',
          department: isIntern ? 'Internship' : (vacancy.department || 'Engineering'),
          type: isIntern ? 'Internship' : (vacancy.type || 'Full-time'),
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
        setError(err.message || t('admin.form.somethingWrong', 'Something went wrong'));
      } finally {
        setLoading(false);
      }
    };

    fetchVacancy();
  }, [id, isEditing, isInternshipPath, isInternshipState]);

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

      if (!form.title.trim()) throw new Error(t('admin.form.titleRequired', 'Title is required'));
      if (!form.description.trim()) throw new Error(t('admin.form.descriptionRequired', 'Description is required'));
      if (!form.deadline) throw new Error(t('admin.form.deadlineRequired', 'Deadline is required'));

      const isTargetInternship = isInternshipForm ||
        form.type?.toLowerCase() === 'internship' ||
        form.department?.toLowerCase() === 'internship';

      const payload = {
        title: form.title.trim(),
        department: isTargetInternship ? 'Internship' : form.department,
        type: isTargetInternship ? 'Internship' : form.type,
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
      const redirectPath = isTargetInternship ? '/internships' : '/vacancies';
      setTimeout(() => navigate(redirectPath), 1000);
    } catch (err) {
      setError(err.message || t('admin.form.somethingWrong', 'Something went wrong'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: isEditing ? t('admin.form.edit', 'EDIT') : t('admin.form.create', 'CREATE'), className: 'badge-orange' }}
          title={isInternshipForm ? (isEditing ? t('admin.form.editInternship', 'Edit Internship') : t('admin.form.createInternship', 'Create Internship')) : (isEditing ? t('admin.form.editVacancy', 'Edit Vacancy') : t('admin.form.createVacancy', 'Create Vacancy'))}
          subtitle={isInternshipForm ? t('admin.form.createInternshipSubtitle', 'Create or update an internship programme') : isEditing ? t('admin.form.updateVacancySubtitle', 'Update the vacancy details') : t('admin.form.createVacancySubtitle', 'Add a new job opening')}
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
            <span>{isInternshipForm ? (isEditing ? t('admin.form.internshipUpdated', 'Internship updated successfully! Redirecting...') : t('admin.form.internshipCreated', 'Internship created successfully! Redirecting...')) : (isEditing ? t('admin.form.vacancyUpdated', 'Vacancy updated successfully! Redirecting...') : t('admin.form.vacancyCreated', 'Vacancy created successfully! Redirecting...'))}</span>
          </div>
        )}

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p style={{ color: '#94a3b8' }}>{t('admin.form.loadingVacancy', 'Loading vacancy...')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="editor-card vacancy-editor-card">
              <div className="editor-heading">
                <div className="content-icon"><Briefcase size={19} /></div>
                <div><h2>{isInternshipForm ? t('admin.form.internshipDetails', 'Internship details') : t('admin.form.vacancyDetails', 'Vacancy details')}</h2><p>{t('admin.form.provideInfo', 'Provide clear information so applicants can understand the opportunity.')}</p></div>
              </div>
              <div className="form-group full">
                <label htmlFor="title">{isInternshipForm ? t('admin.form.programmeTitle', 'Programme Title') : t('admin.form.jobTitle', 'Job Title')} *</label>
                <input id="title" name="title" value={form.title} onChange={handleChange} className="form-input" placeholder={t('admin.form.placeholders.jobTitle', 'Senior Frontend Developer')} disabled={saving} />
              </div>

              <div className="form-grid">
                {!isInternshipForm && (
                  <div className="form-group">
                    <label htmlFor="department">{t('admin.form.department', 'Department')}</label>
                    <select id="department" name="department" value={form.department} onChange={handleChange} className="form-input" disabled={saving}>
                      <option value="Engineering">{t('admin.form.departments.engineering', 'Engineering')}</option>
                      <option value="Product">{t('admin.form.departments.product', 'Product')}</option>
                      <option value="Design">{t('admin.form.departments.design', 'Design')}</option>
                      <option value="Marketing">{t('admin.form.departments.marketing', 'Marketing')}</option>
                      <option value="Operations">{t('admin.form.departments.operations', 'Operations')}</option>
                      <option value="Finance">{t('admin.form.departments.finance', 'Finance')}</option>
                      <option value="Human Resources">{t('admin.form.departments.humanResources', 'Human Resources')}</option>
                    </select>
                  </div>
                )}

                {!isInternshipForm && (
                  <div className="form-group">
                    <label htmlFor="type">{t('admin.form.employmentType', 'Employment Type')}</label>
                    <select id="type" name="type" value={form.type} onChange={handleChange} className="form-input" disabled={saving}>
                      <option value="Full-time">{t('admin.form.employmentTypes.fullTime', 'Full-time')}</option>
                      <option value="Part-time">{t('admin.form.employmentTypes.partTime', 'Part-time')}</option>
                      <option value="Contract">{t('admin.form.employmentTypes.contract', 'Contract')}</option>
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="genderPreference">{t('admin.form.targetGenderPreference', 'Target Gender Preference')}</label>
                  <select id="genderPreference" name="genderPreference" value={form.genderPreference} onChange={handleChange} className="form-input" disabled={saving}>
                    <option value="any">{t('admin.form.genderPreferences.any', 'Any / No Preference')}</option>
                    <option value="female">{t('admin.form.genderPreferences.female', 'Female Only (Diversity Hiring Target)')}</option>
                    <option value="male">{t('admin.form.genderPreferences.male', 'Male Only')}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="location">{t('admin.form.location', 'Location')}</label>
                  <input id="location" name="location" value={form.location} onChange={handleChange} className="form-input" placeholder={t('admin.form.placeholders.location', 'Addis Ababa, Ethiopia')} disabled={saving} />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="salaryRange">{isInternshipForm ? t('admin.form.stipendRange', 'Stipend Range (Optional)') : t('admin.form.salaryRange', 'Salary Range')}</label>
                  <input id="salaryRange" name="salaryRange" value={form.salaryRange} onChange={handleChange} className="form-input" placeholder={isInternshipForm ? 'ETB 10,000 - 20,000' : t('admin.form.placeholders.salaryRange', 'ETB 40,000 - 80,000')} disabled={saving} />
                </div>

                <div className="form-group">
                  <label htmlFor="requiredEducation">{t('admin.form.requiredEducation', 'Required Education')}</label>
                  <input id="requiredEducation" name="requiredEducation" value={form.requiredEducation} onChange={handleChange} className="form-input" placeholder={isInternshipForm ? t('admin.form.placeholders.internshipEducation', "Bachelor's degree or current student") : t('admin.form.placeholders.requiredEducation', "Bachelor's degree in Computer Science")} disabled={saving} />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group full">
                  <label htmlFor="requiredExperience">{t('admin.form.requiredExperience', 'Required Experience')}</label>
                  <input id="requiredExperience" name="requiredExperience" value={form.requiredExperience} onChange={handleChange} className="form-input" placeholder={isInternshipForm ? t('admin.form.placeholders.internshipExperience', 'Fresh Graduate / No prior experience required') : t('admin.form.placeholders.requiredExperience', '2+ years')} disabled={saving} />
                </div>
              </div>

              <div className="form-group full">
                <label htmlFor="description">{t('admin.form.description', 'Description')} *</label>
                <textarea id="description" name="description" value={form.description} onChange={handleChange} className="form-input" rows={7} placeholder={t('admin.form.placeholders.description', 'Describe the role and responsibilities')} disabled={saving} />
              </div>

              <div className="form-group full">
                <label htmlFor="imageUrl">{t('admin.form.opportunityImage', 'Opportunity Image')}</label>
                <input id="imageUrl" name="imageUrl" value={form.imageUrl} onChange={handleChange} className="form-input" placeholder={t('admin.form.placeholders.imageUrl', 'https://example.com/internship-image.jpg')} disabled={saving} />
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
                  <label htmlFor="deadline">{t('admin.form.applicationDeadline', 'Application Deadline')} *</label>
                  <input id="deadline" name="deadline" type="date" value={form.deadline} onChange={handleChange} className="form-input" disabled={saving} />
                </div>

                <div className="form-group">
                  <label htmlFor="status">{t('admin.form.status', 'Status')}</label>
                  <select id="status" name="status" value={form.status} onChange={handleChange} className="form-input" disabled={saving}>
                    <option value="draft">{t('admin.form.statuses.draft', 'Draft')}</option>
                    <option value="published">{t('admin.form.statuses.published', 'Published')}</option>
                    <option value="closed">{t('admin.form.statuses.closed', 'Closed')}</option>
                  </select>
                </div>
              </div>

              <div className="editor-actions">
                {isEditing && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ color: '#dc2626', marginRight: 'auto' }}
                    onClick={handleDelete}
                    disabled={deleting || saving}
                  >
                    <Trash2 size={15} />
                    {deleting ? 'Deleting…' : (isInternshipForm ? 'Delete Internship' : 'Delete Vacancy')}
                  </button>
                )}
                <Link to={isInternshipForm ? '/internships' : '/vacancies'} className="btn btn-ghost">
                  {t('admin.form.cancel', 'Cancel')}
                </Link>
                <button type="submit" className="btn btn-primary" disabled={saving || deleting}>
                  <Save size={15} />
                  {saving ? t('admin.form.saving', 'Saving...') : isEditing ? (isInternshipForm ? t('admin.form.updateInternship', 'Update Internship') : t('admin.form.updateVacancy', 'Update Vacancy')) : (isInternshipForm ? t('admin.form.createInternship', 'Create Internship') : t('admin.form.createVacancy', 'Create Vacancy'))}
                </button>
              </div>
          </form>
        )}
      </div>
    </div>
  );
}
