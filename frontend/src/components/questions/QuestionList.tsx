import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IQuestion, QuestionQueryParams, QuestionType, DifficultyLevel } from '../../types';
import { apiService } from '../../services/api';
import { useUser } from '../../contexts/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import SearchFilter from '../common/SearchFilter';
import Pagination from '../common/Pagination';

const QuestionList: React.FC = () => {
  const { isAdmin } = useUser();
  const [questions, setQuestions] = useState<IQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<string | null>(null);

  const itemsPerPage = 12;

  const fetchQuestions = async (page = 1, search = '', filterParams: Record<string, string> = {}) => {
    try {
      setLoading(true);
      setError('');
      
      const params: QuestionQueryParams = {
        page,
        limit: itemsPerPage,
        search: search || undefined,
        type: (filterParams.type as QuestionType) || undefined,
        difficulty: (filterParams.difficulty as DifficultyLevel) || undefined,
        tags: filterParams.tags ? [filterParams.tags] : undefined
      };

      const response = await apiService.getQuestions(params);
      setQuestions(response.data);
      setTotalPages(response.pagination.pages);
      setTotalItems(response.pagination.total);
      setCurrentPage(response.pagination.page);
    } catch (error) {
      console.error('Error fetching questions:', error);
      setError('Failed to load questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions(currentPage, searchQuery, filters);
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

  const handleDelete = async (questionId: string) => {
    if (!window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      return;
    }

    try {
      setDeleting(questionId);
      await apiService.deleteQuestion(questionId);
      setQuestions(prev => prev.filter(q => q._id !== questionId));
    } catch (error) {
      console.error('Error deleting question:', error);
      setError('Failed to delete question. Please try again.');
    } finally {
      setDeleting(null);
    }
  };

  const getQuestionTypeIcon = (type: QuestionType) => {
    switch (type) {
      case 'mcq': return '☑️';
      case 'coding': return '💻';
      case 'descriptive': return '📝';
      default: return '❓';
    }
  };

  const getDifficultyColor = (difficulty: DifficultyLevel) => {
    switch (difficulty) {
      case 'easy': return 'difficulty-easy';
      case 'medium': return 'difficulty-medium';
      case 'hard': return 'difficulty-hard';
      default: return '';
    }
  };

  const filterOptions = [
    {
      label: 'Type',
      value: 'type',
      options: [
        { label: 'Multiple Choice', value: 'mcq' },
        { label: 'Coding', value: 'coding' },
        { label: 'Descriptive', value: 'descriptive' }
      ]
    },
    {
      label: 'Difficulty',
      value: 'difficulty',
      options: [
        { label: 'Easy', value: 'easy' },
        { label: 'Medium', value: 'medium' },
        { label: 'Hard', value: 'hard' }
      ]
    }
  ];

  if (loading && (!questions || questions.length === 0)) {
    return <LoadingSpinner text="Loading questions..." />;
  }

  return (
    <div className="question-list">
      <div className="page-header">
        <div className="header-content">
          <h1>Question Bank</h1>
          {isAdmin && (
            <Link to="/questions/create" className="btn btn-primary">
              Create New Question
            </Link>
          )}
        </div>
      </div>

      <SearchFilter
        searchValue={searchQuery}
        onSearchChange={handleSearch}
        filterOptions={filterOptions}
        onFilterChange={handleFilterChange}
        placeholder="Search questions by text or tags..."
      />

      {error && (
        <ErrorMessage
          message={error}
          onRetry={() => fetchQuestions(currentPage, searchQuery, filters)}
          showRetry={true}
        />
      )}

      {!error && (
        <>
          <div className="questions-grid">
            {questions && questions.map((question) => (
              <div key={question._id} className="question-card">
                <div className="question-header">
                  <div className="question-type">
                    <span className="type-icon">{getQuestionTypeIcon(question.type)}</span>
                    <span className="type-label">{question.type.toUpperCase()}</span>
                  </div>
                  <div className={`difficulty-badge ${getDifficultyColor(question.difficulty)}`}>
                    {question.difficulty}
                  </div>
                </div>

                <div className="question-content">
                  <p className="question-text">
                    {question.text.length > 150 
                      ? `${question.text.substring(0, 150)}...`
                      : question.text
                    }
                  </p>
                </div>

                {question.options && question.options.length > 0 && (
                  <div className="question-options">
                    <div className="options-preview">
                      <strong>Options:</strong>
                      <ul>
                        {question.options.slice(0, 2).map((option, index) => (
                          <li key={index}>{option}</li>
                        ))}
                        {question.options.length > 2 && (
                          <li className="more-options">
                            +{question.options.length - 2} more options
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="question-tags">
                  {question.tags && question.tags.length > 0 && question.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="tag">
                      {tag}
                    </span>
                  ))}
                  {question.tags && question.tags.length > 3 && (
                    <span className="tag more-tags">
                      +{question.tags.length - 3}
                    </span>
                  )}
                </div>

                <div className="question-footer">
                  <div className="question-meta">
                    <span className="created-date">
                      Created: {new Date(question.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {isAdmin && (
                    <div className="question-actions">
                      <Link 
                        to={`/questions/${question._id}/edit`}
                        className="btn btn-small btn-outline"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(question._id)}
                        disabled={deleting === question._id}
                        className="btn btn-small btn-danger"
                      >
                        {deleting === question._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {questions && questions.length === 0 && !loading && (
            <div className="empty-state">
              <div className="empty-icon">❓</div>
              <h3>No questions found</h3>
              <p>
                {searchQuery || Object.values(filters).some(v => v) 
                  ? 'Try adjusting your search criteria'
                  : 'No questions have been created yet'
                }
              </p>
              {isAdmin && (
                <Link to="/questions/create" className="btn btn-primary">
                  Create First Question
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

      {loading && questions && questions.length > 0 && (
        <div className="loading-overlay">
          <LoadingSpinner size="small" />
        </div>
      )}
    </div>
  );
};

export default QuestionList;