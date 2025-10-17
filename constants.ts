import type { Property, Tenant, Payment, User, MaintenanceRequest, Complaint, Broadcast } from './types';

export const ADMIN_USER: User = {
  id: 'admin01',
  name: 'Admin User',
  email: 'admin@nyumba.com',
  password: 'admin123',
  role: 'admin',
};

export const INITIAL_PROPERTIES: Property[] = [
  { 
    id: 'p1', 
    address: '123 Maple St, Springfield', 
    type: 'Apartment', 
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=2670&auto=format&fit=crop',
    rooms: [
      { id: 'p1r1', roomNumber: 'A101', rent: 4500000, isOccupied: true },
      { id: 'p1r2', roomNumber: 'A102', rent: 4500000, isOccupied: true },
      { id: 'p1r3', roomNumber: 'A103', rent: 4600000, isOccupied: false },
      { id: 'p1r4', roomNumber: 'B201', rent: 5000000, isOccupied: false },
    ]
  },
  { 
    id: 'p2', 
    address: '456 Oak Ave, Shelbyville', 
    type: 'House', 
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2670&auto=format&fit=crop',
    rooms: [
      { id: 'p2r1', roomNumber: 'Unit 1', rent: 9500000, isOccupied: true },
    ]
  },
  { 
    id: 'p3', 
    address: '789 Pine Ln, Capital City', 
    type: 'Condo', 
    imageUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?q=80&w=2574&auto=format&fit=crop',
    rooms: [
        { id: 'p3r1', roomNumber: 'C-01', rent: 7000000, isOccupied: false },
        { id: 'p3r2', roomNumber: 'C-02', rent: 7200000, isOccupied: false },
    ]
  },
];

export const INITIAL_TENANTS: Tenant[] = [
  { id: 't1', name: 'Alice Johnson', email: 'alice@example.com', password: 'tenant123', phone: '555-0101', propertyId: 'p1', roomId: 'p1r1', verificationStatus: 'Verified' },
  { id: 't2', name: 'Bob Williams', email: 'bob@example.com', password: 'tenant123', phone: '555-0102', propertyId: 'p2', roomId: 'p2r1', verificationStatus: 'Verified' },
  { id: 't3', name: 'Charlie Brown', email: 'charlie@example.com', password: 'tenant123', phone: '555-0103', propertyId: 'p1', roomId: 'p1r2', verificationStatus: 'Unverified' },
];

export const INITIAL_PAYMENTS: Payment[] = [
  { id: 'pay1', tenantId: 't1', amountPaid: 4500000, amountDue: 4500000, date: '2023-10-01T10:00:00Z', status: 'Paid', method: 'Bank Transfer' },
  { id: 'pay2', tenantId: 't2', amountPaid: 9500000, amountDue: 9500000, date: '2023-10-01T11:00:00Z', status: 'Paid', method: 'Cash' },
  { id: 'pay3', tenantId: 't3', amountPaid: 2250000, amountDue: 4500000, date: '2023-10-05T14:00:00Z', status: 'Partially Paid', method: 'Mobile Money' },
  { id: 'pay4', tenantId: 't1', amountPaid: 0, amountDue: 4500000, date: '2023-11-01T10:00:00Z', status: 'Overdue', method: 'Bank Transfer' },
  { id: 'pay5', tenantId: 't2', amountPaid: 9500000, amountDue: 9500000, date: '2023-11-01T11:00:00Z', status: 'Paid', method: 'Bank Transfer' },
];

export const INITIAL_MAINTENANCE_REQUESTS: MaintenanceRequest[] = [
  { id: 'mr1', tenantId: 't1', title: 'Leaky Faucet', description: 'The kitchen faucet is dripping constantly.', urgency: 'Medium', status: 'In Progress', dateSubmitted: '2023-10-15T09:00:00Z' },
  { id: 'mr2', tenantId: 't2', title: 'Broken Window', description: 'A window in the living room is cracked.', urgency: 'High', status: 'Pending', dateSubmitted: '2023-10-20T18:30:00Z' },
];

export const INITIAL_COMPLAINTS: Complaint[] = [
  { id: 'c1', tenantId: 't3', title: 'Noise Complaint', description: 'Loud music from the apartment upstairs late at night.', status: 'Under Review', dateSubmitted: '2023-10-18T23:00:00Z' },
];

export const INITIAL_BROADCASTS: Broadcast[] = [];