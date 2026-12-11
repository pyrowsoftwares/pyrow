import { supabase } from './supabase';

export type ClientProjectPhase =
  | 'discovery'
  | 'design'
  | 'development'
  | 'testing'
  | 'live'
  | 'on_hold'
  | 'completed';

export type ClientProjectStatus = 'active' | 'on_hold' | 'completed' | 'archived';

export type ClientActivityEntryType =
  | 'work_update'
  | 'client_meeting'
  | 'change_request'
  | 'milestone'
  | 'payment_followup'
  | 'issue';

export type ClientActivityStatusTag = 'logged' | 'in_progress' | 'action_needed' | 'resolved';

export interface ClientProjectRecord {
  id: string;
  client_code: string;
  client_name: string;
  company_name?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  gstin?: string | null;
  billing_address?: string | null;
  project_name: string;
  service_category?: string | null;
  scope_summary?: string | null;
  project_phase: ClientProjectPhase;
  status: ClientProjectStatus;
  contract_value: number;
  advance_paid: number;
  account_manager_id?: string | null;
  start_date?: string | null;
  target_launch_date?: string | null;
  amc_renewal_date?: string | null;
  staging_url?: string | null;
  live_url?: string | null;
  repo_or_drive_url?: string | null;
  notes?: string | null;
  source_enquiry_id?: string | null;
  source_quotation_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientActivityLogRecord {
  id: string;
  client_project_id: string;
  entry_type: ClientActivityEntryType;
  title: string;
  details: string;
  status_tag: ClientActivityStatusTag;
  next_followup_date?: string | null;
  created_by_email?: string | null;
  created_at: string;
}

export interface HrProjectOption {
  id: string;
  client_code: string;
  project_name: string;
  display_client: string;
  service_category?: string | null;
  project_phase: ClientProjectPhase;
  status: ClientProjectStatus;
}

export const CLIENT_PHASE_LABELS: Record<ClientProjectPhase, string> = {
  discovery: 'Discovery & Brief',
  design: 'UI/UX Design',
  development: 'Active Development',
  testing: 'QA & Client UAT',
  live: 'Live & Maintenance',
  on_hold: 'On Hold',
  completed: 'Completed & Handover',
};

export const CLIENT_ENTRY_TYPE_LABELS: Record<ClientActivityEntryType, string> = {
  work_update: 'Work Update',
  client_meeting: 'Client Meeting / Call',
  change_request: 'Change Request',
  milestone: 'Milestone Reached',
  payment_followup: 'Payment / Billing Note',
  issue: 'Issue / Blocker',
};

export const CLIENT_SERVICE_CATEGORIES = [
  'Web & Software Engineering',
  'Custom ERP / SaaS Platform',
  'Mobile App (iOS / Android)',
  'UI/UX & Brand Identity',
  'Performance Marketing & Ads',
  'AI Automation & CRM',
  'AMC & Cloud Retainer',
];

export function generateNextClientCode(existing: ClientProjectRecord[]): string {
  let maxNum = 0;
  existing.forEach((c) => {
    const m = c.client_code?.match(/CLT-(\d+)/i);
    if (m) {
      const n = parseInt(m[1], 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return `CLT-${String(maxNum + 1).padStart(3, '0')}`;
}

export async function fetchHrProjectOptions(): Promise<HrProjectOption[]> {
  const { data, error } = await supabase
    .from('hr_project_options')
    .select('*')
    .order('project_name', { ascending: true });
  if (error) return [];
  return (data as HrProjectOption[]) || [];
}
