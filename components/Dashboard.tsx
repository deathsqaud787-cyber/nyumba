import React, { useMemo } from 'react';
import type { Property, Tenant, Payment } from '../types';
import StatCard from './StatCard';
import { DollarSignIcon, UsersIcon, BuildingIcon } from './icons';

interface DashboardProps {
  properties: Property[];
  tenants: Tenant[];
  payments: Payment[];
  theme: string;
}

const Dashboard: React.FC<DashboardProps> = ({ properties, tenants, payments }) => {
  const totalProperties = properties.length;
  const totalTenants = tenants.length;

  const totalMonthlyRent = useMemo(() => {
    return properties.reduce((total, property) => {
        const occupiedRoomsRent = property.rooms
            .filter(room => room.isOccupied)
            .reduce((sum, room) => sum + room.rent, 0);
        return total + occupiedRoomsRent;
    }, 0);
  }, [properties]);

  const recentPayments = useMemo(() => {
    return [...payments]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [payments]);

  const getTenantName = (tenantId: string) => tenants.find(t => t.id === tenantId)?.name || 'N/A';
    
  const statusClasses: { [key: string]: string } = {
    'Paid': 'bg-status-green/10 text-status-green',
    'Overdue': 'bg-status-red/20 text-status-red',
    'Partially Paid': 'bg-status-yellow/10 text-status-yellow',
  };

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total Properties" value={totalProperties.toString()} Icon={BuildingIcon} color="text-accent" />
        <StatCard title="Total Tenants" value={totalTenants.toString()} Icon={UsersIcon} color="text-status-blue" />
        <StatCard title="Total Monthly Rent" value={`UGX ${totalMonthlyRent.toLocaleString()}`} Icon={DollarSignIcon} color="text-status-green" />
      </div>

      {/* Recent Payments */}
      <div className="glass-effect rounded-xl overflow-hidden">
        <h3 className="text-xl font-semibold text-text-primary p-6">Recent Payments</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-secondary/70">
              <tr>
                <th className="p-4 font-semibold text-text-secondary">Tenant</th>
                <th className="p-4 font-semibold text-text-secondary">Amount Paid</th>
                <th className="p-4 font-semibold text-text-secondary">Date</th>
                <th className="p-4 font-semibold text-text-secondary">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentPayments.map(payment => (
                <tr key={payment.id} className="border-t border-border-color hover:bg-secondary/50">
                  <td className="p-4 text-text-primary">{getTenantName(payment.tenantId)}</td>
                  <td className="p-4 text-status-green">UGX {payment.amountPaid.toLocaleString()}</td>
                  <td className="p-4 text-text-secondary">{new Date(payment.date).toLocaleDateString()}</td>
                  <td className="p-4">
                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusClasses[payment.status]}`}>
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;