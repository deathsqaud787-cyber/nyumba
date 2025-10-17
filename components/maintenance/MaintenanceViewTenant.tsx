import React, { useState } from 'react';
import type { MaintenanceRequest, Tenant } from '../../types';
import Modal from '../Modal';
import { sendNewMaintenanceRequestEmail } from '../../services/emailService';
import { ADMIN_USER } from '../../constants';

interface MaintenanceViewTenantProps {
  tenant: Tenant;
  requests: MaintenanceRequest[];
  setRequests: React.Dispatch<React.SetStateAction<MaintenanceRequest[]>>;
  setNotification: (message: string) => void;
}

const MaintenanceViewTenant: React.FC<MaintenanceViewTenantProps> = ({ tenant, requests, setRequests, setNotification }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRequest, setNewRequest] = useState({
    title: '',
    description: '',
    urgency: 'Low' as 'Low' | 'Medium' | 'High',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewRequest(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequest.title || !newRequest.description) return;

    const requestToAdd: MaintenanceRequest = {
      id: `mr${Date.now()}`,
      tenantId: tenant.id,
      ...newRequest,
      status: 'Pending',
      dateSubmitted: new Date().toISOString(),
    };

    setRequests(prev => [...prev, requestToAdd]);
    sendNewMaintenanceRequestEmail(ADMIN_USER, tenant, requestToAdd);
    
    setIsModalOpen(false);
    setNewRequest({ title: '', description: '', urgency: 'Low' });
    setNotification('Maintenance request submitted successfully!');
  };

  const sortedRequests = [...requests].sort((a, b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime());
  
  const statusClasses = {
    'Pending': 'bg-status-yellow/10 text-status-yellow',
    'In Progress': 'bg-status-blue/10 text-status-blue',
    'Completed': 'bg-status-green/10 text-status-green',
  };

  return (
    <div>
      <div className="flex justify-end mb-6">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20"
        >
          Submit New Request
        </button>
      </div>

      <div className="glass-effect rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-secondary/70">
              <tr>
                <th className="p-4 font-semibold text-text-secondary">Request</th>
                <th className="p-4 font-semibold text-text-secondary">Date Submitted</th>
                <th className="p-4 font-semibold text-text-secondary">Urgency</th>
                <th className="p-4 font-semibold text-text-secondary">Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedRequests.length > 0 ? sortedRequests.map(request => (
                <tr key={request.id} className="border-t border-border-color">
                  <td className="p-4">
                    <p className="font-semibold text-text-primary">{request.title}</p>
                    <p className="text-sm text-text-secondary">{request.description}</p>
                  </td>
                  <td className="p-4 text-text-secondary">{new Date(request.dateSubmitted).toLocaleDateString()}</td>
                  <td className="p-4 text-text-secondary">{request.urgency}</td>
                  <td className="p-4">
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusClasses[request.status]}`}>
                          {request.status}
                      </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="text-center p-8 text-text-secondary">You have not submitted any maintenance requests.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Submit Maintenance Request">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-text-secondary">Title</label>
            <input type="text" name="title" value={newRequest.title} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-text-secondary">Description</label>
            <textarea name="description" value={newRequest.description} onChange={handleInputChange} rows={4} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required />
          </div>
          <div>
            <label htmlFor="urgency" className="block text-sm font-medium text-text-secondary">Urgency</label>
            <select name="urgency" value={newRequest.urgency} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2">
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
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

export default MaintenanceViewTenant;
