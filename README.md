# NextCareer

NextCareer is a MERN job portal for applicants and recruiters. It supports account roles, JWT authentication, job search and filtering, skill-based job recommendations, resume submissions, applications, withdrawal, recruiter review, and applicant/recruiter profiles.

Repository: https://github.com/AishwaryaHiremath05/NextCareer

## Features

### Applicants

- Sign up and log in with persistent JWT sessions
- Search jobs and filter by role type, salary, duration, and sorting options
- View recommended jobs based on profile skills
- Apply with an email address, PDF resume, and statement of purpose
- Use a saved profile resume or upload a new resume
- View application status and withdraw applied or shortlisted applications
- Edit skills, education, profile image, and resume

### Recruiters

- Create, update, and delete jobs
- View applications for jobs
- Shortlist, reject, accept, cancel, or finish applications
- View applicant resumes
- Edit recruiter profile details

## Tech Stack

- Frontend: React 17, Material-UI, Axios, React Router
- Backend: Node.js, Express, Passport, JWT
- Database: MongoDB with Mongoose
- File uploads: Multer

## Prerequisites

- Windows 10 or 11
- Node.js 18.20.8
- npm
- MongoDB Server

Node.js 18 is used because Create React App 4 and the legacy backend dependencies are not compatible with newer Node runtimes.

## Windows Setup

Install Node.js and MongoDB:

```powershell
winget install --id OpenJS.NodeJS.18 --exact
winget install --id MongoDB.Server --exact
```

Verify the MongoDB Windows service:

```powershell
Get-Service MongoDB
```

Start it if necessary:

```powershell
Start-Service MongoDB
```

Install backend dependencies:

```powershell
cd D:\Job_portal\backend
npm install
npm install --save-dev nodemon
```

Install frontend dependencies:

```powershell
cd D:\Job_portal\frontend
npm install --legacy-peer-deps
```

## Running the Application

Start the backend in one terminal:

```powershell
cd D:\Job_portal\backend
npm start
```

The backend runs at `http://localhost:4444`.

Start the frontend in another terminal:

```powershell
cd D:\Job_portal\frontend
$env:NODE_OPTIONS="--openssl-legacy-provider"
$env:PORT="3000"
npm start
```

Open `http://localhost:3000`.

MongoDB uses `mongodb://127.0.0.1:27017/jobPortal`.

## Production Build

```powershell
cd D:\Job_portal\frontend
$env:NODE_OPTIONS="--openssl-legacy-provider"
npm run build
```

The production output is generated in `frontend/build`.

## Project Structure

```text
backend/
  db/
  lib/
  public/
  routes/
  server.js
frontend/
  public/
  src/
    component/
    lib/
README.md
```

## Common Issues

- If React shows `ERR_OSSL_EVP_UNSUPPORTED`, set `NODE_OPTIONS=--openssl-legacy-provider` before `npm start`.
- If MongoDB connection fails, verify the `MongoDB` Windows service is running.
- Resume uploads accept PDF files.
- Profile images accept JPG or PNG files.
