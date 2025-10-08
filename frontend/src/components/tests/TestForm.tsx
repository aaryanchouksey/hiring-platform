import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ITest, IQuestion, CreateTestRequest } from '../../types';
import { apiService } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

interface TestFormData {
  title: string;
  description: string;
  questions: string[];
  duration: number;
  jobId?: string;
}

const TestForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<TestFormData>({
    title: '',
    description: '',
    questions: [],
    duration: 60,
    jobId: ''
  });

  const [availableQuestions, setAvailableQuestions] = useState<IQuestion[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<IQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [questionSearchTerm, setQuestionSearchTerm] = useState('');

  useEffect(() => {
    fetchAvailableQuestions();
    if (isEditing && id) {
      fetchTestForEdit();
    }
  }, [isEditing, id]);

  const fetchAvailableQuestions = async () => {
    try {
      const response = await apiService.getQuestions();
      setAvailableQuestions(response.data);
    } catch (err) {
      console.error('Error fetching questions:', err);
      setError('Failed to fetch questions');
    }
  };

  const fetchTestForEdit = async () => {
    try {
      setLoading(true);
      const test = await apiService.getTestById(id!);
      setFormData({
        title: test.title,
        description: test.description,
        questions: test.questions,
        duration: test.duration,
        jobId: test.jobId || ''
      });

      // Fetch question details for selected questions
      if (test.questions.length > 0) {
        const questionDetails = await Promise.all(
          test.questions.map(qId => apiService.getQuestionById(qId))
        );
        setSelectedQuestions(questionDetails);
      }
    } catch (err) {
      setError('Failed to fetch test details');
      console.error('Error fetching test:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'duration' ? parseInt(value) || 0 : value
    }));
  };

  const handleQuestionToggle = (question: IQuestion) => {
    const isSelected = selectedQuestions.some(q => q._id === question._id);
    
    if (isSelected) {
      setSelectedQuestions(prev => prev.filter(q => q._id !== question._id));
      setFormData(prev => ({
        ...prev,
        questions: prev.questions.filter(qId => qId !== question._id)
      }));
    } else {
      setSelectedQuestions(prev => [...prev, question]);
      setFormData(prev => ({
        ...prev,
        questions: [...prev.questions, question._id]
      }));
    }
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      setError('Test title is required');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Test description is required');
      return false;
    }
    if (formData.questions.length === 0) {
      setError('At least one question must be selected');
      return false;
    }
    if (formData.duration <= 0) {
      setError('Duration must be greater than 0');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const cleanedData: CreateTestRequest = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        questions: formData.questions,
        duration: formData.duration,
        ...(formData.jobId && { jobId: formData.jobId })
      };

      if (isEditing && id) {
        await apiService.updateTest(id, cleanedData);
      } else {
        await apiService.createTest(cleanedData);
      }

      navigate('/tests');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save test');
      console.error('Error saving test:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredQuestions = availableQuestions.filter(question =>
    question.text.toLowerCase().includes(questionSearchTerm.toLowerCase()) ||
    question.tags.some(tag => tag.toLowerCase().includes(questionSearchTerm.toLowerCase()))
  );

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
    <div className="test-form-page">
      <div className="page-header">
        <h1>{isEditing ? 'Edit Test' : 'Create New Test'}</h1>
        <button
          type="button"
          onClick={() => navigate('/tests')}
          className="btn btn-outline"
        >
          Back to Tests
        </button>
      </div>

      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleSubmit} className="test-form">
        <div className="form-section">
          <h2>Test Details</h2>
          
          <div className="form-group">
            <label htmlFor="title">Test Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter test title"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter test description"
              rows={4}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="duration">Duration (minutes) *</label>
            <input
              type="number"
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              min="1"
              placeholder="60"
              required
            />
            <small>Current duration: {formatDuration(formData.duration)}</small>
          </div>

          <div className="form-group">
            <label htmlFor="jobId">Job ID (Optional)</label>
            <input
              type="text"
              id="jobId"
              name="jobId"
              value={formData.jobId}
              onChange={handleInputChange}
              placeholder="Enter job ID if this test is for a specific job"
            />
          </div>
        </div>

        <div className="form-section">
          <h2>Select Questions ({selectedQuestions.length} selected)</h2>
          
          <div className="question-search">
            <input
              type="text"
              value={questionSearchTerm}
              onChange={(e) => setQuestionSearchTerm(e.target.value)}
              placeholder="Search questions..."
              className="search-input"
            />
          </div>

          <div className="selected-questions">
            <h3>Selected Questions</h3>
            {selectedQuestions.length === 0 ? (
              <p className="empty-state">No questions selected yet.</p>
            ) : (
              <div className="question-list">
                {selectedQuestions.map((question, index) => (
                  <div key={question._id} className="question-item selected">
                    <div className="question-number">{index + 1}</div>
                    <div className="question-content">
                      <p className="question-text">{question.text}</p>
                      <div className="question-meta">
                        <span className={`badge question-type-${question.type}`}>
                          {question.type}
                        </span>
                        <span className={`badge difficulty-${question.difficulty}`}>
                          {question.difficulty}
                        </span>
                        <div className="question-tags">
                          {question.tags.map(tag => (
                            <span key={tag} className="tag">{tag}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuestionToggle(question)}
                      className="btn btn-danger btn-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="available-questions">
            <h3>Available Questions</h3>
            <div className="question-list">
              {filteredQuestions
                .filter(q => !selectedQuestions.some(sq => sq._id === q._id))
                .map(question => (
                <div key={question._id} className="question-item">
                  <div className="question-content">
                    <p className="question-text">{question.text}</p>
                    <div className="question-meta">
                      <span className={`badge question-type-${question.type}`}>
                        {question.type}
                      </span>
                      <span className={`badge difficulty-${question.difficulty}`}>
                        {question.difficulty}
                      </span>
                      <div className="question-tags">
                        {question.tags.map(tag => (
                          <span key={tag} className="tag">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuestionToggle(question)}
                    className="btn btn-primary btn-sm"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/tests')}
            className="btn btn-outline"
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : (isEditing ? 'Update Test' : 'Create Test')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TestForm;