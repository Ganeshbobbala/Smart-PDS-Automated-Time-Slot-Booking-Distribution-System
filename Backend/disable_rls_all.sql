-- SQL commands to disable Row-Level Security (RLS) on all tables
-- Run these commands in the SQL Editor of your Supabase Dashboard

ALTER TABLE public."Stock" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."User" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."Booking" DISABLE ROW LEVEL SECURITY;
ALTER TABLE public."SmsNotification" DISABLE ROW LEVEL SECURITY;

