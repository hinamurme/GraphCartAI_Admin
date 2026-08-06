# 🖥️ GraphCart Admin Frontend (Client)

Next.js & React Dashboard interface for GraphCart Admin Management.

## 🛠️ Tech Stack
- **Next.js** (v16) + **React 18**
- **TypeScript**
- **Tailwind CSS v4** & **PostCSS**
- **TanStack React Query** (Data fetching & caching)
- **Axios** (API HTTP Client)
- **Framer Motion** & **Lucide React** (Animations & Icons)
- **React Hook Form** & **Zod** (Form handling & validation)

## 🚀 Installation & Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Set your backend URL:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
   ```

3. **Run Application**:
   - Development mode:
     ```bash
     npm run dev
     ```
   - Production build & start:
     ```bash
     npm run build
     npm start
     ```
