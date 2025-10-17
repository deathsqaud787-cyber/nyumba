import React from 'react';
import type { MaintenanceRequest, Tenant } from '../../types';
import { sendMaintenanceStatusUpdateEmail } from '../../services/emailService';

interface MaintenanceViewAdminProps {
  requests: MaintenanceRequest[];
  setRequests: React.Dispatch<React.SetStateAction<MaintenanceRequest[]>>;
  tenants: Tenant[];
}

const MaintenanceViewAdmin: React.FC<MaintenanceViewAdminProps> = ({ requests, setRequests, tenants }) => {

  const getTenantName = (tenantId: string) => tenants.find(t => t.id === tenantId)?.name || 'Unknown Tenant';

  const handleStatusChange = (requestId: string, newStatus: 'Pending' | 'In Progress' | 'Completed') => {
    setRequests(prevRequests => {
        let updatedRequest: MaintenanceRequest | null = null;
        const newRequests = prevRequests.map(req => {
            if (req.id === requestId) {
                updatedRequest = { ...req, status: newStatus };
                return updatedRequest;
            }
            return req;
        });

        if (updatedRequest) {
            const tenant = tenants.find(t => t.id === (updatedRequest as MaintenanceRequest).tenantId);
            if (tenant) {
                sendMaintenanceStatusUpdateEmail(tenant, updatedRequest as MaintenanceRequest);
            }
        }
        return newRequests;
    });
  };

  const sortedRequests = [...requests].sort((a, b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime());

  const statusClasses = {
    'Pending': 'bg-status-yellow/10 text-status-yellow',
    'In Progress': 'bg-status-blue/10 text-status-blue',
    'Completed': 'bg-status-green/10 text-status-green',
  };

  const urgencyClasses = {
    'Low': 'text-text-secondary',
    'Medium': 'text-status-yellow',
    'High': 'text-status-red',
  };

  return (
    <div className="glass-effect rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-secondary/70">
            <tr>
              <th className="p-4 font-semibold text-text-secondary">Tenant</th>
              <th className="p-4 font-semibold text-text-secondary">Request</th>
              <th className="p-4 font-semibold text-text-secondary">Urgency</th>
              <th className="p-4 font-semibold text-text-secondary">Date Submitted</th>
              <th className="p-4 font-semibold text-text-secondary">Status</th>
              <th className="p-4 font-semibold text-text-secondary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedRequests.length > 0 ? sortedRequests.map(request => (
              <tr key={request.id} className="border-t border-border-color hover:bg-secondary/50">
                <td className="p-4 text-text-primary">{getTenantName(request.tenantId)}</td>
                <td className="p-4">
                  <p className="font-semibold text-text-primary">{request.title}</p>
                  <p className="text-sm text-text-secondary">{request.description}</p>
                </td>
                <td className={`p-4 font-medium ${urgencyClasses[request.urgency]}`}>{request.urgency}</td>
                <td className="p-4 text-text-secondary">{new Date(request.dateSubmitted).toLocaleString()}</td>
                <td className="p-4">
                  <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusClasses[request.status]}`}>
                    {request.status}
                  </span>
                </td>
                <td className="p-4">
                  <select
                    value={request.status}
                    onChange={(e) => handleStatusChange(request.id, e.target.value as 'Pending' | 'In Progress' | 'Completed')}
                    className="bg-secondary border-border-color text-text-primary rounded-md p-1 focus:ring-accent focus:border-accent text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="text-center p-8 text-text-secondary">
                  No maintenance requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MaintenanceViewAdmin;
