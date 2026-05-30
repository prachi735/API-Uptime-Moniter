-- Migration: Create Monitors Registry
-- This table allows InsurAI to support dynamic, multi-monitor setups

CREATE TABLE IF NOT EXISTS monitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    endpoint VARCHAR(512) NOT NULL,
    method VARCHAR(10) NOT NULL DEFAULT 'POST',
    headers JSONB NOT NULL DEFAULT '{}'::jsonb,
    payload JSONB DEFAULT '{}'::jsonb,
    max_latency_ms INTEGER NOT NULL DEFAULT 3000,
    expected_status INTEGER NOT NULL DEFAULT 200,
    required_json_path VARCHAR(255)[] DEFAULT NULL,
    math_expected_output VARCHAR(255) DEFAULT NULL,
    region VARCHAR(100) NOT NULL DEFAULT 'us-east-1',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed a default live monitoring target (the OpenAI simulated failure route)
-- Using a valid UUID for monitor ID to perfectly satisfy key relationships
INSERT INTO monitors (id, name, endpoint, method, headers, payload, max_latency_ms, expected_status, required_json_path, math_expected_output)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'OpenAI GPT-4 Production', 
    'https://api.openai.com/v1/chat/completions', 
    'POST', 
    '{"Content-Type": "application/json", "Authorization": "Bearer sk-invalid-key-for-simulated-failure"}'::jsonb,
    '{"model": "gpt-4", "messages": [{"role": "user", "content": "What is 2+2? Answer only with the number."}]}'::jsonb,
    3000,
    200,
    ARRAY['choices', '0', 'message', 'content'],
    '4'
)
ON CONFLICT (id) DO NOTHING;
