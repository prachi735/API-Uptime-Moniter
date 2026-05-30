-- Migration: Initialize Evidence Cabinet Schema
-- This schema supports the API "Uptime" Insurance SaaS

-- 1. Create the Core Ledger: incident_logs
CREATE TABLE incident_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monitor_id UUID NOT NULL, -- Would reference a 'monitors' table
    status_code INTEGER NOT NULL,
    failure_type VARCHAR(255) NOT NULL, -- e.g., 'Hard Outage', 'Deep Assertion Failure'
    start_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    total_duration INTEGER, -- Stored in seconds
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create the Metadata Table: evidence_cabinet
-- Stores the heavy JSON payloads for Provider Verification
CREATE TABLE evidence_cabinet (
    id UUID PRIMARY KEY REFERENCES incident_logs(id) ON DELETE CASCADE,
    trace_id VARCHAR(255),
    request_headers JSONB,
    response_headers JSONB,
    error_payload JSONB,
    worker_region VARCHAR(100) NOT NULL,
    assertion_log TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create the Specialized Table: ai_simulation_results
-- Proves silent failures via mathematical/logical assertion tests
CREATE TABLE ai_simulation_results (
    id UUID PRIMARY KEY REFERENCES incident_logs(id) ON DELETE CASCADE,
    test_prompt TEXT NOT NULL,
    expected_ans TEXT NOT NULL,
    actual_ans TEXT NOT NULL,
    token_usage INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Strategic Implementation: Immutable Logs Trigger
-- Ensures that once an incident is closed and proof is generated, 
-- the technical evidence in the evidence_cabinet cannot be altered.
CREATE OR REPLACE FUNCTION prevent_evidence_update()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Immutable Log Enforcement: Technical evidence in the evidence_cabinet cannot be modified once written for audit integrity.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_immutable_evidence
BEFORE UPDATE ON evidence_cabinet
FOR EACH ROW
EXECUTE FUNCTION prevent_evidence_update();

-- Indexing for JSONB and lookups
CREATE INDEX idx_evidence_trace_id ON evidence_cabinet (trace_id);
CREATE INDEX idx_incident_monitor_id ON incident_logs (monitor_id);
CREATE INDEX idx_incident_dates ON incident_logs (start_time DESC);
