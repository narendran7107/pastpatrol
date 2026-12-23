import { supabase, isSupabaseClientConfigured } from './supabase';
import { apiRequest } from './api';
import {
  demoStore,
  DEFAULT_PREVENTIVE_TASKS_SEED,
  DEMO_PROFESSIONALS_LIST,
} from './demoStore';

function isLive(user) {
  return Boolean(isSupabaseClientConfigured && supabase && user && !user.isDemo);
}

// ---------- PEST REPORTS ----------
export async function fetchReports(user) {
  if (isLive(user)) {
    const { data, error } = await supabase
      .from('pest_reports')
      .select('*, treatment_records(*)')
      .eq('user_id', user.id)
      .order('identified_at', { ascending: false });
    if (error) throw error;

    const enriched = await Promise.all(
      (data || []).map(async (row) => {
        let imageUrl = row.image_url;
        if (row.image_storage_path) {
          const { data: signed } = await supabase.storage
            .from('pest-images')
            .createSignedUrl(row.image_storage_path, 3600);
          if (signed?.signedUrl) imageUrl = signed.signedUrl;
        }
        return {
          ...row,
          image_url: imageUrl,
          treatment: Array.isArray(row.treatment_records)
            ? row.treatment_records[0] || null
            : row.treatment_records || null,
        };
      })
    );
    return enriched;
  }
  return demoStore.getReports();
}

export async function saveDemoOrLocalReport(user, reportPayload) {
  if (isLive(user)) {
    // Only used if saving a preview; real Gemini reports are saved by the server
    const { data: reportRow, error } = await supabase
      .from('pest_reports')
      .insert({
        user_id: user.id,
        pest_name: reportPayload.pest_name,
        scientific_name: reportPayload.scientific_name || '',
        category: reportPayload.category || 'Insect',
        confidence: reportPayload.confidence || 0,
        risk_level: reportPayload.risk_level || 'Low',
        status: 'Active',
        location_in_house: reportPayload.location_in_house || 'Kitchen',
        description: reportPayload.description || '',
        infestation_signs: reportPayload.infestation_signs || [],
        health_risks: reportPayload.health_risks || [],
        property_risks: reportPayload.property_risks || [],
        preventive_measures: reportPayload.preventive_measures || [],
        image_url: '',
        analysis_source: reportPayload.analysis_source || 'demo',
        identified_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error) throw error;

    if (reportPayload.treatment) {
      await supabase.from('treatment_records').insert({
        report_id: reportRow.id,
        user_id: user.id,
        cleaning_methods: reportPayload.treatment.cleaning_methods || [],
        safe_treatments: reportPayload.treatment.safe_treatments || [],
        prevention_techniques: reportPayload.treatment.prevention_techniques || [],
        inspection_areas: reportPayload.treatment.inspection_areas || [],
        child_pet_safety: reportPayload.treatment.child_pet_safety || [],
        when_to_call_professional: reportPayload.treatment.when_to_call_professional || '',
        safety_disclaimer: reportPayload.treatment.safety_disclaimer || '',
      });
    }
    return reportRow;
  }

  const reports = demoStore.getReports();
  const newReport = {
    ...reportPayload,
    id: `demo-rep-${Date.now()}`,
    status: reportPayload.status || 'Active',
    identified_at: new Date().toISOString(),
  };
  demoStore.saveReports([newReport, ...reports]);
  return newReport;
}

export async function updateReportStatus(user, id, status) {
  if (isLive(user)) {
    const { data, error } = await supabase
      .from('pest_reports')
      .update({ status })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const reports = demoStore.getReports().map((r) => (r.id === id ? { ...r, status } : r));
  demoStore.saveReports(reports);
  return reports.find((r) => r.id === id);
}

export async function deleteReport(user, id) {
  if (isLive(user)) {
    const { data: existing } = await supabase
      .from('pest_reports')
      .select('image_storage_path')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing?.image_storage_path) {
      await supabase.storage.from('pest-images').remove([existing.image_storage_path]);
    }
    const { error } = await supabase
      .from('pest_reports')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) throw error;
    return true;
  }
  const filtered = demoStore.getReports().filter((r) => r.id !== id);
  demoStore.saveReports(filtered);
  return true;
}

// ---------- PREVENTIVE TASKS ----------
export async function fetchTasks(user) {
  if (isLive(user)) {
    const { data, error } = await supabase
      .from('preventive_tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('due_date', { ascending: true });
    if (error) throw error;
    return data || [];
  }
  return demoStore.getTasks().sort((a, b) => (a.due_date || '').localeCompare(b.due_date || ''));
}

export async function createTask(user, task) {
  if (isLive(user)) {
    const { data, error } = await supabase
      .from('preventive_tasks')
      .insert({
        user_id: user.id,
        title: task.title,
        description: task.description || '',
        category: task.category || 'General',
        frequency: task.frequency || 'Weekly',
        due_date: task.due_date,
        reminder_enabled: Boolean(task.reminder_enabled),
        reminder_time: task.reminder_time || '09:00',
        completed: false,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const tasks = demoStore.getTasks();
  const created = {
    ...task,
    id: `demo-task-${Date.now()}`,
    completed: false,
    completed_at: null,
    created_at: new Date().toISOString(),
  };
  demoStore.saveTasks([created, ...tasks]);
  return created;
}

export async function updateTask(user, id, updates) {
  if (isLive(user)) {
    const payload = { ...updates };
    if (typeof updates.completed === 'boolean') {
      payload.completed_at = updates.completed ? new Date().toISOString() : null;
    }
    const { data, error } = await supabase
      .from('preventive_tasks')
      .update(payload)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const tasks = demoStore.getTasks().map((t) => {
    if (t.id !== id) return t;
    return {
      ...t,
      ...updates,
      completed_at:
        typeof updates.completed === 'boolean'
          ? updates.completed
            ? new Date().toISOString()
            : null
          : t.completed_at,
    };
  });
  demoStore.saveTasks(tasks);
  return tasks.find((t) => t.id === id);
}

export async function deleteTask(user, id) {
  if (isLive(user)) {
    const { error } = await supabase
      .from('preventive_tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) throw error;
    return true;
  }
  demoStore.saveTasks(demoStore.getTasks().filter((t) => t.id !== id));
  return true;
}

export async function seedDefaultTasks(user) {
  if (isLive(user)) {
    const today = new Date();
    const rows = DEFAULT_PREVENTIVE_TASKS_SEED.map((t, idx) => {
      const d = new Date(today);
      d.setDate(d.getDate() + idx);
      return {
        user_id: user.id,
        title: t.title,
        description: t.description,
        category: t.category,
        frequency: t.frequency,
        due_date: d.toISOString().slice(0, 10),
        reminder_enabled: true,
        reminder_time: t.reminder_time,
        completed: false,
      };
    });
    const { data, error } = await supabase.from('preventive_tasks').insert(rows).select();
    if (error) throw error;
    return data || [];
  }
  const existing = demoStore.getTasks();
  const existingTitles = new Set(existing.map((t) => t.title.toLowerCase()));
  const additions = DEFAULT_PREVENTIVE_TASKS_SEED.filter(
    (t) => !existingTitles.has(t.title.toLowerCase())
  ).map((t, idx) => ({
    ...t,
    id: `demo-seed-${Date.now()}-${idx}`,
    completed: false,
    completed_at: null,
    created_at: new Date().toISOString(),
  }));
  const merged = [...existing, ...additions];
  demoStore.saveTasks(merged);
  return merged;
}

// ---------- PROFESSIONALS & ENQUIRIES ----------
export async function fetchProfessionals() {
  if (isSupabaseClientConfigured && supabase) {
    try {
      const { data } = await supabase.from('professionals').select('*').order('rating', { ascending: false });
      if (data?.length) return data;
    } catch {
      // Fallback cleanly to demo directory list if offline
    }
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);
  try {
    const res = await apiRequest('/professionals', { signal: controller.signal });
    if (res?.professionals?.length) return res.professionals;
  } catch {
    // Fallback cleanly to demo directory list if server is offline
  } finally {
    clearTimeout(timeout);
  }
  return DEMO_PROFESSIONALS_LIST;
}

export async function fetchEnquiries(user) {
  if (isLive(user)) {
    const { data, error } = await supabase
      .from('service_enquiries')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return demoStore.getEnquiries();
}

export async function createEnquiry(user, payload) {
  if (isLive(user)) {
    const { data, error } = await supabase
      .from('service_enquiries')
      .insert({
        user_id: user.id,
        professional_id: payload.professional_id || null,
        professional_name: payload.professional_name,
        company_name: payload.company_name,
        service_type: payload.service_type,
        preferred_date: payload.preferred_date,
        preferred_time: payload.preferred_time,
        address: payload.address,
        contact_phone: payload.contact_phone,
        pest_issue: payload.pest_issue,
        status: 'Pending (Demo)',
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const enquiries = demoStore.getEnquiries();
  const created = {
    ...payload,
    id: `demo-enq-${Date.now()}`,
    status: 'Pending (Demo)',
    created_at: new Date().toISOString(),
  };
  demoStore.saveEnquiries([created, ...enquiries]);
  return created;
}

export async function deleteEnquiry(user, id) {
  if (isLive(user)) {
    const { error } = await supabase
      .from('service_enquiries')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) throw error;
    return true;
  }
  demoStore.saveEnquiries(demoStore.getEnquiries().filter((e) => e.id !== id));
  return true;
}
