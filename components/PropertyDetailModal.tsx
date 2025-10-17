import React, { useState, useEffect } from 'react';
import type { Property, Room } from '../types';
import Modal from './Modal';
import { TrashIcon, EditIcon, RoomIcon } from './icons';

interface PropertyDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property;
  onUpdateProperty: (updatedProperty: Property) => void;
}

const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({ isOpen, onClose, property, onUpdateProperty }) => {
  const [newRoom, setNewRoom] = useState({ roomNumber: '', rent: '' });
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [editingRoomData, setEditingRoomData] = useState({ roomNumber: '', rent: '' });

  useEffect(() => {
    if (!isOpen) {
      setNewRoom({ roomNumber: '', rent: '' });
      setEditingRoomId(null);
    }
  }, [isOpen]);

  const handleNewRoomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewRoom(prev => ({ ...prev, [name]: value }));
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const rent = parseFloat(newRoom.rent);
    if (newRoom.roomNumber && !isNaN(rent) && rent > 0) {
      const roomToAdd: Room = {
        id: `r${Date.now()}`,
        roomNumber: newRoom.roomNumber,
        rent: rent,
        isOccupied: false,
      };
      const updatedProperty = {
        ...property,
        rooms: [...property.rooms, roomToAdd],
      };
      onUpdateProperty(updatedProperty);
      setNewRoom({ roomNumber: '', rent: '' });
    }
  };

  const handleDeleteRoom = (roomId: string) => {
    const roomToDelete = property.rooms.find(r => r.id === roomId);
    if (roomToDelete && roomToDelete.isOccupied) {
      alert("Cannot delete an occupied room. Please remove the tenant first.");
      return;
    }
    
    const updatedProperty = {
      ...property,
      rooms: property.rooms.filter(r => r.id !== roomId),
    };
    onUpdateProperty(updatedProperty);
  };

  const handleStartEdit = (room: Room) => {
    setEditingRoomId(room.id);
    setEditingRoomData({ roomNumber: room.roomNumber, rent: String(room.rent) });
  };

  const handleEditRoomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditingRoomData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveEdit = (roomId: string) => {
    const rent = parseFloat(editingRoomData.rent);
    if (editingRoomData.roomNumber && !isNaN(rent) && rent > 0) {
      const updatedProperty = {
        ...property,
        rooms: property.rooms.map(r => 
          r.id === roomId 
            ? { ...r, roomNumber: editingRoomData.roomNumber, rent: rent } 
            : r
        ),
      };
      onUpdateProperty(updatedProperty);
      setEditingRoomId(null);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={property.address}>
        <div className="space-y-6">
            <div>
                <h4 className="text-lg font-semibold text-text-primary mb-3">Rooms</h4>
                <div className="bg-primary/50 rounded-lg max-h-64 overflow-y-auto border border-border-color">
                    {property.rooms.length > 0 ? (
                        <table className="w-full text-left text-sm">
                             <thead className="bg-secondary/70 sticky top-0 backdrop-blur-sm">
                                <tr>
                                    <th className="p-3 font-semibold text-text-secondary">Room #</th>
                                    <th className="p-3 font-semibold text-text-secondary">Rent (UGX)</th>
                                    <th className="p-3 font-semibold text-text-secondary">Status</th>
                                    <th className="p-3 font-semibold text-text-secondary">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {property.rooms.map(room => (
                                    <tr key={room.id} className="border-b border-border-color last:border-b-0">
                                        {editingRoomId === room.id ? (
                                            <>
                                                <td className="p-2">
                                                    <input type="text" name="roomNumber" value={editingRoomData.roomNumber} onChange={handleEditRoomChange} className="w-full bg-secondary border-border-color text-text-primary rounded-md p-1"/>
                                                </td>
                                                <td className="p-2">
                                                    <input type="number" name="rent" value={editingRoomData.rent} onChange={handleEditRoomChange} className="w-full bg-secondary border-border-color text-text-primary rounded-md p-1"/>
                                                </td>
                                                <td className="p-2">
                                                     <span className={`text-xs font-medium px-2 py-1 rounded-full ${room.isOccupied ? 'bg-status-red/20 text-status-red' : 'bg-status-green/10 text-status-green'}`}>
                                                        {room.isOccupied ? 'Occupied' : 'Vacant'}
                                                    </span>
                                                </td>
                                                <td className="p-2">
                                                    <div className="flex items-center space-x-2">
                                                        <button onClick={() => handleSaveEdit(room.id)} className="text-accent hover:text-accent-hover font-semibold">Save</button>
                                                        <button onClick={() => setEditingRoomId(null)} className="text-text-secondary hover:text-text-primary">Cancel</button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td className="p-3 text-text-primary font-mono">{room.roomNumber}</td>
                                                <td className="p-3 text-text-primary">{room.rent.toLocaleString()}</td>
                                                <td className="p-3">
                                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${room.isOccupied ? 'bg-status-red/20 text-status-red' : 'bg-status-green/10 text-status-green'}`}>
                                                        {room.isOccupied ? 'Occupied' : 'Vacant'}
                                                    </span>
                                                </td>
                                                <td className="p-3">
                                                    <div className="flex items-center space-x-4">
                                                        <button onClick={() => handleStartEdit(room)} className="text-text-secondary hover:text-accent disabled:opacity-50" disabled={room.isOccupied}>
                                                            <EditIcon className="w-4 h-4" />
                                                        </button>
                                                        <button onClick={() => handleDeleteRoom(room.id)} className="text-text-secondary hover:text-status-red disabled:opacity-50" disabled={room.isOccupied}>
                                                            <TrashIcon className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-6 text-center text-text-secondary">
                           <RoomIcon className="w-12 h-12 mx-auto text-border-color mb-2" />
                           <p>No rooms have been added to this property yet.</p>
                        </div>
                    )}
                </div>
            </div>

            <div>
                <h4 className="text-lg font-semibold text-text-primary mb-3">Add a New Room</h4>
                <form onSubmit={handleAddRoom} className="flex items-center space-x-3 bg-secondary/50 p-4 rounded-lg">
                    <input 
                        type="text"
                        name="roomNumber"
                        value={newRoom.roomNumber}
                        onChange={handleNewRoomChange}
                        placeholder="Room Number (e.g., A101)"
                        className="flex-1 bg-secondary border-border-color text-text-primary rounded-md p-2"
                        required
                    />
                    <input 
                        type="number"
                        name="rent"
                        value={newRoom.rent}
                        onChange={handleNewRoomChange}
                        placeholder="Monthly Rent (UGX)"
                        className="flex-1 bg-secondary border-border-color text-text-primary rounded-md p-2"
                        required
                    />
                    <button type="submit" className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover">Add Room</button>
                </form>
            </div>
        </div>
    </Modal>
  );
};

export default PropertyDetailModal;