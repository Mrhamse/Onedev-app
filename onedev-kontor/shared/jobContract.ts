// ID, type og oversettelsesnøkler følger dataene fra feltappen.
export type JobType = 'typeInspection' | 'typeInstall' | 'typeService';
export type JobStatus = 'planned' | 'in_progress' | 'completed';

export interface FollowUp {
  action: string;
  dueDate?: string | null; // YYYY-MM-DD, når feltarbeideren har satt en frist
}

export interface JobAttention {
  late: boolean;
  followUp: boolean;
}

export interface JobUpdate {
  status?: JobStatus;
  fieldNote?: string | null;
  followUp?: FollowUp | null;
  regSeconds?: number | null;
  photos?: number | null;
  acknowledge?: JobAttention & { expectedUpdatedAt: string | null };
}

export interface SharedJob {
  id: string;
  start: string;
  end: string;
  type: JobType;
  title: string; // oversettelsesnøkkel, f.eks. jKitchen
  note: string; // oversettelsesnøkkel for beskjeden fra kontoret
  street: string;
  address: string;
  customer: string;
  assignedTo: string;
  status: JobStatus;
  fieldNote: string | null; // det feltarbeideren skriver under registreringen
  followUp: FollowUp | null;
  regSeconds?: number | null;
  photos?: number | null;
  handled?: JobAttention;
  updatedAt: string | null; // settes av serveren
}

export interface JobList {
  date: string;
  jobs: SharedJob[];
}

export interface JobSchedule {
  date: string; // arbeidsdagen som brukes som «I dag» i demoen
  days: JobList[];
}
