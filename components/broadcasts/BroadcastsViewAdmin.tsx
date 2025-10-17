import React, { useState } from 'react';
import type { Broadcast, Property, Tenant } from '../../types';
import { sendBroadcastEmail } from '../../services/emailService';

interface BroadcastsViewAdminProps {
  broadcasts: Broadcast[];
  setBroadcasts: React.Dispatch<React.SetStateAction<Broadcast[]>>;
  properties: Property[];
  tenants: Tenant[];
  setNotification: (message: string) => void;
}

const BroadcastsViewAdmin: React.FC<BroadcastsViewAdminProps> = ({ broadcasts, setBroadcasts, properties, tenants, setNotification }) => {
  const [message, setMessage] = useState('');
  const [selectedProperties, setSelectedProperties] = useState<string[]>(['all']);

  const handlePropertySelection = (propertyId: string) => {
    if (propertyId === 'all') {
      setSelectedProperties(['all']);
    } else {
      setSelectedProperties(prev => {
        const newSelection = prev.filter(p => p !== 'all');
        if (newSelection.includes(propertyId)) {
          // If it only had one property and it's being deselected, default to all
          return newSelection.length === 1 ? ['all'] : newSelection.filter(p => p !== propertyId);
        } else {
          return [...newSelection, propertyId];
        }
      });
    }
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || selectedProperties.length === 0) {
      setNotification('Please write a message and select recipients.');
      return;
    }

    const newBroadcast: Broadcast = {
      id: `bc-${Date.now()}`,
      message: message.trim(),
      dateSent: new Date().toISOString(),
      targetPropertyIds: selectedProperties,
    };

    setBroadcasts(prev => [newBroadcast, ...prev]);
    
    const targetTenants = selectedProperties.includes('all')
        ? tenants
        : tenants.filter(t => selectedProperties.includes(t.propertyId));

    if (targetTenants.length > 0) {
        sendBroadcastEmail(targetTenants, newBroadcast);
    }
    
    const recipientCount = selectedProperties.includes('all') ? 'all tenants' : `${selectedProperties.length} properties`;
    setNotification(`Broadcast sent to ${recipientCount}.`);
    
    // Reset form
    setMessage('');
    setSelectedProperties(['all']);
  };

  const getTargetDescription = (targetIds: string[]) => {
    if (targetIds.includes('all')) {
      return 'All Properties';
    }
    return targetIds.map(id => properties.find(p => p.id === id)?.address || 'Unknown Property').join(', ');
  };
  
  const sortedBroadcasts = [...broadcasts].sort((a,b) => new Date(b.dateSent).getTime() - new Date(a.dateSent).getTime());

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Create Broadcast Form */}
      <div className="lg:col-span-1">
        <form onSubmit={handleSendBroadcast} className="glass-effect p-6 rounded-xl space-y-6 sticky top-8">
          <h3 className="text-xl font-semibold text-text-primary">Create Broadcast</h3>
          
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-text-secondary mb-2">Message</label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              placeholder="Type your announcement here..."
              className="w-full bg-secondary border-border-color text-text-primary rounded-md p-3 focus:ring-accent focus:border-accent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Send To</label>
            <div className="space-y-2 max-h-48 overflow-y-auto p-3 bg-secondary/50 rounded-lg border border-border-color">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="all-properties"
                  checked={selectedProperties.includes('all')}
                  onChange={() => handlePropertySelection('all')}
                  className="h-4 w-4 rounded bg-secondary border-border-color text-accent focus:ring-accent"
                />
                <label htmlFor="all-properties" className="ml-3 text-sm font-medium text-text-primary">All Tenants</label>
              </div>
              {properties.map(p => (
                <div key={p.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={p.id}
                    checked={selectedProperties.includes(p.id)}
                    onChange={() => handlePropertySelection(p.id)}
                    disabled={selectedProperties.includes('all')}
                    className="h-4 w-4 rounded bg-secondary border-border-color text-accent focus:ring-accent disabled:opacity-50"
                  />
                  <label htmlFor={p.id} className={`ml-3 text-sm ${selectedProperties.includes('all') ? 'text-text-secondary' : 'text-text-primary'}`}>{p.address}</label>
                </div>
              ))}
            </div>
          </div>
          
          <button type="submit" className="w-full bg-accent text-primary font-semibold py-3 px-4 rounded-lg hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20">
            Send Broadcast
          </button>
        </form>
      </div>

      {/* Broadcast History */}
      <div className="lg:col-span-2">
        <div className="glass-effect p-6 rounded-xl">
            <h3 className="text-xl font-semibold text-text-primary mb-4">Broadcast History</h3>
            <div className="space-y-4">
                {sortedBroadcasts.length > 0 ? sortedBroadcasts.map(b => (
                    <div key={b.id} className="p-4 bg-secondary/50 rounded-lg">
                        <p className="text-sm text-text-primary mb-2">{b.message}</p>
                        <div className="flex justify-between items-end text-xs text-text-secondary border-t border-border-color pt-2 mt-2">
                            <span className="font-medium">To: <span className="text-accent/80">{getTargetDescription(b.targetPropertyIds)}</span></span>
                            <span>{new Date(b.dateSent).toLocaleString()}</span>
                        </div>
                    </div>
                )) : (
                    <p className="text-center text-text-secondary py-8">No broadcasts have been sent yet.</p>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default BroadcastsViewAdmin;
