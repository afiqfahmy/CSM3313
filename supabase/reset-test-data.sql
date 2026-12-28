-- Deletes ALL rows from readings (test + sample data) and restarts the id counter.
-- Run in Supabase > SQL Editor right before the real deployment on 2 Jan 2027.
-- Supabase will warn that this is destructive: that is expected.
truncate table public.readings restart identity;
