-- Smart PDS Production PostgreSQL / Supabase Schema
-- Run this in Supabase SQL Editor. Use SUPABASE_SERVICE_ROLE_KEY on the backend
-- so RLS protects all tables against direct unauthenticated client access.

-- 1. Stock table
CREATE TABLE IF NOT EXISTS public."Stock" (
    id SERIAL PRIMARY KEY,
    rice NUMERIC DEFAULT 500 CHECK (rice >= 0),
    wheat NUMERIC DEFAULT 300 CHECK (wheat >= 0),
    sugar NUMERIC DEFAULT 100 CHECK (sugar >= 0),
    oil NUMERIC DEFAULT 100 CHECK (oil >= 0),
    dal NUMERIC DEFAULT 100 CHECK (dal >= 0),
    salt NUMERIC DEFAULT 100 CHECK (salt >= 0),
    soap NUMERIC DEFAULT 100 CHECK (soap >= 0)
);

-- 2. User (Beneficiary) table
CREATE TABLE IF NOT EXISTS public."User" (
    "rationCard" TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    family_members INTEGER DEFAULT 4,
    district TEXT,
    monthly_income NUMERIC,
    category TEXT,
    age INTEGER,
    gas_connection TEXT DEFAULT 'Yes',
    status TEXT DEFAULT 'Active'
);

ALTER TABLE public."User" ADD COLUMN IF NOT EXISTS phone TEXT;

-- 3. Booking table
CREATE TABLE IF NOT EXISTS public."Booking" (
    id BIGINT PRIMARY KEY,
    "customerName" TEXT,
    phone TEXT,
    "rationCard" TEXT,
    date TEXT,
    time TEXT,
    status TEXT DEFAULT 'booked',
    "predictedCardType" TEXT,
    "isPriority" BOOLEAN DEFAULT FALSE,
    family_members INTEGER DEFAULT 3,
    hash TEXT,
    items_taken TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public."Booking" ADD COLUMN IF NOT EXISTS items_taken TEXT;

-- Enforce single active booking per ration card per date at the DB level
CREATE UNIQUE INDEX IF NOT EXISTS idx_booking_unique_active_card_date
    ON public."Booking" ("rationCard", date)
    WHERE status IN ('booked', 'confirmed', 'active', 'rebooked', 'rescheduled');

CREATE INDEX IF NOT EXISTS idx_booking_date_status
    ON public."Booking" (date, status);

CREATE INDEX IF NOT EXISTS idx_booking_ration_card
    ON public."Booking" ("rationCard");

-- 4. SmsNotification table
CREATE TABLE IF NOT EXISTS public."SmsNotification" (
    id SERIAL PRIMARY KEY,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT DEFAULT 'sent',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 5. Admin & Government Operator Accounts table
CREATE TABLE IF NOT EXISTS public."AdminAccount" (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'gov')),
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    UNIQUE (email, role)
);

-- Upgrade legacy single-column email unique constraint to composite (email, role)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'public."AdminAccount"'::regclass
          AND conname = 'AdminAccount_email_key'
    ) THEN
        ALTER TABLE public."AdminAccount" DROP CONSTRAINT "AdminAccount_email_key";
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'public."AdminAccount"'::regclass
          AND conname = 'AdminAccount_email_role_key'
    ) THEN
        ALTER TABLE public."AdminAccount" ADD CONSTRAINT "AdminAccount_email_role_key" UNIQUE (email, role);
    END IF;
END $$;

-- 6. Government-to-Shop Stock Shipments table
CREATE TABLE IF NOT EXISTS public."Shipment" (
    id BIGINT PRIMARY KEY,
    date TEXT NOT NULL,
    shop TEXT NOT NULL,
    rice NUMERIC DEFAULT 0 CHECK (rice >= 0),
    wheat NUMERIC DEFAULT 0 CHECK (wheat >= 0),
    sugar NUMERIC DEFAULT 0 CHECK (sugar >= 0),
    oil NUMERIC DEFAULT 0 CHECK (oil >= 0),
    dal NUMERIC DEFAULT 0 CHECK (dal >= 0),
    salt NUMERIC DEFAULT 0 CHECK (salt >= 0),
    soap NUMERIC DEFAULT 0 CHECK (soap >= 0),
    status TEXT DEFAULT 'Processing',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_shipment_status
    ON public."Shipment" (status);

-- 7. Beneficiary Feedback table
CREATE TABLE IF NOT EXISTS public."Feedback" (
    id SERIAL PRIMARY KEY,
    "customerName" TEXT,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    sentiment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable Row-Level Security (RLS) on all tables for production safety.
-- Backend requests authenticated via SUPABASE_SERVICE_ROLE_KEY bypass RLS safely,
-- while direct anon/publishable browser calls cannot read or mutate raw tables.
ALTER TABLE public."Stock" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Booking" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."SmsNotification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."AdminAccount" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Shipment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Feedback" ENABLE ROW LEVEL SECURITY;
