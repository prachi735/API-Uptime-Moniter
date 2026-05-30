import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // Fetch all logs from the core ledger joined with evidence cabinet and simulation results
    // postgrest allows us to do a join query using the foreign key structure
    const { data: logs, error } = await supabase
      .from('incident_logs')
      .select(`
        *,
        evidence_cabinet (*),
        ai_simulation_results (*)
      `)
      .order('start_time', { ascending: false });

    if (error) {
      throw error;
    }

    // Map rows cleanly for the frontend
    const formattedLogs = (logs || []).map(log => {
      const evidence = log.evidence_cabinet;
      const simulation = log.ai_simulation_results;
      
      return {
        id: log.id,
        monitor_id: log.monitor_id,
        status_code: log.status_code,
        failure_type: log.failure_type,
        start_time: log.start_time,
        end_time: log.end_time,
        total_duration: log.total_duration,
        is_verified: log.is_verified,
        created_at: log.created_at,
        evidence: evidence ? {
          trace_id: evidence.trace_id,
          request_headers: evidence.request_headers,
          response_headers: evidence.response_headers,
          error_payload: evidence.error_payload,
          worker_region: evidence.worker_region,
          assertion_log: evidence.assertion_log
        } : null,
        simulation: simulation ? {
          test_prompt: simulation.test_prompt,
          expected_ans: simulation.expected_ans,
          actual_ans: simulation.actual_ans
        } : null
      };
    });

    return NextResponse.json({ success: true, data: formattedLogs });
  } catch (error: any) {
    console.error("GET Incidents Error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
