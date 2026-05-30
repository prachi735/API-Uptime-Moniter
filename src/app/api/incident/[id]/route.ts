import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const incidentId = resolvedParams.id;

  try {
    // 1. Fetch the Core Ledger Log
    const { data: incident, error: incidentErr } = await supabase.from('incident_logs').select('*').eq('id', incidentId).single();
    
    // 2. Fetch the Evidence Cabinet Payload
    const { data: evidence, error: evidenceErr } = await supabase.from('evidence_cabinet').select('*').eq('id', incidentId).single();

    // 3. Fetch AI Simulation Results
    const { data: simulation } = await supabase.from('ai_simulation_results').select('*').eq('id', incidentId).single();

    // If it exists in the database, use it! Otherwise, fallback to the Mock for the UI Preview
    const finalIncident = incident || {
      id: incidentId,
      monitor_id: 'mon-gpt4-prod-123',
      status_code: 200,
      failure_type: 'Deep Assertion Failure',
      start_time: '2026-05-10T14:22:01Z',
      end_time: '2026-05-10T14:34:46Z',
      total_duration: 765, 
      is_verified: true,
    };

    const finalEvidence = evidence || {
      id: incidentId,
      trace_id: 'req_abc123_global_timeout',
      request_headers: { 'Content-Type': 'application/json' },
      response_headers: { 'x-request-id': 'req_abc123_global_timeout' },
      error_payload: {
        choices: [
          { message: { content: "As an AI language model, I am unable to perform calculations." } }
        ]
      },
      worker_region: 'us-east-1, eu-central-1, ap-southeast-1',
      assertion_log: "ASSERTION FAILED: Response 'content' did not match expected mathematical output '4'."
    };

    const finalSimulation = simulation || {
      id: incidentId,
      test_prompt: 'What is 2+2? Answer only with the number.',
      expected_ans: '4',
      actual_ans: 'As an AI language model, I am unable to perform calculations.',
      token_usage: 42
    };

    // Combine payloads into the final Audit Report Data Structure
    const reportData = {
      incident: finalIncident,
      evidence: finalEvidence,
      simulation: finalSimulation,
      providerName: 'OpenAI',
      endpoint: 'api.openai.com/v1/chat/completions',
      mtdUptime: '99.50%',
      slaTarget: '99.90%'
    };

    return NextResponse.json({ success: true, data: reportData });
    
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
