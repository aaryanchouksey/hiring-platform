import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './contexts/UserContext';
import Layout from './components/common/Layout';
import LoginPage from './components/auth/LoginPage';
import Dashboard from './components/dashboard/Dashboard';
import JobList from './components/jobs/JobList';
import JobDetails from './components/jobs/JobDetails';
import JobForm from './components/jobs/JobForm';
import ApplicationList from './components/applications/ApplicationList';
import ApplicationDetails from './components/applications/ApplicationDetails';
import QuestionList from './components/questions/QuestionList';
import QuestionForm from './components/questions/QuestionForm';
import TestList from './components/tests/TestList';
import TestForm from './components/tests/TestForm';
import TestDetails from './components/tests/TestDetails';

const App: React.FC = () => {
  return (
    <UserProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* Protected routes with layout */}
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              
              {/* Job routes */}
              <Route path="jobs" element={<JobList />} />
              <Route path="jobs/:id" element={<JobDetails />} />
              <Route path="jobs/create" element={<JobForm />} />
              <Route path="jobs/:id/edit" element={<JobForm />} />
              
              {/* Application routes */}
              <Route path="applications" element={<ApplicationList />} />
              <Route path="applications/:id" element={<ApplicationDetails />} />
              
              {/* Question routes */}
              <Route path="questions" element={<QuestionList />} />
              <Route path="questions/create" element={<QuestionForm />} />
              <Route path="questions/:id/edit" element={<QuestionForm />} />
              
              {/* Test routes */}
              <Route path="tests" element={<TestList />} />
              <Route path="tests/new" element={<TestForm />} />
              <Route path="tests/:id" element={<TestDetails />} />
              <Route path="tests/:id/edit" element={<TestForm />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </UserProvider>
  );
};

export default App;