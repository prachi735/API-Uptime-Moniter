-- Migration: Enable Row-Level Security (RLS) & Auth scoping
-- Binds database objects strictly to their authenticated owner

-- 1. Add user ownership column to the core registries
ALTER TABLE monitors ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE incident_logs ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 2. Enable Row-Level Security on all dynamic tables
ALTER TABLE monitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_cabinet ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_simulation_results ENABLE ROW LEVEL SECURITY;

-- 3. Establish RLS Select, Insert, Update, and Delete Policies
-- Authenticated users can only see and modify their own records

-- Monitors Policies
CREATE POLICY monitor_all_policy ON monitors
    FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Incident Logs Policies
CREATE POLICY incident_all_policy ON incident_logs
    FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Evidence Cabinet Policies (Cascade checked via incident_logs)
CREATE POLICY evidence_all_policy ON evidence_cabinet
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM incident_logs 
            WHERE incident_logs.id = evidence_cabinet.id 
            AND incident_logs.user_id = auth.uid()
        )
    );

-- AI Simulation Results Policies (Cascade checked via incident_logs)
CREATE POLICY ai_all_policy ON ai_simulation_results
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM incident_logs 
            WHERE incident_logs.id = ai_simulation_results.id 
            AND incident_logs.user_id = auth.uid()
        )
    );
