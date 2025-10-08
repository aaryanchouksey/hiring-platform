# Hiring Platform Frontend

A comprehensive React frontend for a hiring platform that connects candidates with opportunities and helps administrators manage the recruitment process.

## Overview

This is a minimalistic but comprehensive React frontend built with TypeScript that provides:

- **Role-based access control** (Candidates and Admins)
- **Job management** (listing, details, creation)
- **Application tracking** with status pipeline
- **Question bank** for creating assessments
- **Test management** system
- **Analytics dashboard** with statistics
- **Responsive design** for all devices

## Tech Stack

- **React 18** with functional components and hooks
- **TypeScript** for type safety
- **React Router** for navigation
- **Axios** for API communication
- **Modern CSS** for styling
- **Context API** for state management

## Project Structure

```
src/
├── components/
│   ├── common/           # Reusable components (Layout, Header, Sidebar)
│   ├── auth/            # Authentication components (LoginPage)
│   ├── jobs/            # Job-related components
│   ├── applications/    # Application management components
│   ├── questions/       # Question bank components
│   ├── tests/           # Test management components
│   └── dashboard/       # Dashboard components
├── contexts/            # React contexts (UserContext)
├── hooks/               # Custom hooks
├── services/            # API service layer
├── types/               # TypeScript interfaces
├── utils/               # Helper functions
└── pages/               # Route components
```

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager
- Backend server running on `http://localhost:3001`

### Installation

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser and navigate to:**
   ```
   http://localhost:3000
   ```

### Environment Variables

Create a `.env` file in the frontend root directory:

```env
REACT_APP_API_URL=http://localhost:3001/api/v1
```

## Features

### Authentication
- Simple email-based login (no password required for demo)
- Persistent user sessions with localStorage
- Role-based access control

### For Candidates
- **Browse Jobs**: View available positions with search and filtering
- **Apply to Jobs**: Submit applications with one click
- **Track Applications**: Monitor application status through the pipeline
- **Dashboard**: Overview of applications and quick actions

### For Administrators
- **Job Management**: Create, edit, and delete job postings
- **Application Review**: View and update application statuses
- **Question Bank**: Create and manage assessment questions
- **Test Builder**: Create tests by selecting questions
- **Analytics**: View statistics and insights
- **User Management**: Oversee candidates and admins

### Application Status Pipeline
1. **Applied** → 2. **Test Assigned** → 3. **Interview Scheduled** → 4. **Rejected/Selected**

## API Integration

The frontend communicates with the backend through a comprehensive API service layer that handles:

- User authentication and management
- Job CRUD operations
- Application lifecycle management
- Question and test management
- Statistics and analytics

### API Endpoints

All API calls are routed through the `apiService` class which provides methods for:

- **Users**: `/api/v1/users/*`
- **Jobs**: `/api/v1/jobs/*`
- **Applications**: `/api/v1/applications/*`
- **Questions**: `/api/v1/questions/*`
- **Tests**: `/api/v1/tests/*`
- **Analytics**: Various stats endpoints

## State Management

- **UserContext**: Manages authentication state and user information
- **Local component state**: For form data and UI state
- **localStorage**: For persisting user sessions

## Responsive Design

The application is fully responsive and works on:
- **Desktop** (1200px+)
- **Tablet** (768px - 1199px)
- **Mobile** (< 768px)

## Component Architecture

### Common Components
- `Layout`: Main app structure with header and sidebar
- `Header`: User info and logout functionality
- `Sidebar`: Role-based navigation menu

### Feature Components
- `Dashboard`: Role-specific overview pages
- `JobList`: Job listings with pagination and search
- `ApplicationList`: Application management interface
- `QuestionForm`: Question creation and editing
- `TestBuilder`: Drag-and-drop test creation

## Development Guidelines

### Code Style
- Use functional components with hooks
- Implement proper TypeScript typing
- Follow consistent naming conventions
- Add error handling for all API calls

### Testing
```bash
npm test
```

### Building for Production
```bash
npm run build
```

## Deployment

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Serve the built files** using any static file server

3. **Configure environment variables** for production API endpoints

## Contributing

1. Follow the established folder structure
2. Use TypeScript for all new components
3. Implement proper error handling
4. Add loading states for async operations
5. Ensure responsive design compatibility

## Known Issues

- Currently, some TypeScript dependencies need to be installed for full functionality
- The application requires the backend server to be running

## Future Enhancements

- Real-time notifications for application updates
- Advanced filtering and search capabilities
- Bulk operations for application management
- Enhanced analytics and reporting
- Interview scheduling integration
- Document upload functionality

## Support

For issues and questions, please refer to the backend documentation or create an issue in the project repository.