import React, { useState, useMemo } from 'react';
import type { Tenant, Property, Payment, Room } from '../types';
import Modal from './Modal';
import TenantDetailModal from './TenantDetailModal';
import { TrashIcon } from './icons';

interface TenantsViewProps {
  tenants: Tenant[];
  setTenants: React.Dispatch<React.SetStateAction<Tenant[]>>;
  properties: Property[];
  setProperties: React.Dispatch<React.SetStateAction<Property[]>>;
  payments: Payment[];
  setNotification: (message: string) => void;
}

const TenantsView: React.FC<TenantsViewProps> = ({ tenants, setTenants, properties, setProperties, payments, setNotification }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [newTenant, setNewTenant] = useState({ name: '', email: '', password: '', phone: '', propertyId: '', roomId: '' });
  const [emailError, setEmailError] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);
  const [filterVerified, setFilterVerified] = useState(false);

  const filteredTenants = useMemo(() => {
    return tenants.filter(tenant => !filterVerified || tenant.verificationStatus === 'Verified');
  }, [tenants, filterVerified]);
  
  const tenantsByProperty = useMemo(() => {
    return properties.reduce((acc, property) => {
      const propertyTenants = filteredTenants.filter(t => t.propertyId === property.id);
      if (propertyTenants.length > 0) {
        acc[property.id] = propertyTenants;
      }
      return acc;
    }, {} as { [key: string]: Tenant[] });
  }, [filteredTenants, properties]);

  const availableRooms = useMemo(() => {
    if (!newTenant.propertyId) return [];
    const selectedProperty = properties.find(p => p.id === newTenant.propertyId);
    return selectedProperty ? selectedProperty.rooms.filter(r => !r.isOccupied) : [];
  }, [newTenant.propertyId, properties]);


  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'email') setEmailError('');
    // If property is changed, reset room selection
    if (name === 'propertyId') {
        setNewTenant(prev => ({ ...prev, roomId: '', [name]: value }));
    } else {
        setNewTenant(prev => ({ ...prev, [name]: value }));
    }
  };
  
  const handleViewDetails = (tenant: Tenant) => {
    setSelectedTenant(tenant);
    setIsDetailModalOpen(true);
  };

  const handleAddTenant = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail(newTenant.email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    if (newTenant.name && newTenant.email && newTenant.password && newTenant.propertyId && newTenant.roomId) {
      const tenantToAdd: Tenant = {
        id: `t${Date.now()}`,
        name: newTenant.name,
        email: newTenant.email,
        password: newTenant.password,
        phone: newTenant.phone,
        propertyId: newTenant.propertyId,
        roomId: newTenant.roomId,
        verificationStatus: 'Unverified',
      };
      setTenants(prev => [...prev, tenantToAdd]);

      // Mark the room as occupied
      setProperties(prevProperties => prevProperties.map(p => {
        if (p.id === newTenant.propertyId) {
          return {
            ...p,
            rooms: p.rooms.map(r => r.id === newTenant.roomId ? { ...r, isOccupied: true } : r)
          };
        }
        return p;
      }));
      
      setNotification(`Tenant "${newTenant.name}" added successfully.`);
      handleCloseAddModal();
    }
  };
  
  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setEmailError('');
    setNewTenant({ name: '', email: '', password: '', phone: '', propertyId: '', roomId: '' });
  };

  const handleOpenDeleteModal = (tenant: Tenant) => {
    setTenantToDelete(tenant);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (tenantToDelete) {
        setTenants(prev => prev.filter(t => t.id !== tenantToDelete.id));
        // Mark the room as unoccupied again
        setProperties(prevProperties => prevProperties.map(p => {
            if (p.id === tenantToDelete.propertyId) {
                return {
                    ...p,
                    rooms: p.rooms.map(r => r.id === tenantToDelete.roomId ? { ...r, isOccupied: false } : r)
                };
            }
            return p;
        }));
        setNotification(`Tenant "${tenantToDelete.name}" has been deleted.`);
        handleCloseDeleteModal();
    }
  };

  const handleCloseDeleteModal = () => {
    setTenantToDelete(null);
    setIsDeleteModalOpen(false);
  };
  
  const handleToggleVerification = (tenantId: string) => {
    setTenants(prev => prev.map(t => {
        if (t.id === tenantId) {
            const newStatus = t.verificationStatus === 'Verified' ? 'Unverified' : 'Verified';
            setNotification(`Tenant "${t.name}" marked as ${newStatus}.`);
            return { ...t, verificationStatus: newStatus };
        }
        return t;
    }));
  };
  
  const getRoomNumber = (tenant: Tenant): string => {
    const property = properties.find(p => p.id === tenant.propertyId);
    if (property) {
        const room = property.rooms.find(r => r.id === tenant.roomId);
        return room?.roomNumber || 'N/A';
    }
    return 'N/A';
  };


  return (
    <div>
      <div className="flex justify-end mb-6 items-center space-x-4">
        <label className="flex items-center space-x-2 text-sm font-medium text-text-secondary cursor-pointer">
            <input 
                type="checkbox" 
                checked={filterVerified} 
                onChange={e => setFilterVerified(e.target.checked)} 
                className="h-4 w-4 rounded bg-secondary border-border-color text-accent focus:ring-accent"
            />
            <span>Show Verified Only</span>
        </label>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20"
        >
          Add New Tenant
        </button>
      </div>

      <div className="space-y-8">
        {Object.keys(tenantsByProperty).length > 0 ? (
            Object.entries(tenantsByProperty).map(([propertyId, propertyTenants]) => {
                const property = properties.find(p => p.id === propertyId);
                if (!property) return null;
                return (
                    <div key={property.id} className="glass-effect rounded-xl overflow-hidden">
                        <div className="p-4 bg-secondary/50 flex items-center space-x-4 border-b border-border-color">
                            <img src={property.imageUrl} alt={property.address} className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
                            <div>
                                <h3 className="text-lg font-semibold text-text-primary">{property.address}</h3>
                                <p className="text-sm text-text-secondary">{property.type}</p>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-secondary/20">
                                    <tr>
                                        <th className="p-4 font-semibold text-text-secondary text-sm">Name</th>
                                        <th className="p-4 font-semibold text-text-secondary text-sm">Room #</th>
                                        <th className="p-4 font-semibold text-text-secondary text-sm">Contact</th>
                                        <th className="p-4 font-semibold text-text-secondary text-sm">Status</th>
                                        <th className="p-4 font-semibold text-text-secondary text-sm">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {propertyTenants.map(tenant => (
                                        <tr key={tenant.id} className="border-t border-border-color hover:bg-secondary/50">
                                            <td className="p-4 text-text-primary">{tenant.name}</td>
                                            <td className="p-4 text-text-secondary font-mono">{getRoomNumber(tenant)}</td>
                                            <td className="p-4">
                                                <div className="text-sm">
                                                    <p className="text-text-primary">{tenant.email}</p>
                                                    <p className="text-text-secondary">{tenant.phone}</p>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className={`text-xs font-medium px-3 py-1 rounded-full ${tenant.verificationStatus === 'Verified' ? 'bg-status-green/10 text-status-green' : 'bg-status-yellow/10 text-status-yellow'}`}>
                                                    {tenant.verificationStatus}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center space-x-4">
                                                    <button onClick={() => handleViewDetails(tenant)} className="text-accent hover:text-accent-hover font-semibold text-sm">Details</button>
                                                    <button onClick={() => handleToggleVerification(tenant.id)} className="text-sm font-semibold text-accent hover:text-accent-hover">
                                                    {tenant.verificationStatus === 'Verified' ? 'Unverify' : 'Verify'}
                                                    </button>
                                                    <button onClick={() => handleOpenDeleteModal(tenant)} className="text-text-secondary hover:text-status-red transition-colors">
                                                        <TrashIcon className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            })
        ) : (
             <div className="text-center p-12 glass-effect rounded-xl">
                <p className="text-text-secondary">No tenants match the current filters.</p>
            </div>
        )}
      </div>


      <Modal isOpen={isAddModalOpen} onClose={handleCloseAddModal} title="Add New Tenant">
        <form onSubmit={handleAddTenant} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-text-secondary">Full Name</label>
                <input type="text" name="name" value={newTenant.name} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-text-secondary">Phone</label>
                <input type="tel" name="phone" value={newTenant.phone} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" />
              </div>
            </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-text-secondary">Email</label>
            <input type="email" name="email" value={newTenant.email} onChange={handleInputChange} className={`mt-1 w-full bg-secondary text-text-primary rounded-md p-2 border ${emailError ? 'border-status-red' : 'border-border-color'}`} required />
            {emailError && <p className="mt-1 text-sm text-status-red">{emailError}</p>}
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-text-secondary">Set Initial Password</label>
            <input type="password" name="password" value={newTenant.password} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="propertyId" className="block text-sm font-medium text-text-secondary">Property</label>
                <select name="propertyId" value={newTenant.propertyId} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required>
                  <option value="">Select a property</option>
                  {properties.map(p => <option key={p.id} value={p.id}>{p.address}</option>)}
                </select>
              </div>
               <div>
                <label htmlFor="roomId" className="block text-sm font-medium text-text-secondary">Available Room</label>
                <select name="roomId" value={newTenant.roomId} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required disabled={!newTenant.propertyId}>
                  <option value="">Select a room</option>
                  {availableRooms.map(r => <option key={r.id} value={r.id}>{r.roomNumber} - UGX {r.rent.toLocaleString()}</option>)}
                </select>
              </div>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={handleCloseAddModal} className="bg-secondary text-text-primary font-semibold py-2 px-4 rounded-lg hover:bg-border-color">Cancel</button>
            <button type="submit" className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover">Add Tenant</button>
          </div>
        </form>
      </Modal>
      
      {selectedTenant && (
        <TenantDetailModal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          tenant={selectedTenant}
          property={properties.find(p => p.id === selectedTenant.propertyId) || null}
          paymentHistory={payments.filter(p => p.tenantId === selectedTenant.id)}
        />
      )}

      {tenantToDelete && (
        <Modal isOpen={isDeleteModalOpen} onClose={handleCloseDeleteModal} title="Confirm Deletion">
            <div className="text-center">
                <p className="text-text-secondary mb-6">
                    Are you sure you want to delete the tenant "{tenantToDelete?.name}"? This action will also mark their room as unoccupied and cannot be undone.
                </p>
                <div className="flex justify-center space-x-4">
                    <button onClick={handleCloseDeleteModal} className="bg-secondary text-text-primary font-semibold py-2 px-6 rounded-lg hover:bg-border-color">
                        Cancel
                    </button>
                    <button onClick={handleConfirmDelete} className="bg-status-red text-white font-semibold py-2 px-6 rounded-lg hover:bg-red-700">
                        Delete
                    </button>
                </div>
            </div>
        </Modal>
      )}
    </div>
  );
};

export default TenantsView;