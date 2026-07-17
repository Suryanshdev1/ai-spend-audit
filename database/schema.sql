-- AI Spend Audit Database Schema (Idempotent - safe to run multiple times)
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Audits table: stores completed audit results
CREATE TABLE IF NOT EXISTS audits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  public_id TEXT UNIQUE NOT NULL,
  input JSONB NOT NULL,
  recommendations JSONB NOT NULL DEFAULT '[]',
  total_current_monthly INTEGER NOT NULL DEFAULT 0,
  total_optimized_monthly INTEGER NOT NULL DEFAULT 0,
  total_monthly_savings INTEGER NOT NULL DEFAULT 0,
  total_annual_savings INTEGER NOT NULL DEFAULT 0,
  savings_percentage INTEGER NOT NULL DEFAULT 0,
  summary_text TEXT NOT NULL,
  ai_summary TEXT,
  high_savings BOOLEAN NOT NULL DEFAULT false,
  already_optimized BOOLEAN NOT NULL DEFAULT false,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Leads table: stores email captures after audit
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_id UUID NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  company_name TEXT,
  role TEXT,
  team_size INTEGER,
  high_savings BOOLEAN NOT NULL DEFAULT false,
  monthly_savings INTEGER NOT NULL DEFAULT 0,
  email_sent BOOLEAN NOT NULL DEFAULT false,
  email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Analytics events table
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  event_data JSONB,
  session_id TEXT,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_audits_public_id') THEN
    CREATE INDEX idx_audits_public_id ON audits(public_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_audits_generated_at') THEN
    CREATE INDEX idx_audits_generated_at ON audits(generated_at DESC);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_leads_audit_id') THEN
    CREATE INDEX idx_leads_audit_id ON leads(audit_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_leads_email') THEN
    CREATE INDEX idx_leads_email ON leads(email);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_events_type') THEN
    CREATE INDEX idx_events_type ON events(event_type);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_events_created_at') THEN
    CREATE INDEX idx_events_created_at ON events(created_at DESC);
  END IF;
END $$;

-- Row Level Security (RLS) — enable if not already enabled
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid "already exists" error)
DO $$
BEGIN
  -- Audits policies
  IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'audits' AND policyname = 'Allow public read via public_id') THEN
    DROP POLICY "Allow public read via public_id" ON audits;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'audits' AND policyname = 'Allow service role insert') THEN
    DROP POLICY "Allow service role insert" ON audits;
  END IF;

  -- Leads policies
  IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'leads' AND policyname = 'Allow service role all') THEN
    DROP POLICY "Allow service role all" ON leads;
  END IF;

  -- Events policies
  IF EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'events' AND policyname = 'Allow service role insert events') THEN
    DROP POLICY "Allow service role insert events" ON events;
  END IF;
END $$;

-- Recreate policies
CREATE POLICY "Allow public read via public_id" ON audits
  FOR SELECT USING (true);

CREATE POLICY "Allow service role insert" ON audits
  FOR INSERT WITH CHECK (false);

CREATE POLICY "Allow service role all" ON leads
  FOR ALL USING (false);

CREATE POLICY "Allow service role insert events" ON events
  FOR INSERT WITH CHECK (false);

-- Function to clean old events
CREATE OR REPLACE FUNCTION cleanup_old_events()
RETURNS void AS $$
BEGIN
  DELETE FROM events WHERE created_at < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;
