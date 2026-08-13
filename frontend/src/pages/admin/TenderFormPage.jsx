import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tendersApi } from '../../services/tendersApi';
import '../../styles/vacancy-form.css';
import { ChevronDown } from 'lucide-react';

export default function TenderFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    estimatedDuration: '',
    location: '',
    tags: [],
    deadline: '',
    status: 'draft',
  });

  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    // Load tender if editing
    if (isEditing) {
      loadTender();
    }
  }, [isEditing, id]);

  const loadTender = async () => {
    setLoading(true);
    try {
      const response = await tendersApi.getTenderById(id);
      const tender = response.data;
      setFormData({
        title: tender.title,
        description: tender.description || '',
        budget: tender.budget || '',
        estimatedDuration: tender.estimatedDuration || '',
        location: tender.location || '',
        tags: tender.tags || [],
        deadline: tender.deadline ? new Date(tender.deadline).toISOString().split('T')[0] : '',
        status: tender.status,
      });
    } catch (err) {
      setError(`Failed to load tender: ${err.message}`);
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
        await tendersApi.updateTender(id, formData);
      } else {
        await tendersApi.createTender(formData);
      }
      navigate('/admin/tenders');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vacancy-form-page">
      <div className="form-container">
        <h1>{isEditing ? 'Edit Tender' : 'Create New Tender'}</h1>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="vacancy-form">
          {/* Basic Information */}
          <fieldset className="form-section">
            <legend>Basic Information</legend>

            <div className="form-group">
              <label htmlFor="title">Tender Title *</label>
              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Construction of Office Building"
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Tender Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the tender, requirements, scope of work, and deliverables..."
                rows={8}
                className="form-textarea"
              />
            </div>
          </fieldset>

          {/* Tender Details */}
          <fieldset className="form-section">
            <legend>Tender Details</legend>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="budget">Budget Estimate</label>
                <input
                  id="budget"
                  type="text"
                  name="budget"
                  value={formData.budget}
                  onChange={handleInputChange}
                  placeholder="e.g., 500,000 ETB"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="estimatedDuration">Estimated Duration</label>
                <input
                  id="estimatedDuration"
                  type="text"
                  name="estimatedDuration"
                  value={formData.estimatedDuration}
                  onChange={handleInputChange}
                  placeholder="e.g., 6 months"
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-row">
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

              <div className="form-group">
                <label htmlFor="deadline">Submission Deadline</label>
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

          {/* Tags */}
          <fieldset className="form-section">
            <legend>Tags</legend>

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
                <label htmlFor="status">Tender Status</label>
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
              onClick={() => navigate('/admin/tenders')}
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
              {loading ? 'Saving...' : isEditing ? 'Update Tender' : 'Create Tender'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
