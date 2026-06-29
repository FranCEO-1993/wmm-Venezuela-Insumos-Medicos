import type { LucideIcon } from 'lucide-react';

export type MissionStatus =
  | 'pending_verification'
  | 'open'
  | 'active'
  | 'pending_funds'
  | 'funded'
  | 'en_route'
  | 'completed'
  | 'rejected';

export type CategoryId = 'medica' | 'damnificados' | 'rescate';

export type user_role = 'doctor' | 'angel';
export type verification_status = 'pending' | 'verified' | 'rejected';
export type Role = 'receptor' | 'angel' | 'admin' | null;

export interface MissionLog {
  time: string;
  msg: string;
}

export interface Mission {
  id: string;
  category: CategoryId;
  urgencyType?: string;
  extremeUrgency: boolean;
  hospital: string;
  address: string;
  contactName: string;
  contactRole?: string;
  phone: string;
  items: string[];
  status: MissionStatus;
  priority: 'Standard' | 'Urgent';
  cost?: string | null;
  angelName?: string | null;
  angelZelle?: string | null;
  angelNotes?: string | null;
  adminFeedback?: string | null;
  lat?: number;
  lng?: number;
  eta?: number;
  logs: MissionLog[];
  receipt_url?: string;
  delivery_photo_url?: string;
}

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  icon: LucideIcon;
  color: string;
  textColor: string;
  bgLight: string;
  border: string;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastState {
  message: string;
  type?: ToastType;
}

/** Signature shared by every role view. */
export interface ViewProps {
  missions: Mission[];
  updateMission: (id: string, newData: Partial<Mission>, logMsg?: string | null) => void;
  showToast: (message: string, type?: ToastType) => void;
}
