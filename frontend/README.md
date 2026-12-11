# NextCareer Frontend

The React frontend for the NextCareer job portal. It provides applicant and recruiter interfaces, persistent JWT sessions, job discovery and recommendations, application forms, resume uploads, and application management.

## Requirements

- Node.js 18.20.8
- Backend running at `http://localhost:4444`

## Install

```powershell
npm install --legacy-peer-deps
```

## Run

```powershell
$env:NODE_OPTIONS="--openssl-legacy-provider"
$env:PORT="3000"
npm start
```

Open `http://localhost:3000`.

## Build

```powershell
$env:NODE_OPTIONS="--openssl-legacy-provider"
npm run build
```

The production build is written to `frontend/build`.

## Test

```powershell
npm test
```

## Main Routes

- `/` - welcome page
- `/login` - applicant/recruiter login
- `/signup` - account creation
- `/home` - job discovery and recommendations
- `/applications` - applicant applications and withdrawal
- `/profile` - profile management
- `/addjob` - recruiter job creation
- `/myjobs` - recruiter jobs

For the full setup, see the repository [README](../README.md).
