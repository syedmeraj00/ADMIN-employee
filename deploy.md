# Deployment Guide

## Quick Start
```bash
npm install
npm run build
npm start
```

## Docker Deployment
```bash
npm run docker:build
npm run docker:run
```

## Production Checklist
- [x] Environment variables configured
- [x] Database initialization
- [x] Static file serving
- [x] SPA routing support
- [x] Health check endpoint
- [x] CORS configuration
- [x] Build optimization
- [x] Docker containerization

## Environment Variables
Copy `.env.example` to `.env` and configure:
- `PORT`: Server port (default: 3001)
- `NODE_ENV`: Environment (production/development)
- `DB_PATH`: Database file path

## Health Check
Visit `/health` endpoint to verify deployment status.

## Build Output
- Frontend: `dist/` directory
- Database: `database/admin-employee.db`
- Uploads: `uploads/` directory