# Smart Healthcare Appointment Scheduler

A modern, AI-powered healthcare appointment scheduler that suggests optimal booking slots using Claude 3.5 Sonnet.

## Features

- **AI Slot Optimization**: Suggests the best booking slots based on doctor availability and existing conflicts.
- **Conflict Detection**: Prevents double-booking of doctors.
- **Modern UI**: Premium design with glassmorphism, built with React and Vanilla CSS.
- **REST API**: robust backend powered by Node.js, Express, and MongoDB.

## Technologies

- **Frontend**: React.js, Vite, Lucide React, Axios, Date-fns
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), Claude API (Anthropic SDK)
- **Styling**: Vanilla CSS (Custom Design System)

## Getting Started

### Prerequisites

- Node.js & npm
- MongoDB (Local or Cloud instance)
- Gemini API Key (@google/generative-ai)

### Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file and add your credentials:
   ```env
   PORT=5001
   MONGODB_URI=mongodb://localhost:27017/healthcare_scheduler
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. Seed the database with initial data:
   ```bash
   node seed.js
   ```
5. Start the server:
   ```bash
   node index.js
   ```

### Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Design Principles

- **Aesthetics**: High-end look with glassmorphism and modern typography (Outfit).
- **Usability**: Intuitive booking flow with AI assistance.
- **Scalability**: Clean MVC architecture on the backend.
