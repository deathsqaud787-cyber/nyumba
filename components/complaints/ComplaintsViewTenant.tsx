import React, { useState } from 'react';
import type { Complaint, Tenant } from '../../types';
import Modal from '../Modal';
import { sendNewComplaintEmail } from '../../services/emailService';
import { ADMIN_USER } from '../../constants';

interface ComplaintsViewTenantProps {
  tenant: Tenant;
  complaints: Complaint[];
  setComplaints: React.Dispatch<React.SetStateAction<Complaint[]>>;
  setNotification: (message: string) => void;
}

const ComplaintsViewTenant: React.FC<ComplaintsViewTenantProps> = ({ tenant, complaints, setComplaints, setNotification }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newComplaint, setNewComplaint] = useState({ title: '', description: '' });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewComplaint(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComplaint.title || !newComplaint.description) return;

    const complaintToAdd: Complaint = {
      id: `c${Date.now()}`,
      tenantId: tenant.id,
      ...newComplaint,
      status: 'Submitted',
      dateSubmitted: new Date().toISOString(),
    };
    
    setComplaints(prev => [...prev, complaintToAdd]);
    sendNewComplaintEmail(ADMIN_USER, tenant, complaintToAdd);

    setIsModalOpen(false);
    setNewComplaint({ title: '', description: '' });
    setNotification('Complaint submitted successfully!');
  };
  
  const sortedComplaints = [...complaints].sort((a,b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime());

  const statusClasses = {
    'Submitted': 'bg-status-blue/10 text-status-blue',
    'Under Review': 'bg-status-yellow/10 text-status-yellow',
    'Resolved': 'bg-status-green/10 text-status-green',
  };

  return (
    <div>
      <div className="flex justify-end mb-6">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20"
        >
          Submit New Complaint
        </button>
      </div>

      <div className="glass-effect rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-secondary/70">
              <tr>
                <th className="p-4 font-semibold text-text-secondary">Complaint</th>
                <th className="p-4 font-semibold text-text-secondary">Date Submitted</th>
                <th className="p-4 font-semibold text-text-secondary">Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedComplaints.length > 0 ? sortedComplaints.map(complaint => (
                <tr key={complaint.id} className="border-t border-border-color">
                  <td className="p-4">
                    <p className="font-semibold text-text-primary">{complaint.title}</p>
                    <p className="text-sm text-text-secondary">{complaint.description}</p>
                  </td>
                  <td className="p-4 text-text-secondary">{new Date(complaint.dateSubmitted).toLocaleDateString()}</td>
                  <td className="p-4">
                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusClasses[complaint.status]}`}>
                      {complaint.status}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={3} className="text-center p-8 text-text-secondary">You have not submitted any complaints.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Submit Complaint">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-text-secondary">Title</label>
            <input type="text" name="title" value={newComplaint.title} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-text-secondary">Description</label>
            <textarea name="description" value={newComplaint.description} onChange={handleInputChange} rows={4} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="bg-secondary text-text-primary font-semibold py-2 px-4 rounded-lg hover:bg-border-color">Cancel</button>
            <button type="submit" className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover">Submit</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ComplaintsViewTenant;
