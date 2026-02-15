# Smart Bookmark Manager

A real-time bookmark management application built with Next.js, Supabase, and deployed on Vercel.

## 🔗 Live Demo

**Vercel URL:** [To be added after deployment]

## 📋 Features

- ✅ Google OAuth authentication (no email/password)
- ✅ Add bookmarks with URL and title
- ✅ Private bookmarks per user
- ✅ Real-time updates across multiple tabs/windows
- ✅ Delete bookmarks
- ✅ Responsive design with Tailwind CSS

## 🚀 Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Backend:** Supabase (Auth, PostgreSQL, Realtime)
- **Styling:** Tailwind CSS
- **Deployment:** Vercel

## 📦 Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- A Supabase account
- A Vercel account
- A Google Cloud Console project for OAuth

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd smart-bookmark-app
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be provisioned

#### Create the Database Table

Go to the SQL Editor in your Supabase dashboard and run:

```sql
-- Create bookmarks table
create table bookmarks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  url text not null,
  user_id uuid references auth.users(id) on delete cascade not null
);

-- Enable Row Level Security
alter table bookmarks enable row level security;

-- Create policy: Users can only see their own bookmarks
create policy "Users can view own bookmarks"
  on bookmarks for select
  using (auth.uid() = user_id);

-- Create policy: Users can insert their own bookmarks
create policy "Users can insert own bookmarks"
  on bookmarks for insert
  with check (auth.uid() = user_id);

-- Create policy: Users can delete their own bookmarks
create policy "Users can delete own bookmarks"
  on bookmarks for delete
  using (auth.uid() = user_id);

-- Enable Realtime
alter publication supabase_realtime add table bookmarks;
```

#### Configure Google OAuth

1. In your Supabase project, go to **Authentication** > **Providers**
2. Enable the **Google** provider
3. Copy the **Callback URL** (you'll need this for Google Console)

### 3. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API**
4. Go to **Credentials** > **Create Credentials** > **OAuth client ID**
5. Choose **Web application**
6. Add authorized redirect URIs:
   - `https://<your-project-ref>.supabase.co/auth/v1/callback`
   - `http://localhost:3000/auth/callback` (for local development)
7. Copy the **Client ID** and **Client Secret**
8. Paste them into your Supabase Google provider settings

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these values from your Supabase project settings under **API**.

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

**Important:** After deploying, add your Vercel URL to the authorized redirect URIs in Google Cloud Console:
- `https://your-app.vercel.app/auth/callback`

## 🧪 Testing

1. Visit the deployed URL
2. Click "Sign in with Google"
3. Authorize the application
4. Add a bookmark with a title and URL
5. Open the same app in another tab - the bookmark should appear in both tabs
6. Delete a bookmark - it should disappear in both tabs
7. Log out and log in with a different Google account - you should not see the previous user's bookmarks

## 🐛 Problems Encountered & Solutions

### Problem 1: Real-time Subscription Not Working

**Issue:** Initially, the real-time updates weren't working when adding/deleting bookmarks.

**Solution:** 
- Ensured that the `bookmarks` table was added to the Realtime publication using:
  ```sql
  alter publication supabase_realtime add table bookmarks;
  ```
- Made sure to filter the subscription by `user_id` to only receive updates for the current user's bookmarks
- Properly cleaned up the subscription in the useEffect cleanup function

### Problem 2: OAuth Redirect Loop

**Issue:** After Google authentication, users were stuck in a redirect loop.

**Solution:**
- Implemented proper middleware to handle Supabase auth cookies across requests
- Created a dedicated `/auth/callback` route that exchanges the auth code for a session
- Used `NextResponse.redirect()` instead of `redirect()` in the route handler

### Problem 3: Row Level Security (RLS) Blocking Queries

**Issue:** Users couldn't see their bookmarks even after adding them.

**Solution:**
- Created comprehensive RLS policies for SELECT, INSERT, and DELETE operations
- Ensured all policies check that `auth.uid() = user_id`
- Made sure the `user_id` foreign key constraint references `auth.users(id)`

### Problem 4: Cookie Management in Server Components

**Issue:** Auth state wasn't persisting properly between page navigations.

**Solution:**
- Created separate Supabase client utilities for server and client components
- Used `@supabase/ssr` package for proper cookie handling in Next.js App Router
- Implemented middleware to refresh the auth session on every request

### Problem 5: Environment Variables Not Loading

**Issue:** Supabase client couldn't connect because environment variables were undefined.

**Solution:**
- Ensured `.env.local` file was created with correct variables
- Added environment variables to Vercel project settings
- Used `NEXT_PUBLIC_` prefix for client-side accessible variables
- Restarted the development server after adding environment variables

### Problem 6: TypeScript Errors with Async Cookies

**Issue:** Next.js 15+ requires `cookies()` to be awaited, causing TypeScript errors.

**Solution:**
- Updated the Supabase server utility to use `await cookies()` instead of `cookies()`
- This aligns with Next.js 15's async request APIs

## 📁 Project Structure

```
smart-bookmark-app/
├── app/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts          # OAuth callback handler
│   ├── bookmarks/
│   │   ├── BookmarksList.tsx     # Main bookmarks component with real-time
│   │   ├── LogoutButton.tsx      # Logout functionality
│   │   ├── layout.tsx            # Protected route layout
│   │   └── page.tsx              # Bookmarks page
│   ├── LoginButton.tsx           # Google sign-in button
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── utils/
│   └── supabase/
│       ├── client.ts             # Client-side Supabase client
│       └── server.ts             # Server-side Supabase client
├── middleware.ts                 # Auth middleware
├── .env.local.example            # Environment variables template
├── package.json
├── tsconfig.json
└── tailwind.config.js
```

## 🔒 Security Features

- Row Level Security (RLS) ensures users can only access their own bookmarks
- Google OAuth provides secure authentication
- Server-side validation for all database operations
- CSRF protection through Supabase auth cookies
- Secure environment variable handling

## 🎨 UI/UX Features

- Clean, modern interface with gradient backgrounds
- Responsive design that works on all screen sizes
- Loading states for async operations
- Real-time updates without page refresh
- Instant feedback for user actions
- Accessible form inputs with proper labels

## 📝 License

MIT

## 👤 Author

Your Name

---

Built with ❤️ using Next.js and Supabase
