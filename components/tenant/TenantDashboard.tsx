import React, { useMemo } from 'react';
import type { Tenant, Property, Payment, MaintenanceRequest, Complaint, Broadcast } from '../../types';
import { BuildingIcon, DollarSignIcon, MaintenanceIcon, ComplaintsIcon, BroadcastIcon } from '../icons';

interface TenantDashboardProps {
  tenant: Tenant;
  property: Property | undefined;
  payments: Payment[];
  maintenanceRequests: MaintenanceRequest[];
  complaints: Complaint[];
  broadcasts: Broadcast[];
}

const TenantDashboard: React.FC<TenantDashboardProps> = ({ tenant, property, payments, maintenanceRequests, complaints, broadcasts }) => {
  const room = useMemo(() => property?.rooms.find(r => r.id === tenant.roomId), [property, tenant.roomId]);

  const { outstandingBalance, latestStatus } = useMemo(() => {
    // If there's no payment history, the balance is simply the rent due.
    if (payments.length === 0) {
      return { 
        outstandingBalance: room?.rent || 0, 
        latestStatus: 'Overdue' as const
      };
    }

    // Calculate a true running balance
    const totalDue = payments.reduce((sum, p) => sum + p.amountDue, 0);
    const totalPaid = payments.reduce((sum, p) => sum + p.amountPaid, 0);
    const balance = totalDue - totalPaid;

    // Determine the status from the very latest transaction
    const latestPayment = [...payments].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    
    // If the overall balance is positive, the status is effectively 'Overdue' or 'Partially Paid'
    let currentOverallStatus: Payment['status'] = 'Paid';
    if (balance > 0) {
        currentOverallStatus = latestPayment.amountPaid < latestPayment.amountDue ? 'Partially Paid' : 'Overdue';
    }

    return { 
      outstandingBalance: balance, 
      latestStatus: currentOverallStatus
    };
  }, [payments, room]);
  
  const statusClasses: { [key: string]: string } = {
    'Paid': 'bg-status-green/10 text-status-green',
    'Overdue': 'bg-status-red/20 text-status-red',
    'Partially Paid': 'bg-status-yellow/10 text-status-yellow',
  };

  const requestStatusClasses = {
    'Pending': 'bg-status-yellow/10 text-status-yellow',
    'In Progress': 'bg-status-blue/10 text-status-blue',
    'Completed': 'bg-status-green/10 text-status-green',
  };

  const complaintStatusClasses = {
    'Submitted': 'bg-status-blue/10 text-status-blue',
    'Under Review': 'bg-status-yellow/10 text-status-yellow',
    'Resolved': 'bg-status-green/10 text-status-green',
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Property Info */}
      <div className="glass-effect p-6 rounded-xl">
        <h2 className="text-2xl font-bold text-text-primary">Welcome back, {tenant.name}!</h2>
        {property && room && (
          <div className="mt-4 flex items-start space-x-4 border-t border-border-color pt-4">
            <BuildingIcon className="h-8 w-8 text-accent flex-shrink-0 mt-1"/>
            <div>
              <p className="text-text-secondary">You are a tenant at:</p>
              <p className="text-lg font-semibold text-text-primary">{property.address}</p>
              <p className="text-text-secondary">Room: <span className="font-medium text-text-primary">{room.roomNumber}</span> | Rent: <span className="font-medium text-text-primary">UGX {room.rent.toLocaleString()}/month</span></p>
            </div>
          </div>
        )}
      </div>

      {/* Grid for key info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Status */}
        <div className="glass-effect p-6 rounded-xl flex items-center space-x-4">
           <DollarSignIcon className="h-8 w-8 text-status-green" />
           <div>
              <p className="text-sm text-text-secondary font-medium">Current Balance</p>
              <p className={`text-2xl font-bold ${outstandingBalance > 0 ? 'text-status-red' : 'text-text-primary'}`}>UGX {outstandingBalance.toLocaleString()}</p>
              <p className={`text-xs font-medium px-2 py-0.5 rounded-full inline-block mt-1 ${statusClasses[latestStatus]}`}>{latestStatus}</p>
           </div>
        </div>
        {/* Maintenance Requests */}
        <div className="glass-effect p-6 rounded-xl flex items-center space-x-4">
           <MaintenanceIcon className="h-8 w-8 text-status-blue" />
           <div>
              <p className="text-sm text-text-secondary font-medium">Open Maintenance Requests</p>
              <p className="text-2xl font-bold text-text-primary">{maintenanceRequests.filter(r => r.status !== 'Completed').length}</p>
           </div>
        </div>
        {/* Complaints */}
        <div className="glass-effect p-6 rounded-xl flex items-center space-x-4">
           <ComplaintsIcon className="h-8 w-8 text-status-yellow" />
           <div>
              <p className="text-sm text-text-secondary font-medium">Open Complaints</p>
              <p className="text-2xl font-bold text-text-primary">{complaints.filter(c => c.status !== 'Resolved').length}</p>
           </div>
        </div>
      </div>
      
      {/* Announcements and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Announcements */}
        <div className="glass-effect p-6 rounded-xl">
          <div className="flex items-center space-x-3 mb-4">
             <BroadcastIcon className="h-6 w-6 text-accent" />
             <h3 className="text-xl font-semibold text-text-primary">Announcements</h3>
          </div>
          <div className="space-y-4 max-h-72 overflow-y-auto">
            {broadcasts.length > 0 ? (
                [...broadcasts].sort((a,b) => new Date(b.dateSent).getTime() - new Date(a.dateSent).getTime()).map(b => (
                    <div key={b.id} className="p-4 bg-secondary/50 rounded-lg border-l-4 border-accent">
                       <p className="text-sm text-text-primary">{b.message}</p>
                       <p className="text-xs text-right text-text-secondary mt-2">{new Date(b.dateSent).toLocaleString()}</p>
                    </div>
                ))
            ) : (
                 <p className="text-center text-text-secondary py-8">No recent announcements.</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-effect p-6 rounded-xl">
           <h3 className="text-xl font-semibold text-text-primary mb-4">Recent Activity</h3>
           <div className="space-y-3 max-h-72 overflow-y-auto">
              {[...maintenanceRequests, ...complaints]
                .sort((a,b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime())
                .slice(0, 5)
                .map(item => {
                  const isMaintenance = 'urgency' in item;
                  const statusClass = isMaintenance ? requestStatusClasses[item.status as keyof typeof requestStatusClasses] : complaintStatusClasses[item.status as keyof typeof complaintStatusClasses];
                  return (
                    <div key={item.id} className="flex justify-between items-center text-sm p-3 bg-secondary/50 rounded-lg">
                       <div>
                         <p className="font-semibold text-text-primary">{item.title}</p>
                         <p className="text-xs text-text-secondary">{new Date(item.dateSubmitted).toLocaleDateString()}</p>
                       </div>
                       <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusClass}`}>{item.status}</span>
                    </div>
                  )
                })
              }
              {maintenanceRequests.length === 0 && complaints.length === 0 && (
                <p className="text-center text-text-secondary py-8">No recent requests or complaints.</p>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;