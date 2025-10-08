import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IJob, CreateJobRequest } from '../../types';
import { apiService } from '../../services/api';
import { useUser } from '../../contexts/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const JobForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useUser();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<CreateJobRequest>({
    title: '',
    department: '',
    location: '',
    description: '',
    requirements: [''],
    createdBy: user?._id || ''
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditing && id) {
      fetchJobForEdit();
    }
  }, [isEditing, id]);

  const fetchJobForEdit = async () => {
    try {
      setLoading(true);
      const job = await apiService.getJobById(id!);
      setFormData({
        title: job.title,
        department: job.department,
        location: job.location,
        description: job.description,
        requirements: job.requirements.length > 0 ? job.requirements : [''],
        createdBy: job.createdBy
      });
    } catch (error) {
      console.error('Error fetching job for edit:', error);
      setError('Failed to load job details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateJobRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRequirementChange = (index: number, value: string) => {
    const newRequirements = [...formData.requirements];
    newRequirements[index] = value;
    setFormData(prev => ({
      ...prev,
      requirements: newRequirements
    }));
  };

  const addRequirement = () => {
    setFormData(prev => ({
      ...prev,
      requirements: [...prev.requirements, '']
    }));
  };

  const removeRequirement = (index: number) => {
    if (formData.requirements.length > 1) {
      setFormData(prev => ({
        ...prev,
        requirements: prev.requirements.filter((_, i) => i !== index)
      }));
    }
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      setError('Job title is required');
      return false;
    }
    if (!formData.department.trim()) {
      setError('Department is required');
      return false;
    }
    if (!formData.location.trim()) {
      setError('Location is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Job description is required');
      return false;
    }
    if (formData.requirements.every(req => !req.trim())) {
      setError('At least one requirement is needed');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setSubmitting(true);
    setError('');

    try {
      // Filter out empty requirements
      const cleanedData = {
        ...formData,
        requirements: formData.requirements.filter(req => req.trim() !== '')
      };

      if (isEditing && id) {
        await apiService.updateJob(id, cleanedData);
      } else {
        await apiService.createJob(cleanedData);
      }

      navigate('/jobs');
    } catch (error) {
      console.error('Error saving job:', error);
      setError(`Failed to ${isEditing ? 'update' : 'create'} job. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  const departmentOptions = [
    'Engineering',
    'Marketing', 
    'Sales',
    'HR',
    'Finance',
    'Operations',
    'Product',
    'Design'
  ];

  const locationOptions = [
    'Remote',
    'New York, NY',
    'San Francisco, CA',
    'Los Angeles, CA',
    'Chicago, IL',
    'Austin, TX',
    'Seattle, WA',
    'Boston, MA',
    'London, UK',
    'Berlin, Germany'
  ];

  if (loading) {
    return <LoadingSpinner text="Loading job details..." />;
  }

  return (
    <div className="job-form">
      <div className="form-header">
        <h1>{isEditing ? 'Edit Job' : 'Create New Job'}</h1>
        <p>
          {isEditing 
            ? 'Update the job details and requirements'
            : 'Fill out the form below to post a new job opening'
          }
        </p>
      </div>

      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleSubmit} className="job-form-content">
        <div className="form-section">
          <h2>Basic Information</h2>
          
          <div className="form-group">
            <label htmlFor="title">Job Title *</label>
            <input
              type="text"
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="e.g. Senior Software Engineer"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="department">Department *</label>
              <select
                id="department"
                value={formData.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                required
              >
                <option value="">Select Department</option>
                {departmentOptions.map(dept => (
                  <option key={dept} value={dept.toLowerCase()}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="location">Location *</label>
              <select
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                required
              >
                <option value="">Select Location</option>
                {locationOptions.map(loc => (
                  <option key={loc} value={loc.toLowerCase().replace(/[^a-z0-9]/g, '-')}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Job Description</h2>
          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe the role, responsibilities, and what makes this position exciting..."
              rows={8}
              required
            />
          </div>
        </div>

        <div className="form-section">
          <h2>Requirements</h2>
          <p className="section-description">
            List the key qualifications and skills needed for this position
          </p>
          
          {formData.requirements.map((requirement, index) => (
            <div key={index} className="requirement-input-group">
              <div className="form-group">
                <label htmlFor={`requirement-${index}`}>
                  Requirement {index + 1}
                </label>
                <div className="input-with-action">
                  <input
                    type="text"
                    id={`requirement-${index}`}
                    value={requirement}
                    onChange={(e) => handleRequirementChange(index, e.target.value)}
                    placeholder="e.g. Bachelor's degree in Computer Science or equivalent experience"
                  />
                  {formData.requirements.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRequirement(index)}
                      className="btn btn-danger btn-small"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          <button
            type="button"
            onClick={addRequirement}
            className="btn btn-outline add-requirement-btn"
          >
            + Add Another Requirement
          </button>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/jobs')}
            className="btn btn-secondary"
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting 
              ? (isEditing ? 'Updating...' : 'Creating...') 
              : (isEditing ? 'Update Job' : 'Create Job')
            }
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobForm;