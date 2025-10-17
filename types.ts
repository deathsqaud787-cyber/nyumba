export interface Room {
  id: string;
  roomNumber: string;
  rent: number;
  isOccupied: boolean;
}

export interface Property {
  id: string;
  address: string;
  type: 'Apartment' | 'House' | 'Condo';
  imageUrl: string;
  rooms: Room[];
}

export interface Tenant {
  id:string;
  name: string;
  email: string;
  password: string;
  phone: string;
  propertyId: string;
  roomId: string;
  verificationStatus: 'Verified' | 'Unverified';
}

export interface Payment {
  id: string;
  tenantId: string;
  amountPaid: number;
  amountDue: number;
  date: string;
  status: 'Paid' | 'Partially Paid' | 'Overdue';
  method: 'Bank Transfer' | 'Cash' | 'Mobile Money';
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'tenant';
}

export interface MaintenanceRequest {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  urgency: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Completed';
  dateSubmitted: string;
}

export interface Complaint {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  status: 'Submitted' | 'Under Review' | 'Resolved';
  dateSubmitted: string;
}

export interface Broadcast {
    id: string;
    message: string;
    dateSent: string;
    targetPropertyIds: string[];
}

export type Page =
  | 'Dashboard'
  | 'Properties'
  | 'Tenants'
  | 'Payments'
  | 'Broadcasts'
  | 'Maintenance'
  | 'Complaints'
  | 'Reports'
  | 'Tax Calculator';