import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ITest, IQuestion } from '../../types';
import { apiService } from '../../services/api';
import { useUser } from '../../contexts/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

const TestDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useUser();
  const [test, setTest] = useState<ITest | null>(null);
  const [questions, setQuestions] = useState<IQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchTestDetails();
    }
  }, [id]);

  const fetchTestDetails = async () => {
    try {
      setLoading(true);
      const testData = await apiService.getTestById(id!);
      setTest(testData);

      // Fetch question details
      if (testData.questions.length > 0) {
        const questionDetails = await Promise.all(
          testData.questions.map(qId => apiService.getQuestionById(qId))
        );
        setQuestions(questionDetails);
      }
    } catch (err) {
      setError('Failed to fetch test details');
      console.error('Error fetching test:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTest = async () => {
    if (!window.confirm('Are you sure you want to delete this test?')) {
      return;
    }

    try {
      await apiService.deleteTest(id!);
      navigate('/tests');
    } catch (err) {
      setError('Failed to delete test');
      console.error('Error deleting test:', err);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${minutes}m`;
  };

  const getQuestionTypeCount = (type: string) => {
    return questions.filter(q => q.type === type).length;
  };

  const getDifficultyCount = (difficulty: string) => {
    return questions.filter(q => q.difficulty === difficulty).length;
  };

  if (loading) return <LoadingSpinner />;
  if (!test) return <ErrorMessage message="Test not found" />;

  return (
    <div className="test-details-page">
      <div className="page-header">
        <div className="header-content">
          <h1>{test.title}</h1>
          <div className="test-meta">
            <span className="test-duration">
              Duration: {formatDuration(test.duration)}
            </span>
            <span className="test-questions">
              {test.questions.length} questions
            </span>
          </div>
        </div>
        
        <div className="header-actions">
          <button
            onClick={() => navigate('/tests')}
            className="btn btn-outline"
          >
            Back to Tests
          </button>
          
          {user?.role === 'admin' && (
            <>
              <Link
                to={`/tests/${test._id}/edit`}
                className="btn btn-secondary"
              >
                Edit Test
              </Link>
              <button
                onClick={handleDeleteTest}
                className="btn btn-danger"
              >
                Delete Test
              </button>
            </>
          )}
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="test-content">
        <div className="test-info">
          <div className="info-section">
            <h2>Test Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Description:</label>
                <p>{test.description}</p>
              </div>
              
              <div className="info-item">
                <label>Duration:</label>
                <p>{formatDuration(test.duration)}</p>
              </div>
              
              <div className="info-item">
                <label>Total Questions:</label>
                <p>{test.questions.length}</p>
              </div>
              
              {test.jobId && (
                <div className="info-item">
                  <label>Associated Job:</label>
                  <p>{test.jobId}</p>
                </div>
              )}
              
              <div className="info-item">
                <label>Created:</label>
                <p>{new Date(test.createdAt).toLocaleDateString()}</p>
              </div>
              
              <div className="info-item">
                <label>Last Updated:</label>
                <p>{new Date(test.updatedAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {questions.length > 0 && (
            <div className="stats-section">
              <h2>Question Statistics</h2>
              <div className="stats-grid">
                <div className="stat-group">
                  <h3>By Type</h3>
                  <div className="stat-items">
                    <div className="stat-item">
                      <span className="stat-label">MCQ:</span>
                      <span className="stat-value">{getQuestionTypeCount('mcq')}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Coding:</span>
                      <span className="stat-value">{getQuestionTypeCount('coding')}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Descriptive:</span>
                      <span className="stat-value">{getQuestionTypeCount('descriptive')}</span>
                    </div>
                  </div>
                </div>

                <div className="stat-group">
                  <h3>By Difficulty</h3>
                  <div className="stat-items">
                    <div className="stat-item">
                      <span className="stat-label">Easy:</span>
                      <span className="stat-value">{getDifficultyCount('easy')}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Medium:</span>
                      <span className="stat-value">{getDifficultyCount('medium')}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Hard:</span>
                      <span className="stat-value">{getDifficultyCount('hard')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="questions-section">
          <h2>Test Questions</h2>
          {questions.length === 0 ? (
            <div className="empty-state">
              <p>No questions in this test.</p>
              {user?.role === 'admin' && (
                <Link to={`/tests/${test._id}/edit`} className="btn btn-primary">
                  Add Questions
                </Link>
              )}
            </div>
          ) : (
            <div className="questions-list">
              {questions.map((question, index) => (
                <div key={question._id} className="question-item">
                  <div className="question-header">
                    <span className="question-number">Q{index + 1}</span>
                    <div className="question-badges">
                      <span className={`badge question-type-${question.type}`}>
                        {question.type}
                      </span>
                      <span className={`badge difficulty-${question.difficulty}`}>
                        {question.difficulty}
                      </span>
                    </div>
                  </div>
                  
                  <div className="question-content">
                    <p className="question-text">{question.text}</p>
                    
                    {question.options && question.options.length > 0 && (
                      <div className="question-options">
                        <h4>Options:</h4>
                        <ul>
                          {question.options.map((option, optIndex) => (
                            <li 
                              key={optIndex} 
                              className={
                                question.correctAnswer === optIndex ? 'correct-answer' : ''
                              }
                            >
                              {option}
                              {question.correctAnswer === optIndex && (
                                <span className="correct-indicator"> ✓</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {question.sampleAnswer && (
                      <div className="sample-answer">
                        <h4>Sample Answer:</h4>
                        <p>{question.sampleAnswer}</p>
                      </div>
                    )}
                    
                    {question.tags.length > 0 && (
                      <div className="question-tags">
                        {question.tags.map(tag => (
                          <span key={tag} className="tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestDetails;