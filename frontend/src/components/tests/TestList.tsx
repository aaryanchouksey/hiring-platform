import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ITest } from '../../types';
import { apiService } from '../../services/api';
import { useUser } from '../../contexts/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import SearchFilter from '../common/SearchFilter';
import Pagination from '../common/Pagination';

const TestList: React.FC = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [tests, setTests] = useState<ITest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const testsPerPage = 10;

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      setLoading(true);
      const response = await apiService.getTests();
      setTests(response.data);
    } catch (err) {
      setError('Failed to fetch tests');
      console.error('Error fetching tests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTest = async (testId: string) => {
    if (!window.confirm('Are you sure you want to delete this test?')) {
      return;
    }

    try {
      await apiService.deleteTest(testId);
      setTests(tests.filter(test => test._id !== testId));
    } catch (err) {
      setError('Failed to delete test');
      console.error('Error deleting test:', err);
    }
  };

  const filteredTests = tests.filter(test =>
    test.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    test.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastTest = currentPage * testsPerPage;
  const indexOfFirstTest = indexOfLastTest - testsPerPage;
  const currentTests = filteredTests.slice(indexOfFirstTest, indexOfLastTest);
  const totalPages = Math.ceil(filteredTests.length / testsPerPage);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${minutes}m`;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="tests-page">
      <div className="page-header">
        <h1>Test Management</h1>
        {user?.role === 'admin' && (
          <Link to="/tests/new" className="btn btn-primary">
            Create New Test
          </Link>
        )}
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="page-controls">
        <SearchFilter
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          placeholder="Search tests by title or description..."
        />
      </div>

      <div className="tests-grid">
        {currentTests.length === 0 ? (
          <div className="empty-state">
            <p>No tests found.</p>
            {user?.role === 'admin' && (
              <Link to="/tests/new" className="btn btn-primary">
                Create First Test
              </Link>
            )}
          </div>
        ) : (
          currentTests.map(test => (
            <div key={test._id} className="test-card">
              <div className="test-header">
                <h3>
                  <Link to={`/tests/${test._id}`} className="test-title">
                    {test.title}
                  </Link>
                </h3>
                <div className="test-meta">
                  <span className="test-duration">
                    Duration: {formatDuration(test.duration)}
                  </span>
                  <span className="test-questions">
                    {test.questions.length} questions
                  </span>
                </div>
              </div>

              <div className="test-body">
                <p className="test-description">{test.description}</p>
                
                <div className="test-stats">
                  <div className="stat">
                    <span className="stat-label">Questions:</span>
                    <span className="stat-value">{test.questions.length}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Duration:</span>
                    <span className="stat-value">{formatDuration(test.duration)}</span>
                  </div>
                </div>

                {test.questionDetails && (
                  <div className="test-tags">
                    {test.questionDetails.map((q, index) => (
                      <span key={index} className={`tag question-type-${q.type}`}>
                        {q.type}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="test-footer">
                <div className="test-actions">
                  <Link 
                    to={`/tests/${test._id}`} 
                    className="btn btn-outline"
                  >
                    View Details
                  </Link>
                  
                  {user?.role === 'admin' && (
                    <>
                      <Link 
                        to={`/tests/${test._id}/edit`} 
                        className="btn btn-secondary"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeleteTest(test._id)}
                        className="btn btn-danger"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>

                <div className="test-dates">
                  <small>
                    Created: {new Date(test.createdAt).toLocaleDateString()}
                  </small>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredTests.length}
          itemsPerPage={testsPerPage}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};

export default TestList;