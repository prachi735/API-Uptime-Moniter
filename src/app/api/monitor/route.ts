import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET: Retrieve all active API monitors
export async function GET() {
  try {
    const { data: monitors, error } = await supabase
      .from('monitors')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }
    
    return NextResponse.json({ success: true, data: monitors });
  } catch (error: any) {
    console.error("GET Monitors Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST: Add a new API monitor or update an existing configuration
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      id, 
      name, 
      endpoint, 
      method, 
      headers, 
      payload, 
      maxLatencyMs, 
      expectedStatus, 
      requiredJsonPath, 
      mathExpectedOutput 
    } = body;

    if (!name || !endpoint) {
      return NextResponse.json({ success: false, error: 'Name and Endpoint URL are required' }, { status: 400 });
    }

    const dbPayload = {
      name,
      endpoint,
      method: method || 'POST',
      headers: headers || {},
      payload: payload || {},
      max_latency_ms: maxLatencyMs || 3000,
      expected_status: expectedStatus || 200,
      required_json_path: requiredJsonPath || null,
      math_expected_output: mathExpectedOutput || null,
      region: 'us-east-1',
      is_active: true
    };

    let result;
    
    if (id) {
      // Update
      result = await supabase
        .from('monitors')
        .update(dbPayload)
        .eq('id', id)
        .select()
        .single();
    } else {
      // Insert
      result = await supabase
        .from('monitors')
        .insert(dbPayload)
        .select()
        .single();
    }

    if (result.error) {
      throw result.error;
    }

    return NextResponse.json({ success: true, data: result.data });
  } catch (error: any) {
    console.error("POST Monitor Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE: Remove an active API monitor configuration by its ID
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Monitor ID parameter is required' }, { status: 400 });
    }

    const { error } = await supabase
      .from('monitors')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true, message: 'Monitor successfully deleted' });
  } catch (error: any) {
    console.error("DELETE Monitor Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
