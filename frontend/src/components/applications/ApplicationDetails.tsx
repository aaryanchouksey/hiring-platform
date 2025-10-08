import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { IApplication, ApplicationStatus } from '../../types';
import { apiService } from '../../services/api';
import { useUser } from '../../contexts/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import StatusBadge from '../common/StatusBadge';

const ApplicationDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useUser();
  
  const [application, setApplication] = useState<IApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (id) {
      fetchApplicationDetails();
    }
  }, [id]);

  const fetchApplicationDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const applicationData = await apiService.getApplicationById(id!);
      setApplication(applicationData);
    } catch (error) {
      console.error('Error fetching application details:', error);
      setError('Failed to load application details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: ApplicationStatus) => {
    if (!application) return;
    
    try {
      setUpdatingStatus(true);
      await apiService.updateApplicationStatus(application._id, { status: newStatus });
      setApplication(prev => prev ? {
        ...prev,
        status: newStatus,
        updatedAt: new Date().toISOString()
      } : null);
    } catch (error) {
      console.error('Error updating application status:', error);
      setError('Failed to update application status. Please try again.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusTimeline = (status: ApplicationStatus) => {
    const steps = [
      { key: 'applied', label: 'Applied', completed: true },
      { key: 'test-assigned', label: 'Test Assigned', completed: false },
      { key: 'interview-scheduled', label: 'Interview Scheduled', completed: false },
      { key: 'rejected', label: 'Rejected', completed: false },
      { key: 'selected', label: 'Selected', completed: false }
    ];

    const statusOrder = ['applied', 'test-assigned', 'interview-scheduled'];
    const currentIndex = statusOrder.indexOf(status);

    if (status === 'rejected' || status === 'selected') {
      // Mark steps up to current as completed, then mark final status
      return steps.map(step => ({
        ...step,
        completed: statusOrder.indexOf(step.key) <= Math.max(0, currentIndex) || step.key === status,
        current: step.key === status
      }));
    }

    return steps.map(step => ({
      ...step,
      completed: statusOrder.indexOf(step.key) <= currentIndex,
      current: step.key === status
    }));
  };

  if (loading) {
    return <LoadingSpinner text="Loading application details..." />;
  }

  if (error && !application) {
    return (
      <ErrorMessage
        message={error}
        onRetry={fetchApplicationDetails}
        showRetry={true}
      />
    );
  }

  if (!application) {
    return (
      <div className="not-found">
        <h2>Application Not Found</h2>
        <p>The application you're looking for doesn't exist or has been removed.</p>
        <Link to="/applications" className="btn btn-primary">
          Back to Applications
        </Link>
      </div>
    );
  }

  const timeline = getStatusTimeline(application.status);

  return (
    <div className="application-details">
      <div className="breadcrumb">
        <Link to="/applications">Applications</Link> / Application Details
      </div>

      <div className="application-header">
        <div className="header-info">
          <h1>Application Details</h1>
          <div className="application-meta">
            <span className="application-id">
              ID: {application._id}
            </span>
          </div>
        </div>
        
        <div className="header-actions">
          <StatusBadge status={application.status} />
          {isAdmin && (
            <div className="status-update-section">
              <label htmlFor="status-select">Update Status:</label>
              <select
                id="status-select"
                value={application.status}
                onChange={(e) => handleStatusUpdate(e.target.value as ApplicationStatus)}
                disabled={updatingStatus}
                className="status-select"
              >
                <option value="applied">Applied</option>
                <option value="test-assigned">Test Assigned</option>
                <option value="interview-scheduled">Interview Scheduled</option>
                <option value="rejected">Rejected</option>
                <option value="selected">Selected</option>
              </select>
              {updatingStatus && <LoadingSpinner size="small" />}
            </div>
          )}
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="application-content">
        <section className="candidate-section">
          <h2>Candidate Information</h2>
          <div className="candidate-card">
            <div className="candidate-details">
              <div className="detail-item">
                <label>Name:</label>
                <span>{application.candidate?.name || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <label>Email:</label>
                <span>{application.candidate?.email || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <label>Role:</label>
                <span className="role-badge">
                  {application.candidate?.role || 'candidate'}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="job-section">
          <h2>Job Information</h2>
          <div className="job-card">
            <div className="job-header">
              <h3>
                <Link to={`/jobs/${application.jobId}`}>
                  {application.job?.title || 'Job Title'}
                </Link>
              </h3>
              <div className="job-meta">
                <span>{application.job?.department}</span>
                <span>{application.job?.location}</span>
              </div>
            </div>
            <div className="job-description">
              <p>{application.job?.description?.substring(0, 200)}...</p>
            </div>
          </div>
        </section>

        <section className="status-timeline-section">
          <h2>Application Progress</h2>
          <div className="status-timeline">
            {timeline.map((step, index) => (
              <div 
                key={step.key}
                className={`timeline-step ${step.completed ? 'completed' : ''} ${step.current ? 'current' : ''}`}
              >
                <div className="step-indicator">
                  {step.completed && !step.current && '✓'}
                  {step.current && <div className="current-dot"></div>}
                  {!step.completed && !step.current && <div className="empty-dot"></div>}
                </div>
                <div className="step-content">
                  <div className="step-label">{step.label}</div>
                  {step.current && (
                    <div className="step-description">Current Status</div>
                  )}
                </div>
                {index < timeline.length - 1 && (
                  <div className={`step-connector ${step.completed ? 'completed' : ''}`}></div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="application-timeline-section">
          <h2>Application History</h2>
          <div className="timeline-events">
            <div className="timeline-event">
              <div className="event-date">
                {new Date(application.appliedAt).toLocaleDateString()}
              </div>
              <div className="event-content">
                <h4>Application Submitted</h4>
                <p>Candidate submitted application for this position</p>
              </div>
            </div>
            
            <div className="timeline-event">
              <div className="event-date">
                {new Date(application.updatedAt).toLocaleDateString()}
              </div>
              <div className="event-content">
                <h4>Status Updated</h4>
                <p>Application status changed to: <StatusBadge status={application.status} /></p>
              </div>
            </div>
          </div>
        </section>

        {isAdmin && (
          <section className="admin-actions-section">
            <h2>Administrative Actions</h2>
            <div className="admin-actions">
              <button className="btn btn-outline">
                Send Email to Candidate
              </button>
              <button className="btn btn-outline">
                Schedule Interview
              </button>
              <button className="btn btn-outline">
                Assign Test
              </button>
              <Link 
                to={`/applications/${application._id}/evaluation`}
                className="btn btn-secondary"
              >
                Create Evaluation
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ApplicationDetails;