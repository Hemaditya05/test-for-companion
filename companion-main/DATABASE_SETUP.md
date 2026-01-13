# 🚀 Database Setup Instructions

Your auth is now **working correctly**! But the database tables need to be created in Supabase.

## The Error You're Seeing

```
[Journal Save] Insert error: {
  code: 'PGRST204',
  message: "Could not find the 'mood_summary' column of 'journals' in the schema cache"
}
```

This means the `journals` table doesn't exist yet in your Supabase database.

## How to Fix (2 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to: **https://app.supabase.com**
2. Select your project (Companion)
3. Click **SQL Editor** (left sidebar)
4. Click **New Query**

### Step 2: Run the Setup SQL
1. Open: `database/SETUP.sql` in this project
2. Copy **all the SQL** (or just copy the whole file)
3. Paste into Supabase SQL Editor
4. Click **Run** (or Ctrl+Enter)

### Step 3: Verify
You should see messages like:
```
CREATE TABLE journals
CREATE TABLE chat_messages
CREATE TABLE profiles
...
```

### Done! ✅

Your database is now ready:
- ✅ All tables created
- ✅ Row Level Security (RLS) enabled
- ✅ Users can only access their own data
- ✅ Indexes created for performance

## Now Test the App

1. Go to `/auth-test`
2. Login with your test user
3. Go to `/journal`
4. Save a journal entry
5. It should now work! ✨

## If Still Having Issues

Check:
1. Did the SQL run without errors?
2. Go to Supabase → Tables → Do you see `journals`, `profiles`, `chat_messages`?
3. Are the columns visible?

If tables exist but still errors, the profile might need to exist first. The API now creates it automatically, so try again!
