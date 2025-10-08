import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { IJob, IApplication } from '../../types';
import { apiService } from '../../services/api';
import { useUser } from '../../contexts/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin, isCandidate } = useUser();
  
  const [job, setJob] = useState<IJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [userApplications, setUserApplications] = useState<IApplication[]>([]);

  useEffect(() => {
    if (id) {
      fetchJobDetails();
      if (isCandidate && user) {
        checkApplicationStatus();
      }
    }
  }, [id, user, isCandidate]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const jobData = await apiService.getJobById(id!);
      setJob(jobData);
    } catch (error) {
      console.error('Error fetching job details:', error);
      setError('Failed to load job details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const checkApplicationStatus = async () => {
    try {
      if (user) {
        const applications = await apiService.getUserApplications(user._id);
        setUserApplications(applications);
        const applicationExists = applications.some(app => app.jobId === id);
        setHasApplied(applicationExists);
      }
    } catch (error) {
      console.error('Error checking application status:', error);
    }
  };

  const handleApply = async () => {
    if (!user || !id) return;
    
    try {
      setApplying(true);
      await apiService.createApplication({
        candidateId: user._id,
        jobId: id
      });
      setHasApplied(true);
      // Refresh application status
      checkApplicationStatus();
    } catch (error) {
      console.error('Error applying to job:', error);
      setError('Failed to submit application. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
      return;
    }
    
    try {
      await apiService.deleteJob(id);
      navigate('/jobs');
    } catch (error) {
      console.error('Error deleting job:', error);
      setError('Failed to delete job. Please try again.');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading job details..." />;
  }

  if (error && !job) {
    return (
      <ErrorMessage
        message={error}
        onRetry={fetchJobDetails}
        showRetry={true}
      />
    );
  }

  if (!job) {
    return (
      <div className="not-found">
        <h2>Job Not Found</h2>
        <p>The job you're looking for doesn't exist or has been removed.</p>
        <Link to="/jobs" className="btn btn-primary">
          Back to Jobs
        </Link>
      </div>
    );
  }

  const currentApplication = userApplications.find(app => app.jobId === id);

  return (
    <div className="job-details">
      <div className="breadcrumb">
        <Link to="/jobs">Jobs</Link> / {job.title}
      </div>

      <div className="job-header">
        <div className="job-title-section">
          <h1>{job.title}</h1>
          <div className="job-meta">
            <span className="job-department">{job.department}</span>
            <span className="job-location">📍 {job.location}</span>
            <span className="job-date">
              Posted: {new Date(job.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        
        <div className="job-actions">
          {isCandidate && (
            <>
              {!hasApplied ? (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="btn btn-primary apply-btn"
                >
                  {applying ? 'Applying...' : 'Apply Now'}
                </button>
              ) : (
                <div className="application-status">
                  <span className="applied-badge">✓ Applied</span>
                  {currentApplication && (
                    <span className="status-info">
                      Status: {currentApplication.status}
                    </span>
                  )}
                </div>
              )}
            </>
          )}
          
          {isAdmin && (
            <>
              <Link to={`/jobs/${job._id}/edit`} className="btn btn-secondary">
                Edit Job
              </Link>
              <button
                onClick={handleDelete}
                className="btn btn-danger"
              >
                Delete Job
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <ErrorMessage message={error} />
      )}

      <div className="job-content">
        <section className="job-description-section">
          <h2>Job Description</h2>
          <div className="job-description">
            <p>{job.description}</p>
          </div>
        </section>

        <section className="job-requirements-section">
          <h2>Requirements</h2>
          <ul className="requirements-list">
            {job.requirements.map((requirement, index) => (
              <li key={index}>{requirement}</li>
            ))}
          </ul>
        </section>

        <section className="job-details-section">
          <h2>Job Information</h2>
          <div className="job-info-grid">
            <div className="info-item">
              <label>Department:</label>
              <span>{job.department}</span>
            </div>
            <div className="info-item">
              <label>Location:</label>
              <span>{job.location}</span>
            </div>
            <div className="info-item">
              <label>Posted Date:</label>
              <span>{new Date(job.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="info-item">
              <label>Last Updated:</label>
              <span>{new Date(job.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </section>

        {isAdmin && (
          <section className="admin-actions-section">
            <h2>Administrative Actions</h2>
            <div className="admin-actions">
              <Link to={`/jobs/${job._id}/applications`} className="btn btn-outline">
                View Applications
              </Link>
              <Link to={`/tests/create?jobId=${job._id}`} className="btn btn-outline">
                Create Test for Job
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default JobDetails;