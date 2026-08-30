-- SQL Schema to create the SmsNotification table
-- Paste this script into the SQL Editor of your Supabase Dashboard

CREATE TABLE IF NOT EXISTS public."SmsNotification" (
    id SERIAL PRIMARY KEY,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- e.g., 'booking_confirmation', 'reminder', 'queue_update', 'collection_confirmation'
    status TEXT DEFAULT 'sent',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Disable Row Level Security (RLS) as with the rest of your tables
ALTER TABLE public."SmsNotification" DISABLE ROW LEVEL SECURITY;

