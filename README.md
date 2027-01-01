# Resumind

An AI-powered resume analyzer built with React Router, TypeScript, Tailwind CSS, Puter.js, and PDF.js.

## Features

- Puter authentication with login/logout
- Resume PDF upload with validation and a 20 MB limit
- First-page PDF-to-image preview conversion
- AI feedback for ATS compatibility, tone, content, structure, and skills
- Job title and description-aware analysis
- Stored resume history and detailed review pages
- Responsive desktop/mobile interface
- Production React Router build and Docker deployment

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

```bash
npm run build
```

## Deployment

### Docker Deployment

```bash
docker build -t resumind .
docker run -p 3000:3000 resumind
```

The application requires internet access to load Puter.js and the AI/auth/storage services. Each user signs in with their own Puter account for resume analysis and history. The app does not embed or reuse account credentials.
