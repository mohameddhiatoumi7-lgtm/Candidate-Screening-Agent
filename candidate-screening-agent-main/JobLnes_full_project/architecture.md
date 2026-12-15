## Prompt for Generating a React Frontend for an Intelligent Recruitment Platform

### 1. Application Overview

You are to create the frontend for an intelligent recruitment platform. The backend is a FastAPI application that uses AI agents to parse CVs and job descriptions, match candidates to jobs, generate interview questions, create cover letters, and suggest career paths.

The frontend should be a modern, responsive, and user-friendly single-page application (SPA) built with **React**. It will serve two types of users: **Candidates** and **Recruiters**.

### 2. User Roles & Functionalities

#### a. Candidate Portal

The candidate is looking for job opportunities.

**MVP Features:**

1.  **CV Upload & Analysis:**
    *   An interface to upload a CV in PDF format.
    *   On upload, call the backend to parse the CV.
    *   Display the extracted information from the CV (e.g., contact info, work experience, skills) in a clean, readable format.
2.  **Job Board:**
    *   Display a list of available job offers.
    *   Allow searching and filtering of job offers.
3.  **Job Matching & Application:**
    *   For each job offer, display a "match score" indicating the candidate's compatibility.
    *   An "Apply" button that triggers the cover letter generation.
4.  **Cover Letter Generation:**
    *   After applying for a job, automatically generate a cover letter.
    *   Provide a preview of the generated letter and an option to download it as a PDF.
5.  **Career Path Suggestions:**
    *   A dedicated section to show career path recommendations based on the candidate's uploaded CV.

#### b. Recruiter Portal

The recruiter wants to find the best candidates for their job openings.

**MVP Features:**

1.  **Job Offer Management:**
    *   A dashboard to view all created job offers.
    *   A form to create a new job offer by providing details like title, description, required skills, etc.
2.  **Candidate Management:**
    *   For each job offer, display a list of candidates who have applied.
    *   Display the match score for each candidate.
3.  **Intelligent Alert System:**
    *   Implement a notification system that alerts the recruiter when a "perfect match" candidate applies for a job. This could be a notification icon in the header.
    *   The notification should highlight the candidate and suggest focusing on them.
4.  **Candidate Evaluation:**
    *   When a recruiter clicks on a candidate, display a detailed report that includes:
        *   The candidate's parsed CV.
        *   The detailed match report.
        *   A button to generate interview questions based on the candidate's CV and the job offer.

### 3. Suggested React File Structure

Please use a feature-based file structure for scalability and maintainability.

```
src/
├── api/                # Centralized API call functions
│   ├── candidateApi.js
│   └── recruiterApi.js
├── assets/             # Images, fonts, etc.
├── components/         # Reusable UI components (Button, Input, Card, etc.)
│   ├── common/
│   └── layout/           # Header, Footer, Sidebar
├── features/           # Feature-specific components and logic
│   ├── candidate/
│   │   ├── CVUpload.js
│   │   ├── JobBoard.js
│   │   └── CareerPath.js
│   └── recruiter/
│       ├── JobDashboard.js
│       ├── CandidateList.js
│       └── CandidateReport.js
├── hooks/              # Custom React hooks
├── pages/              # Top-level page components
│   ├── CandidateHomePage.js
│   ├── RecruiterHomePage.js
│   ├── LoginPage.js
│   └── NotFoundPage.js
├── App.js              # Main application component with routing
└── index.js            # Entry point
```

### 4. API Endpoints to Use

Here are the backend endpoints the frontend will need to interact with.

**For CVs:**

*   `POST /agents/cv/parse-and-embed`: To upload and process a candidate's CV.

**For Jobs:**

*   `POST /agents/jobs/parse`: To upload and process a new job offer.
*   `POST /agents/job/embed`: To process and store a job offer.

**For Matching:**

*   `POST /agents/matcher/match`: To get the match score and report between a CV and a job offer.

**For Interviews:**

*   `POST /agents/interview/generate`: To generate interview questions for a candidate.

**For Cover Letters:**

*   `POST /agents/cover_letter/generate_pdf`: To generate a cover letter for a candidate.

**For Career Paths:**

*   `POST /agents/career_path/recommend`: To get career path suggestions for a candidate.
