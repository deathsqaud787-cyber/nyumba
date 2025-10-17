import React from 'react';
import type { Complaint, Tenant } from '../../types';
import { sendComplaintStatusUpdateEmail } from '../../services/emailService';

interface ComplaintsViewAdminProps {
  complaints: Complaint[];
  setComplaints: React.Dispatch<React.SetStateAction<Complaint[]>>;
  tenants: Tenant[];
}

const ComplaintsViewAdmin: React.FC<ComplaintsViewAdminProps> = ({ complaints, setComplaints, tenants }) => {

  const getTenantName = (tenantId: string) => tenants.find(t => t.id === tenantId)?.name || 'Unknown Tenant';

  const handleStatusChange = (complaintId: string, newStatus: 'Submitted' | 'Under Review' | 'Resolved') => {
    setComplaints(prevComplaints => {
      let updatedComplaint: Complaint | null = null;
      const newComplaints = prevComplaints.map(c => {
        if (c.id === complaintId) {
          updatedComplaint = { ...c, status: newStatus };
          return updatedComplaint;
        }
        return c;
      });

      if (updatedComplaint) {
        const tenant = tenants.find(t => t.id === (updatedComplaint as Complaint).tenantId);
        if (tenant) {
          sendComplaintStatusUpdateEmail(tenant, updatedComplaint as Complaint);
        }
      }
      return newComplaints;
    });
  };
  
  const sortedComplaints = [...complaints].sort((a,b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime());

  const statusClasses = {
    'Submitted': 'bg-status-blue/10 text-status-blue',
    'Under Review': 'bg-status-yellow/10 text-status-yellow',
    'Resolved': 'bg-status-green/10 text-status-green',
  };

  return (
    <div className="glass-effect rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-secondary/70">
            <tr>
              <th className="p-4 font-semibold text-text-secondary">Tenant</th>
              <th className="p-4 font-semibold text-text-secondary">Complaint</th>
              <th className="p-4 font-semibold text-text-secondary">Date Submitted</th>
              <th className="p-4 font-semibold text-text-secondary">Status</th>
              <th className="p-4 font-semibold text-text-secondary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedComplaints.length > 0 ? sortedComplaints.map(complaint => (
              <tr key={complaint.id} className="border-t border-border-color hover:bg-secondary/50">
                <td className="p-4 text-text-primary">{getTenantName(complaint.tenantId)}</td>
                <td className="p-4">
                  <p className="font-semibold text-text-primary">{complaint.title}</p>
                  <p className="text-sm text-text-secondary">{complaint.description}</p>
                </td>
                <td className="p-4 text-text-secondary">{new Date(complaint.dateSubmitted).toLocaleString()}</td>
                <td className="p-4">
                  <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusClasses[complaint.status]}`}>
                    {complaint.status}
                  </span>
                </td>
                <td className="p-4">
                  <select
                    value={complaint.status}
                    onChange={(e) => handleStatusChange(complaint.id, e.target.value as 'Submitted' | 'Under Review' | 'Resolved')}
                    className="bg-secondary border-border-color text-text-primary rounded-md p-1 focus:ring-accent focus:border-accent text-sm"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="text-center p-8 text-text-secondary">
                  No complaints found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComplaintsViewAdmin;
