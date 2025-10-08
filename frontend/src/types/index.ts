// User-related types
export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: 'candidate' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  role: 'candidate' | 'admin';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: IUser;
}

// Job-related types
export interface IJob {
  _id: string;
  title: string;
  department: string;
  location: string;
  description: string;
  requirements: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobRequest {
  title: string;
  department: string;
  location: string;
  description: string;
  requirements: string[];
  createdBy: string;
}

// Application-related types
export type ApplicationStatus = 'applied' | 'test-assigned' | 'interview-scheduled' | 'rejected' | 'selected';

export interface IApplication {
  _id: string;
  candidateId: string;
  jobId: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  candidate?: IUser;
  job?: IJob;
}

export interface CreateApplicationRequest {
  candidateId: string;
  jobId: string;
}

export interface UpdateApplicationStatusRequest {
  status: ApplicationStatus;
}

// Question-related types
export type QuestionType = 'mcq' | 'coding' | 'descriptive';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface IQuestion {
  _id: string;
  text: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  tags: string[];
  options?: string[]; // For MCQ questions
  correctAnswer?: string | number; // For MCQ questions
  sampleAnswer?: string; // For coding/descriptive questions
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuestionRequest {
  text: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  tags: string[];
  options?: string[];
  correctAnswer?: string | number;
  sampleAnswer?: string;
}

// Test-related types
export interface ITest {
  _id: string;
  title: string;
  description: string;
  questions: string[]; // Question IDs
  duration: number; // in minutes
  jobId?: string; // Optional - general tests don't need jobId
  createdAt: string;
  updatedAt: string;
  questionDetails?: IQuestion[]; // Populated questions
}

export interface CreateTestRequest {
  title: string;
  description: string;
  questions: string[];
  duration: number;
  jobId?: string;
}

// Test Result-related types
export type TestResultStatus = 'pending' | 'in-progress' | 'completed';

export interface ITestResult {
  _id: string;
  testId: string;
  candidateId: string;
  answers: Record<string, any>; // Question ID -> Answer
  score?: number;
  status: TestResultStatus;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  test?: ITest;
  candidate?: IUser;
}

export interface CreateTestResultRequest {
  testId: string;
  candidateId: string;
}

// Interview-related types
export interface IInterview {
  _id: string;
  applicationId: string;
  interviewerId: string;
  scheduledAt: string;
  duration: number; // in minutes
  feedback?: string;
  rating?: number; // 1-10 scale
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  application?: IApplication;
  interviewer?: IUser;
}

export interface CreateInterviewRequest {
  applicationId: string;
  interviewerId: string;
  scheduledAt: string;
  duration: number;
}

// Evaluation-related types
export interface IEvaluation {
  _id: string;
  applicationId: string;
  testScore?: number;
  interviewRating?: number;
  finalDecision: 'pending' | 'rejected' | 'selected';
  comments?: string;
  evaluatedBy: string;
  createdAt: string;
  updatedAt: string;
  application?: IApplication;
  evaluator?: IUser;
}

export interface CreateEvaluationRequest {
  applicationId: string;
  testScore?: number;
  interviewRating?: number;
  finalDecision: 'pending' | 'rejected' | 'selected';
  comments?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  message: string;
}

// Query parameters for filtering and pagination
export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface UserQueryParams extends QueryParams {
  role?: 'candidate' | 'admin';
}

export interface JobQueryParams extends QueryParams {
  department?: string;
  location?: string;
}

export interface ApplicationQueryParams extends QueryParams {
  status?: ApplicationStatus;
  candidateId?: string;
  jobId?: string;
}

export interface QuestionQueryParams extends QueryParams {
  type?: QuestionType;
  difficulty?: DifficultyLevel;
  tags?: string[];
}

export interface TestQueryParams extends QueryParams {
  jobId?: string;
}

// Statistics types
export interface JobStats {
  totalJobs: number;
  jobsByDepartment: Record<string, number>;
  jobsByLocation: Record<string, number>;
}

export interface ApplicationStats {
  totalApplications: number;
  applicationsByStatus: Record<ApplicationStatus, number>;
  applicationsByJob: Record<string, number>;
}

export interface QuestionStats {
  totalQuestions: number;
  questionsByType: Record<QuestionType, number>;
  questionsByDifficulty: Record<DifficultyLevel, number>;
  questionsByTag: Record<string, number>;
}

export interface TestStats {
  totalTests: number;
  averageScore: number;
  testsByJob: Record<string, number>;
}