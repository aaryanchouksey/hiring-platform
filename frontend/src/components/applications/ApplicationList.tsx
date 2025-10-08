import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IApplication, ApplicationQueryParams, ApplicationStatus } from '../../types';
import { apiService } from '../../services/api';
import { useUser } from '../../contexts/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import SearchFilter from '../common/SearchFilter';
import Pagination from '../common/Pagination';
import StatusBadge from '../common/StatusBadge';

const ApplicationList: React.FC = () => {
  const { user, isAdmin, isCandidate } = useUser();
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  const itemsPerPage = 10;

  const fetchApplications = async (page = 1, search = '', filterParams = {}) => {
    try {
      setLoading(true);
      setError('');
      
      const params: ApplicationQueryParams = {
        page,
        limit: itemsPerPage,
        search: search || undefined,
        ...filterParams
      };

      // If candidate, only fetch their applications
      if (isCandidate && user) {
        params.candidateId = user._id;
      }

      const response = await apiService.getApplications(params);
      setApplications(response.data);
      setTotalPages(response.pagination.pages);
      setTotalItems(response.pagination.total);
      setCurrentPage(response.pagination.page);
    } catch (error) {
      console.error('Error fetching applications:', error);
      setError('Failed to load applications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications(currentPage, searchQuery, filters);
  }, [currentPage, searchQuery, filters, user]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters: Record<string, string>) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleStatusUpdate = async (applicationId: string, newStatus: ApplicationStatus) => {
    try {
      setUpdatingStatus(applicationId);
      await apiService.updateApplicationStatus(applicationId, { status: newStatus });
      
      // Update the application in the list
      setApplications(prev => 
        prev.map(app => 
          app._id === applicationId 
            ? { ...app, status: newStatus, updatedAt: new Date().toISOString() }
            : app
        )
      );
    } catch (error) {
      console.error('Error updating application status:', error);
      setError('Failed to update application status. Please try again.');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const filterOptions = [
    {
      label: 'Status',
      value: 'status',
      options: [
        { label: 'Applied', value: 'applied' },
        { label: 'Test Assigned', value: 'test-assigned' },
        { label: 'Interview Scheduled', value: 'interview-scheduled' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Selected', value: 'selected' }
      ]
    }
  ];

  if (loading && applications.length === 0) {
    return <LoadingSpinner text="Loading applications..." />;
  }

  return (
    <div className="application-list">
      <div className="page-header">
        <div className="header-content">
          <h1>{isAdmin ? 'All Applications' : 'My Applications'}</h1>
          <div className="header-stats">
            <span className="stat-item">
              Total: {totalItems}
            </span>
          </div>
        </div>
      </div>

      <SearchFilter
        searchValue={searchQuery}
        onSearchChange={handleSearch}
        filterOptions={filterOptions}
        onFilterChange={handleFilterChange}
        placeholder="Search applications by candidate name or job title..."
      />

      {error && (
        <ErrorMessage
          message={error}
          onRetry={() => fetchApplications(currentPage, searchQuery, filters)}
          showRetry={true}
        />
      )}

      {!error && (
        <>
          <div className="applications-table">
            <div className="table-header">
              <div className="table-row header-row">
                {isAdmin && <div className="table-cell">Candidate</div>}
                <div className="table-cell">Job Title</div>
                <div className="table-cell">Status</div>
                <div className="table-cell">Applied Date</div>
                <div className="table-cell">Last Updated</div>
                <div className="table-cell">Actions</div>
              </div>
            </div>

            <div className="table-body">
              {applications.map((application) => (
                <div key={application._id} className="table-row">
                  {isAdmin && (
                    <div className="table-cell candidate-cell">
                      <div className="candidate-info">
                        <span className="candidate-name">
                          {application.candidate?.name || 'Unknown'}
                        </span>
                        <span className="candidate-email">
                          {application.candidate?.email}
                        </span>
                      </div>
                    </div>
                  )}
                  
                  <div className="table-cell job-cell">
                    <div className="job-info">
                      <Link to={`/jobs/${application.jobId}`} className="job-title">
                        {application.job?.title || 'Job Title'}
                      </Link>
                      <span className="job-meta">
                        {application.job?.department} • {application.job?.location}
                      </span>
                    </div>
                  </div>
                  
                  <div className="table-cell status-cell">
                    <StatusBadge status={application.status} />
                  </div>
                  
                  <div className="table-cell date-cell">
                    {new Date(application.appliedAt).toLocaleDateString()}
                  </div>
                  
                  <div className="table-cell date-cell">
                    {new Date(application.updatedAt).toLocaleDateString()}
                  </div>
                  
                  <div className="table-cell actions-cell">
                    <div className="action-buttons">
                      <Link 
                        to={`/applications/${application._id}`}
                        className="btn btn-small btn-outline"
                      >
                        View Details
                      </Link>
                      
                      {isAdmin && (
                        <div className="status-update">
                          <select
                            value={application.status}
                            onChange={(e) => handleStatusUpdate(application._id, e.target.value as ApplicationStatus)}
                            disabled={updatingStatus === application._id}
                            className="status-select"
                          >
                            <option value="applied">Applied</option>
                            <option value="test-assigned">Test Assigned</option>
                            <option value="interview-scheduled">Interview Scheduled</option>
                            <option value="rejected">Rejected</option>
                            <option value="selected">Selected</option>
                          </select>
                          {updatingStatus === application._id && (
                            <div className="updating-indicator">
                              <LoadingSpinner size="small" />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {applications.length === 0 && !loading && (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No applications found</h3>
              <p>
                {isCandidate ? (
                  searchQuery || Object.values(filters).some(v => v) 
                    ? 'Try adjusting your search criteria'
                    : 'You haven\'t applied to any jobs yet'
                ) : (
                  searchQuery || Object.values(filters).some(v => v)
                    ? 'Try adjusting your search criteria'
                    : 'No applications have been submitted yet'
                )}
              </p>
              {isCandidate && (
                <Link to="/jobs" className="btn btn-primary">
                  Browse Available Jobs
                </Link>
              )}
            </div>
          )}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
          />
        </>
      )}

      {loading && applications.length > 0 && (
        <div className="loading-overlay">
          <LoadingSpinner size="small" />
        </div>
      )}
    </div>
  );
};

export default ApplicationList;