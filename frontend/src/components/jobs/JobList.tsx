import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IJob, JobQueryParams } from '../../types';
import { apiService } from '../../services/api';
import { useUser } from '../../contexts/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import SearchFilter from '../common/SearchFilter';
import Pagination from '../common/Pagination';

const JobList: React.FC = () => {
  const { isAdmin } = useUser();
  const [jobs, setJobs] = useState<IJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const itemsPerPage = 10;

  const fetchJobs = async (page = 1, search = '', filterParams = {}) => {
    try {
      setLoading(true);
      setError('');
      
      const params: JobQueryParams = {
        page,
        limit: itemsPerPage,
        search: search || undefined,
        ...filterParams
      };

      const response = await apiService.getJobs(params);
      setJobs(response.data);
      setTotalPages(response.pagination.pages);
      setTotalItems(response.pagination.total);
      setCurrentPage(response.pagination.page);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setError('Failed to load jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(currentPage, searchQuery, filters);
  }, [currentPage, searchQuery, filters]);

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

  const filterOptions = [
    {
      label: 'Department',
      value: 'department',
      options: [
        { label: 'Engineering', value: 'engineering' },
        { label: 'Marketing', value: 'marketing' },
        { label: 'Sales', value: 'sales' },
        { label: 'HR', value: 'hr' },
        { label: 'Finance', value: 'finance' }
      ]
    },
    {
      label: 'Location',
      value: 'location',
      options: [
        { label: 'Remote', value: 'remote' },
        { label: 'New York', value: 'new-york' },
        { label: 'San Francisco', value: 'san-francisco' },
        { label: 'London', value: 'london' },
        { label: 'Berlin', value: 'berlin' }
      ]
    }
  ];

  if (loading && jobs.length === 0) {
    return <LoadingSpinner text="Loading jobs..." />;
  }

  return (
    <div className="job-list">
      <div className="page-header">
        <div className="header-content">
          <h1>Jobs</h1>
          {isAdmin && (
            <Link to="/jobs/create" className="btn btn-primary">
              Create New Job
            </Link>
          )}
        </div>
      </div>

      <SearchFilter
        searchValue={searchQuery}
        onSearchChange={handleSearch}
        filterOptions={filterOptions}
        onFilterChange={handleFilterChange}
        placeholder="Search jobs by title, description, or requirements..."
      />

      {error && (
        <ErrorMessage
          message={error}
          onRetry={() => fetchJobs(currentPage, searchQuery, filters)}
          showRetry={true}
        />
      )}

      {!error && (
        <>
          <div className="job-grid">
            {jobs.map((job) => (
              <div key={job._id} className="job-card">
                <div className="job-header">
                  <h3 className="job-title">
                    <Link to={`/jobs/${job._id}`}>{job.title}</Link>
                  </h3>
                  <div className="job-meta">
                    <span className="job-department">{job.department}</span>
                    <span className="job-location">{job.location}</span>
                  </div>
                </div>
                
                <div className="job-description">
                  <p>{job.description.substring(0, 150)}...</p>
                </div>
                
                <div className="job-requirements">
                  <div className="requirements-label">Key Requirements:</div>
                  <div className="requirements-list">
                    {job.requirements.slice(0, 3).map((req, index) => (
                      <span key={index} className="requirement-tag">
                        {req}
                      </span>
                    ))}
                    {job.requirements.length > 3 && (
                      <span className="requirement-tag more">
                        +{job.requirements.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="job-actions">
                  <Link to={`/jobs/${job._id}`} className="btn btn-secondary">
                    View Details
                  </Link>
                  {isAdmin && (
                    <Link to={`/jobs/${job._id}/edit`} className="btn btn-outline">
                      Edit
                    </Link>
                  )}
                </div>
                
                <div className="job-footer">
                  <span className="job-date">
                    Posted: {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {jobs.length === 0 && !loading && (
            <div className="empty-state">
              <div className="empty-icon">💼</div>
              <h3>No jobs found</h3>
              <p>
                {searchQuery || Object.values(filters).some(v => v) 
                  ? 'Try adjusting your search criteria'
                  : 'There are no job postings available at the moment'
                }
              </p>
              {isAdmin && (
                <Link to="/jobs/create" className="btn btn-primary">
                  Create First Job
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

      {loading && jobs.length > 0 && (
        <div className="loading-overlay">
          <LoadingSpinner size="small" />
        </div>
      )}
    </div>
  );
};

export default JobList;