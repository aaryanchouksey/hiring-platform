import React, { useState, useEffect } from 'react';
import { useUser } from '../../contexts/UserContext';
import { apiService } from '../../services/api';
import { JobStats, ApplicationStats } from '../../types';

const Dashboard: React.FC = () => {
  const { user, isAdmin, isCandidate } = useUser();
  const [jobStats, setJobStats] = useState<JobStats | null>(null);
  const [applicationStats, setApplicationStats] = useState<ApplicationStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (isAdmin) {
          // Fetch stats with individual error handling
          try {
            const jobStatsData = await apiService.getJobStats();
            setJobStats(jobStatsData);
          } catch (jobStatsError) {
            console.error('Error fetching job stats:', jobStatsError);
            // Set default empty stats to prevent undefined errors
            setJobStats({
              totalJobs: 0,
              jobsByDepartment: {},
              jobsByLocation: {}
            });
          }

          try {
            const appStatsData = await apiService.getApplicationStats();
            setApplicationStats(appStatsData);
          } catch (appStatsError) {
            console.error('Error fetching application stats:', appStatsError);
            // Set default empty stats to prevent undefined errors
            setApplicationStats({
              totalApplications: 0,
              applicationsByStatus: {
                'applied': 0,
                'test-assigned': 0,
                'interview-scheduled': 0,
                'rejected': 0,
                'selected': 0
              },
              applicationsByJob: {}
            });
          }
        }
      } catch (error) {
        console.error('Error in fetchStats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [isAdmin]);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user?.name}!</h1>
        <p className="dashboard-subtitle">
          {isAdmin ? 'Admin Dashboard' : 'Candidate Dashboard'}
        </p>
      </div>

      {isAdmin && (
        <div className="admin-stats">
          <div className="stats-grid">
            {jobStats && (
              <div className="stats-card">
                <h3>Jobs</h3>
                <div className="stats-number">{jobStats.totalJobs || 0}</div>
                <div className="stats-breakdown">
                  <h4>By Department:</h4>
                  {jobStats.jobsByDepartment && Object.entries(jobStats.jobsByDepartment).map(([dept, count]) => (
                    <div key={dept} className="breakdown-item">
                      <span>{dept}:</span> <span>{count}</span>
                    </div>
                  ))}
                  {(!jobStats.jobsByDepartment || Object.keys(jobStats.jobsByDepartment).length === 0) && (
                    <div className="breakdown-item">
                      <span>No data available</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {applicationStats && (
              <div className="stats-card">
                <h3>Applications</h3>
                <div className="stats-number">{applicationStats.totalApplications || 0}</div>
                <div className="stats-breakdown">
                  <h4>By Status:</h4>
                  {applicationStats.applicationsByStatus && Object.entries(applicationStats.applicationsByStatus).map(([status, count]) => (
                    <div key={status} className="breakdown-item">
                      <span>{status}:</span> <span>{count}</span>
                    </div>
                  ))}
                  {(!applicationStats.applicationsByStatus || Object.keys(applicationStats.applicationsByStatus).length === 0) && (
                    <div className="breakdown-item">
                      <span>No data available</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {isCandidate && (
        <div className="candidate-dashboard">
          <div className="quick-actions">
            <h2>Quick Actions</h2>
            <div className="action-cards">
              <div className="action-card">
                <h3>Browse Jobs</h3>
                <p>Discover new opportunities and apply to positions that match your skills.</p>
                <a href="/jobs" className="action-button">View Jobs</a>
              </div>
              
              <div className="action-card">
                <h3>My Applications</h3>
                <p>Track the status of your job applications and see updates.</p>
                <a href="/applications" className="action-button">View Applications</a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;