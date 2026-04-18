# dexa-absence-dashboard

Absence tracking dashboard for managing employee attendance, leave requests, and activity logs.

> **Disclaimer:** This project is AI generated.

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- TanStack Query
- React Router v6
- Axios

## Requirements

- Node.js >= 18
- npm >= 9
- A running backend API (see [openapi.yaml](./openapi.yaml) for the API spec)

## Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd dexa-absence-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set `VITE_API_URL` to your backend API base URL:
   ```
   VITE_API_URL=http://localhost:3000/api
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   App runs at `http://localhost:5173`

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build locally |

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3000/api` |
