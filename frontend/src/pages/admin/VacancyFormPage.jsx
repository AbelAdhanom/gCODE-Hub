import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vacanciesApi } from '../../services/vacanciesApi';
import '../../styles/vacancy-form.css';
import { ChevronDown } from 'lucide-react';

export default function VacancyFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    type: 'full-time',
    requiredEducation: '',
    requiredExperience: '',
    salaryRange: '',
    location: '',
    tags: [],
    categoryId: '',
    deadline: '',
    status: 'draft',
  });

  const [tagInput, setTagInput] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // Load categories
    fetchCategories();

    // Load vacancy if editing
    if (isEditing) {
      loadVacancy();
    }
  }, [isEditing, id]);

  const fetchCategories = async () => {
    try {
      // TODO: Replace with actual API call when categories endpoint is available
      setCategories([
        { id: '1', name: 'Software Development' },
        { id: '2', name: 'Business & Management' },
        { id: '3', name: 'Design & Marketing' },
        { id: '4', name: 'Sales & Customer Service' },
        { id: '5', name: 'Education & Training' },
      ]);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const loadVacancy = async () => {
    setLoading(true);
    try {
      const response = await vacanciesApi.getVacancyById(id);
      const vacancy = response.data;
      setFormData({
        title: vacancy.title,
        description: vacancy.description || '',
        department: vacancy.department || '',
        type: vacancy.type || 'full-time',
        requiredEducation: vacancy.requiredEducation || '',
        requiredExperience: vacancy.requiredExperience || '',
        salaryRange: vacancy.salaryRange || '',
        location: vacancy.location || '',
        tags: vacancy.tags || [],
        categoryId: vacancy.categoryId || '',
        deadline: vacancy.deadline ? new Date(vacancy.deadline).toISOString().split('T')[0] : '',
        status: vacancy.status,
      });
    } catch (err) {
      setError(`Failed to load vacancy: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditing) {
        await vacanciesApi.updateVacancy(id, formData);
      } else {
        await vacanciesApi.createVacancy(formData);
      }
      navigate('/admin/vacancies');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vacancy-form-page">
      <div className="form-container">
        <h1>{isEditing ? 'Edit Vacancy' : 'Create New Vacancy'}</h1>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="vacancy-form">
          {/* Basic Information */}
          <fieldset className="form-section">
            <legend>Basic Information</legend>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Job Title *</label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Senior Software Engineer"
                  required
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="type">Employment Type *</label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="form-select"
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Job Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the role, responsibilities, and expectations..."
                rows={6}
                className="form-textarea"
              />
            </div>
          </fieldset>

          {/* Job Details */}
          <fieldset className="form-section">
            <legend>Job Details</legend>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="department">Department</label>
                <input
                  id="department"
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  placeholder="e.g., Engineering, Sales"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g., Addis Ababa, Ethiopia"
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="requiredEducation">Required Education</label>
                <input
                  id="requiredEducation"
                  type="text"
                  name="requiredEducation"
                  value={formData.requiredEducation}
                  onChange={handleInputChange}
                  placeholder="e.g., Bachelor's degree in Computer Science"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="requiredExperience">Required Experience</label>
                <input
                  id="requiredExperience"
                  type="text"
                  name="requiredExperience"
                  value={formData.requiredExperience}
                  onChange={handleInputChange}
                  placeholder="e.g., 5+ years in software development"
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="salaryRange">Salary Range</label>
                <input
                  id="salaryRange"
                  type="text"
                  name="salaryRange"
                  value={formData.salaryRange}
                  onChange={handleInputChange}
                  placeholder="e.g., 50,000 - 80,000 ETB/month"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="deadline">Application Deadline</label>
                <input
                  id="deadline"
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleInputChange}
                  className="form-input"
                />
              </div>
            </div>
          </fieldset>

          {/* Categorization */}
          <fieldset className="form-section">
            <legend>Categorization</legend>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="categoryId">Category</label>
                <div className="select-wrapper">
                  <select
                    id="categoryId"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={20} className="select-icon" />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="tags">Tags</label>
              <div className="tags-input-wrapper">
                <input
                  id="tags"
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  placeholder="Type tag and press Enter..."
                  className="form-input"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="btn-add-tag"
                >
                  Add
                </button>
              </div>

              {formData.tags.length > 0 && (
                <div className="tags-list">
                  {formData.tags.map((tag) => (
                    <div key={tag} className="tag-badge">
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="tag-remove"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </fieldset>

          {/* Status */}
          {isEditing && (
            <fieldset className="form-section">
              <legend>Status</legend>

              <div className="form-group">
                <label htmlFor="status">Vacancy Status</label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="form-select"
                >
                  <option value="draft">Draft (Not Published)</option>
                  <option value="published">Published</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </fieldset>
          )}

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/admin/vacancies')}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : isEditing ? 'Update Vacancy' : 'Create Vacancy'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
