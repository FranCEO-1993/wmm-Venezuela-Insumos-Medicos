import type { LucideIcon } from 'lucide-react';

export type Angel = {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  created_at: string;
  is_available: boolean;
};


export type MissionStatus = 'pending_verification'
  | 'open'
  | 'angel_assigned'
  | 'active'
  | 'pending_funds'
  | 'funded'
  | 'en_route'
  | 'completed'
  | 'delivery_confirmed'
  | 'rejected';

export type CategoryId = 'medica' | 'damnificados' | 'rescate';

export type user_role = 'doctor' | 'angel';
export type verification_status = 'pending' | 'verified' | 'rejected';
export type Role = 'receptor' | 'angel' | 'admin' | null;

export interface MissionLog {
  time: string;            // legacy "HH:MM" (kept for back-compat / display fallback)
  msg: string;
  ts?: string;             // ISO 8601 — sortable across days (audit trail)
  actor?: string;          // who performed the action (name/phone/"Central")
  role?: 'receptor' | 'angel' | 'admin';
}

export type mission_priority = 'low' | 'medium' | 'high';

export interface MissionItem {
  id: string;
  name: string;
  quantity: number;
  notes?: string;
  /** Set to true when the Angel has confirmed finding this item */
  found?: boolean;
}

export interface Mission {
    id: string;
    created_at: string;
    category: CategoryId;
    urgencyType?: string;
    extremeUrgency: boolean;
    hospital: string;
    address: string;
    contactName: string;
    contactRole?: string;
    phone: string;
    items: MissionItem[];
    status: MissionStatus;
    priority: mission_priority;
    cost?: string | null;
    assigned_to_angel_id?: string | null;
    angelName?: string | null;
    angel_id?: string | null;
    angelZelle?: string | null;
    angelNotes?: string | null;
    adminFeedback?: string | null;
    admin_notes?: string | null;
    lat?: number;
    lng?: number;
    eta?: number;
    logs: MissionLog[];
    receipt_url?: string | null;
    delivery_photo_url?: string | null;
    supplier_id?: string | null;
    supplier_name?: string | null;
    angel_phone?: string | null;            // who delivered (contact)
    funds_sent_at?: string | null;          // ISO — when admin dispatched Zelle
    zelle_proof_url?: string | null;        // optional Zelle screenshot
    delivery_confirmed_at?: string | null;  // ISO — when receptor confirmed receipt
    angel_assigned_at?: string | null;      // ISO — when angel claimed mission
    angel_acknowledged_at?: string | null;  // ISO — when doctor acknowledged angel
    doctor?: {
      full_name: string;
      phone?: string;
    };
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
  showToast: (message: string, type?: ToastType) => void;
}

export interface Coords {
  lat: number;
  lng: number;
}

export type SupplierHours = '24h' | 'business' | 'extended' | 'unknown';

export interface Supplier { 
  name: string;
  chain?: string;
  address?: string;
  phone?: string | null; // WhatsApp / contact number for calling ahead
  lat: number;
  lng: number;
  is_verified?: boolean;
  last_verified_at?: string | null; // ISO 8601 date string
  hours?: SupplierHours; // Operating hours: 24h, business, extended, unknown
  notes?: string; // Additional notes: specializations, stock guarantees, coverage areas
}

export interface SupplierWithDistance extends Supplier {
  distance?: number;
  distanceKm?: number;
}

export interface QuickSupplierOption {
  name: string;
  phone: string;
  distanceKm: number;
  hours: SupplierHours;
  isVerified: boolean;
}

export interface SelectedItem {
  id: string;
  name: string;
  quantity: number;
}