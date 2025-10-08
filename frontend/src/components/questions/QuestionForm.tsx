import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IQuestion, CreateQuestionRequest, QuestionType, DifficultyLevel } from '../../types';
import { apiService } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

interface QuestionFormData {
  text: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  tags: string[];
  options?: string[];
  correctAnswer?: string;
  sampleAnswer?: string;
}

const QuestionForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState<QuestionFormData>({
    text: '',
    type: 'mcq',
    difficulty: 'easy',
    tags: [''],
    options: ['', '', '', ''],
    correctAnswer: '',
    sampleAnswer: ''
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditing && id) {
      fetchQuestionForEdit();
    }
  }, [isEditing, id]);

  const fetchQuestionForEdit = async () => {
    try {
      setLoading(true);
      const question = await apiService.getQuestionById(id!);
      setFormData({
        text: question.text,
        type: question.type,
        difficulty: question.difficulty,
        tags: question.tags.length > 0 ? question.tags : [''],
        options: question.options && question.options.length > 0 ? question.options : ['', '', '', ''],
        correctAnswer: question.correctAnswer !== undefined ? String(question.correctAnswer) : '',
        sampleAnswer: question.sampleAnswer || ''
      });
    } catch (error) {
      console.error('Error fetching question for edit:', error);
      setError('Failed to load question details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateQuestionRequest, value: string | QuestionType | DifficultyLevel) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTagChange = (index: number, value: string) => {
    const newTags = [...formData.tags];
    newTags[index] = value;
    setFormData(prev => ({
      ...prev,
      tags: newTags
    }));
  };

  const addTag = () => {
    setFormData(prev => ({
      ...prev,
      tags: [...prev.tags, '']
    }));
  };

  const removeTag = (index: number) => {
    if (formData.tags.length > 1) {
      setFormData(prev => ({
        ...prev,
        tags: prev.tags.filter((_, i) => i !== index)
      }));
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...(formData.options || [])];
    newOptions[index] = value;
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...(prev.options || []), '']
    }));
  };

  const removeOption = (index: number) => {
    if (formData.options && formData.options.length > 2) {
      setFormData(prev => ({
        ...prev,
        options: prev.options?.filter((_, i) => i !== index)
      }));
    }
  };

  const validateForm = (): boolean => {
    if (!formData.text.trim()) {
      setError('Question text is required');
      return false;
    }
    
    if (formData.tags.every(tag => !tag.trim())) {
      setError('At least one tag is required');
      return false;
    }

    if (formData.type === 'mcq') {
      if (!formData.options || formData.options.length < 2) {
        setError('MCQ questions require at least 2 options');
        return false;
      }
      if (formData.options.every(opt => !opt.trim())) {
        setError('MCQ options cannot be empty');
        return false;
      }
      if (!formData.correctAnswer || !formData.correctAnswer.trim()) {
        setError('Correct answer is required for MCQ questions');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setSubmitting(true);
    setError('');

    try {
      // Clean up data before submission
      const cleanedData: CreateQuestionRequest = {
        text: formData.text.trim(),
        type: formData.type,
        difficulty: formData.difficulty,
        tags: formData.tags.filter(tag => tag.trim() !== ''),
        ...(formData.type === 'mcq' && {
          options: formData.options?.filter(opt => opt.trim() !== ''),
          correctAnswer: formData.correctAnswer && formData.correctAnswer.trim() ? parseInt(formData.correctAnswer.trim()) : undefined
        }),
        ...(formData.type !== 'mcq' && formData.sampleAnswer && {
          sampleAnswer: formData.sampleAnswer.trim()
        })
      };

      if (isEditing && id) {
        await apiService.updateQuestion(id, cleanedData);
      } else {
        await apiService.createQuestion(cleanedData);
      }

      navigate('/questions');
    } catch (error) {
      console.error('Error saving question:', error);
      setError(`Failed to ${isEditing ? 'update' : 'create'} question. Please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading question details..." />;
  }

  return (
    <div className="question-form">
      <div className="form-header">
        <h1>{isEditing ? 'Edit Question' : 'Create New Question'}</h1>
        <p>
          {isEditing 
            ? 'Update the question details and settings'
            : 'Create a new question for the question bank'
          }
        </p>
      </div>

      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleSubmit} className="question-form-content">
        <div className="form-section">
          <h2>Question Details</h2>
          
          <div className="form-group">
            <label htmlFor="text">Question Text *</label>
            <textarea
              id="text"
              value={formData.text}
              onChange={(e) => handleInputChange('text', e.target.value)}
              placeholder="Enter your question here..."
              rows={4}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="type">Question Type *</label>
              <select
                id="type"
                value={formData.type}
                onChange={(e) => handleInputChange('type', e.target.value as QuestionType)}
                required
              >
                <option value="mcq">Multiple Choice (MCQ)</option>
                <option value="coding">Coding</option>
                <option value="descriptive">Descriptive</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="difficulty">Difficulty Level *</label>
              <select
                id="difficulty"
                value={formData.difficulty}
                onChange={(e) => handleInputChange('difficulty', e.target.value as DifficultyLevel)}
                required
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>
        </div>

        {formData.type === 'mcq' && (
          <div className="form-section">
            <h2>Multiple Choice Options</h2>
            
            {formData.options?.map((option, index) => (
              <div key={index} className="option-input-group">
                <div className="form-group">
                  <label htmlFor={`option-${index}`}>
                    Option {index + 1}
                  </label>
                  <div className="input-with-action">
                    <input
                      type="text"
                      id={`option-${index}`}
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                    />
                    {formData.options && formData.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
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
              onClick={addOption}
              className="btn btn-outline add-option-btn"
            >
              + Add Another Option
            </button>

            <div className="form-group">
              <label htmlFor="correctAnswer">Correct Answer *</label>
              <select
                id="correctAnswer"
                value={formData.correctAnswer}
                onChange={(e) => handleInputChange('correctAnswer', e.target.value)}
                required
              >
                <option value="">Select correct answer</option>
                {formData.options?.map((option, index) => (
                  option.trim() && (
                    <option key={index} value={option}>
                      {option}
                    </option>
                  )
                ))}
              </select>
            </div>
          </div>
        )}

        {formData.type !== 'mcq' && (
          <div className="form-section">
            <h2>Sample Answer</h2>
            <div className="form-group">
              <label htmlFor="sampleAnswer">
                Sample Answer {formData.type === 'coding' ? '(Optional)' : '(Optional)'}
              </label>
              <textarea
                id="sampleAnswer"
                value={formData.sampleAnswer}
                onChange={(e) => handleInputChange('sampleAnswer', e.target.value)}
                placeholder={
                  formData.type === 'coding' 
                    ? 'Provide a sample code solution...'
                    : 'Provide a sample descriptive answer...'
                }
                rows={6}
              />
            </div>
          </div>
        )}

        <div className="form-section">
          <h2>Tags</h2>
          <p className="section-description">
            Add tags to categorize and make this question searchable
          </p>
          
          {formData.tags.map((tag, index) => (
            <div key={index} className="tag-input-group">
              <div className="form-group">
                <label htmlFor={`tag-${index}`}>
                  Tag {index + 1}
                </label>
                <div className="input-with-action">
                  <input
                    type="text"
                    id={`tag-${index}`}
                    value={tag}
                    onChange={(e) => handleTagChange(index, e.target.value)}
                    placeholder="e.g. javascript, algorithms, data-structures"
                  />
                  {formData.tags.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTag(index)}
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
            onClick={addTag}
            className="btn btn-outline add-tag-btn"
          >
            + Add Another Tag
          </button>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/questions')}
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
              : (isEditing ? 'Update Question' : 'Create Question')
            }
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuestionForm;