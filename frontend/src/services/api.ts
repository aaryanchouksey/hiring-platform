import axios, { AxiosResponse } from 'axios';
import {
  IUser,
  IJob,
  IApplication,
  IQuestion,
  ITest,
  ITestResult,
  IInterview,
  IEvaluation,
  CreateUserRequest,
  LoginRequest,
  LoginResponse,
  CreateJobRequest,
  CreateApplicationRequest,
  UpdateApplicationStatusRequest,
  CreateQuestionRequest,
  CreateTestRequest,
  CreateTestResultRequest,
  CreateInterviewRequest,
  CreateEvaluationRequest,
  ApiResponse,
  PaginatedResponse,
  UserQueryParams,
  JobQueryParams,
  ApplicationQueryParams,
  QuestionQueryParams,
  TestQueryParams,
  JobStats,
  ApplicationStats,
  QuestionStats,
  TestStats
} from '../types';

// Configure axios base URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

class ApiService {
  // ==================== USER ENDPOINTS ====================
  
  async login(email: string, password: string): Promise<IUser> {
    const response: AxiosResponse<ApiResponse<LoginResponse>> = await api.post('/users/login', { email, password });
    return response.data.data.user;
  }

  async createUser(userData: CreateUserRequest): Promise<IUser> {
    const response: AxiosResponse<ApiResponse<IUser>> = await api.post('/users', userData);
    return response.data.data;
  }

  async getUsers(params?: UserQueryParams): Promise<PaginatedResponse<IUser>> {
    const response: AxiosResponse<PaginatedResponse<IUser>> = await api.get('/users', { params });
    return response.data;
  }

  async getCandidates(params?: UserQueryParams): Promise<PaginatedResponse<IUser>> {
    const response: AxiosResponse<PaginatedResponse<IUser>> = await api.get('/users/candidates', { params });
    return response.data;
  }

  async getAdmins(params?: UserQueryParams): Promise<PaginatedResponse<IUser>> {
    const response: AxiosResponse<PaginatedResponse<IUser>> = await api.get('/users/admins', { params });
    return response.data;
  }

  async getUserById(id: string): Promise<IUser> {
    const response: AxiosResponse<ApiResponse<IUser>> = await api.get(`/users/${id}`);
    return response.data.data;
  }

  async updateUser(id: string, userData: Partial<CreateUserRequest>): Promise<IUser> {
    const response: AxiosResponse<ApiResponse<IUser>> = await api.put(`/users/${id}`, userData);
    return response.data.data;
  }

  async deleteUser(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  }

  async getUserApplications(id: string): Promise<IApplication[]> {
    const response: AxiosResponse<ApiResponse<IApplication[]>> = await api.get(`/users/${id}/applications`);
    return response.data.data;
  }

  // ==================== JOB ENDPOINTS ====================

  async getJobs(params?: JobQueryParams): Promise<PaginatedResponse<IJob>> {
    const response: AxiosResponse<PaginatedResponse<IJob>> = await api.get('/jobs', { params });
    return response.data;
  }

  async getJobStats(): Promise<JobStats> {
    const response: AxiosResponse<ApiResponse<JobStats>> = await api.get('/jobs/stats');
    return response.data.data;
  }

  async getJobsByDepartment(department: string): Promise<IJob[]> {
    const response: AxiosResponse<ApiResponse<IJob[]>> = await api.get(`/jobs/department/${department}`);
    return response.data.data;
  }

  async getJobById(id: string): Promise<IJob> {
    const response: AxiosResponse<ApiResponse<IJob>> = await api.get(`/jobs/${id}`);
    return response.data.data;
  }

  async createJob(jobData: CreateJobRequest): Promise<IJob> {
    const response: AxiosResponse<ApiResponse<IJob>> = await api.post('/jobs', jobData);
    return response.data.data;
  }

  async updateJob(id: string, jobData: Partial<CreateJobRequest>): Promise<IJob> {
    const response: AxiosResponse<ApiResponse<IJob>> = await api.put(`/jobs/${id}`, jobData);
    return response.data.data;
  }

  async deleteJob(id: string): Promise<void> {
    await api.delete(`/jobs/${id}`);
  }

  async getJobApplications(id: string): Promise<IApplication[]> {
    const response: AxiosResponse<ApiResponse<IApplication[]>> = await api.get(`/jobs/${id}/applications`);
    return response.data.data;
  }

  // ==================== APPLICATION ENDPOINTS ====================

  async getApplications(params?: ApplicationQueryParams): Promise<PaginatedResponse<IApplication>> {
    const response: AxiosResponse<PaginatedResponse<IApplication>> = await api.get('/applications', { params });
    return response.data;
  }

  async getApplicationStats(): Promise<ApplicationStats> {
    const response: AxiosResponse<ApiResponse<ApplicationStats>> = await api.get('/applications/stats');
    return response.data.data;
  }

  async getApplicationsByCandidate(candidateId: string): Promise<IApplication[]> {
    const response: AxiosResponse<ApiResponse<IApplication[]>> = await api.get(`/applications/candidate/${candidateId}`);
    return response.data.data;
  }

  async getApplicationsByJob(jobId: string): Promise<IApplication[]> {
    const response: AxiosResponse<ApiResponse<IApplication[]>> = await api.get(`/applications/job/${jobId}`);
    return response.data.data;
  }

  async getApplicationById(id: string): Promise<IApplication> {
    const response: AxiosResponse<ApiResponse<IApplication>> = await api.get(`/applications/${id}`);
    return response.data.data;
  }

  async createApplication(applicationData: CreateApplicationRequest): Promise<IApplication> {
    const response: AxiosResponse<ApiResponse<IApplication>> = await api.post('/applications', applicationData);
    return response.data.data;
  }

  async updateApplicationStatus(id: string, statusData: UpdateApplicationStatusRequest): Promise<IApplication> {
    const response: AxiosResponse<ApiResponse<IApplication>> = await api.put(`/applications/${id}/status`, statusData);
    return response.data.data;
  }

  async deleteApplication(id: string): Promise<void> {
    await api.delete(`/applications/${id}`);
  }

  // ==================== QUESTION ENDPOINTS ====================

  async getQuestions(params?: QuestionQueryParams): Promise<PaginatedResponse<IQuestion>> {
    const response: AxiosResponse<PaginatedResponse<IQuestion>> = await api.get('/questions', { params });
    return response.data;
  }

  async getQuestionStats(): Promise<QuestionStats> {
    const response: AxiosResponse<ApiResponse<QuestionStats>> = await api.get('/questions/stats');
    return response.data.data;
  }

  async getQuestionTags(): Promise<string[]> {
    const response: AxiosResponse<ApiResponse<string[]>> = await api.get('/questions/tags');
    return response.data.data;
  }

  async getRandomQuestions(count?: number, type?: string, difficulty?: string): Promise<IQuestion[]> {
    const params = { count, type, difficulty };
    const response: AxiosResponse<ApiResponse<IQuestion[]>> = await api.get('/questions/random', { params });
    return response.data.data;
  }

  async getQuestionsByType(type: string): Promise<IQuestion[]> {
    const response: AxiosResponse<ApiResponse<IQuestion[]>> = await api.get(`/questions/type/${type}`);
    return response.data.data;
  }

  async getQuestionsByDifficulty(difficulty: string): Promise<IQuestion[]> {
    const response: AxiosResponse<ApiResponse<IQuestion[]>> = await api.get(`/questions/difficulty/${difficulty}`);
    return response.data.data;
  }

  async getQuestionsByTags(tags: string[]): Promise<IQuestion[]> {
    const response: AxiosResponse<ApiResponse<IQuestion[]>> = await api.get('/questions/by-tags', { 
      params: { tags: tags.join(',') } 
    });
    return response.data.data;
  }

  async getQuestionById(id: string): Promise<IQuestion> {
    const response: AxiosResponse<ApiResponse<IQuestion>> = await api.get(`/questions/${id}`);
    return response.data.data;
  }

  async createQuestion(questionData: CreateQuestionRequest): Promise<IQuestion> {
    const response: AxiosResponse<ApiResponse<IQuestion>> = await api.post('/questions', questionData);
    return response.data.data;
  }

  async updateQuestion(id: string, questionData: Partial<CreateQuestionRequest>): Promise<IQuestion> {
    const response: AxiosResponse<ApiResponse<IQuestion>> = await api.put(`/questions/${id}`, questionData);
    return response.data.data;
  }

  async deleteQuestion(id: string): Promise<void> {
    await api.delete(`/questions/${id}`);
  }

  // ==================== TEST ENDPOINTS ====================

  async getTests(params?: TestQueryParams): Promise<PaginatedResponse<ITest>> {
    const response: AxiosResponse<PaginatedResponse<ITest>> = await api.get('/tests', { params });
    return response.data;
  }

  async getTestStats(): Promise<TestStats> {
    const response: AxiosResponse<ApiResponse<TestStats>> = await api.get('/tests/stats');
    return response.data.data;
  }

  async getTestsByJob(jobId: string): Promise<ITest[]> {
    const response: AxiosResponse<ApiResponse<ITest[]>> = await api.get(`/tests/job/${jobId}`);
    return response.data.data;
  }

  async getTestById(id: string): Promise<ITest> {
    const response: AxiosResponse<ApiResponse<ITest>> = await api.get(`/tests/${id}`);
    return response.data.data;
  }

  async createTest(testData: CreateTestRequest): Promise<ITest> {
    const response: AxiosResponse<ApiResponse<ITest>> = await api.post('/tests', testData);
    return response.data.data;
  }

  async updateTest(id: string, testData: Partial<CreateTestRequest>): Promise<ITest> {
    const response: AxiosResponse<ApiResponse<ITest>> = await api.put(`/tests/${id}`, testData);
    return response.data.data;
  }

  async deleteTest(id: string): Promise<void> {
    await api.delete(`/tests/${id}`);
  }

  // ==================== TEST RESULT ENDPOINTS ====================

  async getTestResults(params?: any): Promise<PaginatedResponse<ITestResult>> {
    const response: AxiosResponse<PaginatedResponse<ITestResult>> = await api.get('/test-results', { params });
    return response.data;
  }

  async getTestResultById(id: string): Promise<ITestResult> {
    const response: AxiosResponse<ApiResponse<ITestResult>> = await api.get(`/test-results/${id}`);
    return response.data.data;
  }

  async createTestResult(testResultData: CreateTestResultRequest): Promise<ITestResult> {
    const response: AxiosResponse<ApiResponse<ITestResult>> = await api.post('/test-results', testResultData);
    return response.data.data;
  }

  async updateTestResult(id: string, testResultData: Partial<ITestResult>): Promise<ITestResult> {
    const response: AxiosResponse<ApiResponse<ITestResult>> = await api.put(`/test-results/${id}`, testResultData);
    return response.data.data;
  }

  async deleteTestResult(id: string): Promise<void> {
    await api.delete(`/test-results/${id}`);
  }

  // ==================== INTERVIEW ENDPOINTS ====================

  async getInterviews(params?: any): Promise<PaginatedResponse<IInterview>> {
    const response: AxiosResponse<PaginatedResponse<IInterview>> = await api.get('/interviews', { params });
    return response.data;
  }

  async getInterviewById(id: string): Promise<IInterview> {
    const response: AxiosResponse<ApiResponse<IInterview>> = await api.get(`/interviews/${id}`);
    return response.data.data;
  }

  async createInterview(interviewData: CreateInterviewRequest): Promise<IInterview> {
    const response: AxiosResponse<ApiResponse<IInterview>> = await api.post('/interviews', interviewData);
    return response.data.data;
  }

  async updateInterview(id: string, interviewData: Partial<CreateInterviewRequest>): Promise<IInterview> {
    const response: AxiosResponse<ApiResponse<IInterview>> = await api.put(`/interviews/${id}`, interviewData);
    return response.data.data;
  }

  async deleteInterview(id: string): Promise<void> {
    await api.delete(`/interviews/${id}`);
  }

  // ==================== EVALUATION ENDPOINTS ====================

  async getEvaluations(params?: any): Promise<PaginatedResponse<IEvaluation>> {
    const response: AxiosResponse<PaginatedResponse<IEvaluation>> = await api.get('/evaluations', { params });
    return response.data;
  }

  async getEvaluationById(id: string): Promise<IEvaluation> {
    const response: AxiosResponse<ApiResponse<IEvaluation>> = await api.get(`/evaluations/${id}`);
    return response.data.data;
  }

  async createEvaluation(evaluationData: CreateEvaluationRequest): Promise<IEvaluation> {
    const response: AxiosResponse<ApiResponse<IEvaluation>> = await api.post('/evaluations', evaluationData);
    return response.data.data;
  }

  async updateEvaluation(id: string, evaluationData: Partial<CreateEvaluationRequest>): Promise<IEvaluation> {
    const response: AxiosResponse<ApiResponse<IEvaluation>> = await api.put(`/evaluations/${id}`, evaluationData);
    return response.data.data;
  }

  async deleteEvaluation(id: string): Promise<void> {
    await api.delete(`/evaluations/${id}`);
  }
}

// Export a singleton instance
export const apiService = new ApiService();
export default apiService;