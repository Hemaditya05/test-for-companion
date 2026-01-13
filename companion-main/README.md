# Companion LLM - Mental Wellness App

A full-stack Next.js 14 application for mental health support, featuring AI chat, journaling, assessments, wellness activities, and appointment booking.

## Features

- 🌟 **AI Chat Companion** - 24/7 judgment-free support using Groq LLaMA 3.3
- 📝 **Journaling** - Private journal entries with AI mood analysis and CBT suggestions
- 📊 **Wellness Assessments** - Track your mental wellness over time
- 🧘 **Wellness Activities** - CBT and DBT exercises for daily practice
- 📅 **Appointment Booking** - Schedule sessions with mental health professionals
- 👤 **Profile Management** - Manage your account and preferences

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **AI**: Groq LLaMA 3.3 Versatile API
- **Styling**: Tailwind CSS 4
- **Authentication**: Supabase Auth
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Groq API key

### Installation

1. Clone the repository:
```bash
cd companion-next
npm install
```

2. Set up environment variables:
Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GROQ_API_KEY=your_groq_api_key
GROQ_CHAT_MODEL=llama-3.3-70b-versatile
```

3. Set up the database:
   - Go to your Supabase project SQL Editor
   - Run the SQL script from `database/schema.sql`
   - This will create all necessary tables, RLS policies, and indexes

4. Run the development server:
```bash
npm run dev
```

The app will be available at [http://localhost:5000](http://localhost:5000)

## Project Structure

```
companion-next/
├── app/
│   ├── (landing)/          # Landing page
│   ├── auth/               # Authentication pages
│   │   ├── login/
│   │   └── register/
│   ├── dashboard/          # User dashboard
│   ├── chat/               # AI chat interface
│   ├── journal/            # Journaling page
│   ├── assessment/         # Wellness assessment
│   ├── appointment/        # Appointment booking
│   ├── wellness/           # Wellness activities
│   ├── profile/            # User profile & settings
│   ├── api/                # API routes
│   │   ├── chat/           # Chat API
│   │   └── journal/        # Journal analysis API
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Global styles
├── components/             # Reusable components
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── PageHeader.tsx
│   ├── ChatUI.tsx
│   ├── AssessmentCard.tsx
│   ├── WellnessCard.tsx
│   ├── JournalEditor.tsx
│   └── AppointmentForm.tsx
├── src/
│   ├── lib/                # Utilities
│   │   ├── supabaseClient.ts
│   │   ├── supabaseServer.ts
│   │   └── actions/        # Server actions
│   └── types/              # TypeScript types
└── database/
    └── schema.sql          # Database schema
```

## Design Theme

The app follows a soft pastel theme inspired by the Companion LLM PDF:
- **Colors**: Cream (#F6EFE7), Beige (#EADDD2), Warm Brown (#C8B8A6), Blue-Grey (#79859C)
- **Typography**: Playfair Display (headings), Inter/Nunito (body)
- **Style**: Soft curves, calm shadows, minimalist UI, smooth animations

## Database Schema

### Tables

- **profiles** - User profile information
- **journals** - Journal entries with AI analysis
- **assessments** - Wellness assessment results
- **appointments** - Booked appointments
- **wellness_activities** - CBT/DBT activity library
- **chat_messages** - Persistent AI chat history per user

All tables have Row Level Security (RLS) enabled for data protection.

## API Routes

### `/api/chat`
POST - Send a message to the AI companion
- Request: `{ message: string }`
- Response: `{ answer: string, emotion: {...} }`

### `/api/journal/analyze`
POST - Analyze journal entry for mood and CBT suggestions
- Request: `{ content: string }`
- Response: `{ moodSummary: string, cbtSuggestions: string, positiveReinforcement: string }`

### `/api/auth/login`
POST - User login
- Request: `{ email: string, password: string }`

### `/api/auth/register`
POST - User registration
- Request: `{ email: string, password: string, full_name: string }`

## Features in Detail

### AI Chat
- Emotion-aware responses using local sentiment analysis and LLaMA emotion detection
- RAG (Retrieval Augmented Generation) for context-aware answers
- Streaming responses (ready for implementation)

### Journaling
- Rich text editor
- Auto-save functionality
- AI-powered mood analysis
- CBT reframing suggestions
- Positive reinforcement

### Wellness Activities
- Pre-built CBT and DBT activities
- AI-generated personalized activities
- Step-by-step guided exercises

### Assessments
- 8-question wellness assessment
- Progress tracking
- Score calculation and storage

## Development

```bash
# Development server (port 5000)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Environment Variables

Make sure to set all required environment variables in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key (client-side)
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (server-side only)
- `GROQ_API_KEY` - Your Groq API key
- `GROQ_CHAT_MODEL` - Model name (default: llama-3.3-70b-versatile)

## Security

- Row Level Security (RLS) enabled on all tables
- Service role key only used server-side
- Client-side uses anonymous key with RLS policies
- All user data is isolated by user ID

## License

This project is private and proprietary.

## Support

For issues or questions, please contact the development team.
