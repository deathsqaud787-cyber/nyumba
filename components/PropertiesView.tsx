import React, { useState } from 'react';
import type { Property } from '../types';
import Modal from './Modal';
import PropertyDetailModal from './PropertyDetailModal';

interface PropertiesViewProps {
  properties: Property[];
  setProperties: React.Dispatch<React.SetStateAction<Property[]>>;
}

const PropertiesView: React.FC<PropertiesViewProps> = ({ properties, setProperties }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const [newProperty, setNewProperty] = useState({
    address: '',
    type: 'Apartment' as 'Apartment' | 'House' | 'Condo',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewProperty(prev => ({ ...prev, [name]: value }));
  };

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProperty.address) {
      const propertyToAdd: Property = {
        id: `p${Date.now()}`,
        address: newProperty.address,
        type: newProperty.type,
        imageUrl: `https://picsum.photos/seed/p${Date.now()}/400/300`,
        rooms: [],
      };
      setProperties(prev => [...prev, propertyToAdd]);
      setIsAddModalOpen(false);
      setNewProperty({ address: '', type: 'Apartment' });
    }
  };
  
  const handleOpenDetailModal = (property: Property) => {
    setSelectedProperty(property);
    setIsDetailModalOpen(true);
  };

  const handleUpdateProperty = (updatedProperty: Property) => {
    setProperties(prevProperties =>
      prevProperties.map(p => (p.id === updatedProperty.id ? updatedProperty : p))
    );
    // No need to close the modal here, it can be managed inside the modal or upon success
  };

  return (
    <div>
      <div className="flex justify-end mb-6">
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20"
        >
          Add New Property
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {properties.map(property => {
          const totalRooms = property.rooms.length;
          const occupiedRooms = property.rooms.filter(r => r.isOccupied).length;
          return (
            <button key={property.id} onClick={() => handleOpenDetailModal(property)} className="text-left glass-effect rounded-xl overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-opacity-50">
              <img src={property.imageUrl} alt={property.address} className="w-full h-48 object-cover" />
              <div className="p-4">
                <p className="text-lg font-semibold text-text-primary truncate">{property.address}</p>
                <p className="text-sm text-accent font-medium">{property.type}</p>
                <div className="mt-4 flex justify-between items-center text-text-secondary">
                  <span className="text-sm font-semibold text-text-primary">
                    {occupiedRooms} / {totalRooms} rooms occupied
                  </span>
                  <div className="w-24 bg-secondary rounded-full h-2.5">
                    <div className="bg-status-green h-2.5 rounded-full" style={{ width: `${totalRooms > 0 ? (occupiedRooms/totalRooms)*100 : 0}%`}}></div>
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>
      
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Property">
        <form onSubmit={handleAddProperty} className="space-y-4">
           <div>
              <label htmlFor="address" className="block text-sm font-medium text-text-secondary">Address</label>
              <input type="text" name="address" value={newProperty.address} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2 focus:ring-accent focus:border-accent" required />
            </div>
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-text-secondary">Type</label>
              <select name="type" value={newProperty.type} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2 focus:ring-accent focus:border-accent">
                <option>Apartment</option>
                <option>House</option>
                <option>Condo</option>
              </select>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="bg-secondary text-text-primary font-semibold py-2 px-4 rounded-lg hover:bg-border-color">Cancel</button>
                <button type="submit" className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover">Add Property</button>
            </div>
        </form>
      </Modal>

      {selectedProperty && (
        <PropertyDetailModal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          property={selectedProperty}
          onUpdateProperty={handleUpdateProperty}
        />
      )}
    </div>
  );
};

export default PropertiesView;