import React, { useState, useMemo } from 'react';
import type { Payment, Tenant, Property } from '../types';
import Modal from './Modal';
import TenantPaymentHistoryModal from './TenantPaymentHistoryModal';
import { sendPaymentConfirmationEmail } from '../services/emailService';
import StatCard from './StatCard';
import { DollarSignIcon, UsersIcon, TrendingUpIcon, EditIcon } from './icons';

interface PaymentsViewProps {
  payments: Payment[];
  setPayments: React.Dispatch<React.SetStateAction<Payment[]>>;
  tenants: Tenant[];
  properties: Property[];
  setNotification: (message: string) => void;
}

const PaymentsView: React.FC<PaymentsViewProps> = ({ payments, setPayments, tenants, properties, setNotification }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  
  const [selectedTenantForHistory, setSelectedTenantForHistory] = useState<Tenant | null>(null);
  const [paymentToEdit, setPaymentToEdit] = useState<Payment | null>(null);
  const [editedPaymentData, setEditedPaymentData] = useState({ amountPaid: '', method: 'Bank Transfer' });
  
  const [newPayment, setNewPayment] = useState({ tenantId: '', amountPaid: '', method: 'Bank Transfer' as Payment['method'], sendNotification: true });
  const [filter, setFilter] = useState('All');

  // --- DERIVED DATA & CALCULATIONS ---
  const filteredPayments = useMemo(() => {
    return payments.filter(p => filter === 'All' || p.status === filter);
  }, [payments, filter]);

  const sortedPayments = [...filteredPayments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const financialStats = useMemo(() => {
    const relevantPayments = filter === 'All' ? payments : filteredPayments;
    const totalPaid = relevantPayments.reduce((sum, p) => sum + p.amountPaid, 0);
    const totalDue = relevantPayments.reduce((sum, p) => sum + p.amountDue, 0);
    const collectionRate = totalDue > 0 ? (totalPaid / totalDue) * 100 : 0;

    const tenantBalances = tenants.reduce((acc, tenant) => {
        const tenantPayments = payments.filter(p => p.tenantId === tenant.id);
        const totalBilled = tenantPayments.reduce((sum, p) => sum + p.amountDue, 0);
        const totalTenantPaid = tenantPayments.reduce((sum, p) => sum + p.amountPaid, 0);
        acc[tenant.id] = totalBilled - totalTenantPaid;
        return acc;
    }, {} as Record<string, number>);

    const totalOutstanding = Object.values(tenantBalances).filter(balance => balance > 0).reduce((sum, balance) => sum + balance, 0);

    return { totalPaid, totalOutstanding, collectionRate };
  }, [payments, tenants, filter, filteredPayments]);

  const getTenantInfo = (tenantId: string) => {
    const tenant = tenants.find(t => t.id === tenantId);
    if (!tenant) return { name: 'N/A', propertyAddress: 'N/A', roomNumber: 'N/A' };
    const property = properties.find(p => p.id === tenant.propertyId);
    const room = property?.rooms.find(r => r.id === tenant.roomId);
    return { name: tenant.name, propertyAddress: property?.address || 'N/A', roomNumber: room?.roomNumber || 'N/A' };
  };

  // --- MODAL HANDLERS ---
  const handleOpenEditModal = (payment: Payment) => {
    setPaymentToEdit(payment);
    setEditedPaymentData({ amountPaid: String(payment.amountPaid), method: payment.method });
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setPaymentToEdit(null);
  };

  const openHistoryModal = (tenantId: string) => {
      const tenant = tenants.find(t => t.id === tenantId);
      if (tenant) {
          setSelectedTenantForHistory(tenant);
          setIsHistoryModalOpen(true);
      }
  };

  // --- FORM HANDLERS ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    // @ts-ignore
    setNewPayment(prev => ({ ...prev, [name]: isCheckbox ? e.target.checked : value }));
  };
  
  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditedPaymentData(prev => ({...prev, [name]: value}));
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const tenant = tenants.find(t => t.id === newPayment.tenantId);
    if (!tenant) return;

    const property = properties.find(p => p.id === tenant.propertyId);
    const room = property?.rooms.find(r => r.id === tenant.roomId);
    if (!room) return;
    
    const amountPaid = parseFloat(newPayment.amountPaid);
    const amountDue = room.rent;

    if (!isNaN(amountPaid) && amountPaid > 0) {
      const paymentToAdd: Payment = {
        id: `pay${Date.now()}`,
        tenantId: newPayment.tenantId,
        amountPaid,
        amountDue,
        date: new Date().toISOString(),
        status: amountPaid >= amountDue ? 'Paid' : 'Partially Paid',
        method: newPayment.method,
      };
      setPayments(prev => [paymentToAdd, ...prev]);
      
      if (newPayment.sendNotification) {
          sendPaymentConfirmationEmail(tenant, paymentToAdd);
      }

      setIsAddModalOpen(false);
      setNewPayment({ tenantId: '', amountPaid: '', method: 'Bank Transfer', sendNotification: true });
      setNotification(`Payment of UGX ${amountPaid.toLocaleString()} recorded for ${tenant.name}.`);
    }
  };

  const handleSaveEditPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentToEdit) return;
    
    const amountPaid = parseFloat(editedPaymentData.amountPaid);
    if (isNaN(amountPaid) || amountPaid < 0) {
        setNotification('Invalid amount entered.');
        return;
    }

    setPayments(prev => prev.map(p => {
        if (p.id === paymentToEdit.id) {
            return {
                ...p,
                amountPaid: amountPaid,
                method: editedPaymentData.method as Payment['method'],
                status: amountPaid >= p.amountDue ? 'Paid' : 'Partially Paid',
            };
        }
        return p;
    }));
    
    setNotification('Payment updated successfully.');
    handleCloseEditModal();
  };

  const statusClasses: { [key: string]: string } = {
    'Paid': 'bg-status-green/10 text-status-green',
    'Overdue': 'bg-status-red/20 text-status-red',
    'Partially Paid': 'bg-status-yellow/10 text-status-yellow',
  };

  return (
    <div className="space-y-8">
      {/* Financial Stats Dashboard */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard title="Total Paid" value={`UGX ${financialStats.totalPaid.toLocaleString()}`} Icon={DollarSignIcon} color="text-status-green" />
          <StatCard title="Total Outstanding" value={`UGX ${financialStats.totalOutstanding.toLocaleString()}`} Icon={UsersIcon} color="text-status-red" />
          <StatCard title="Collection Rate" value={`${financialStats.collectionRate.toFixed(1)}%`} Icon={TrendingUpIcon} color="text-accent" />
       </div>

      {/* Filters and Actions */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="glass-effect p-2 rounded-xl flex space-x-1">
            {['All', 'Paid', 'Partially Paid', 'Overdue'].map(status => (
                <button 
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors ${filter === status ? 'bg-accent text-primary shadow' : 'text-text-secondary hover:bg-secondary/80'}`}
                >
                    {status}
                </button>
            ))}
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-accent text-primary font-semibold py-2 px-5 rounded-lg hover:bg-accent-hover transition-colors shadow-lg shadow-accent/20 w-full md:w-auto"
        >
          Record Payment
        </button>
      </div>

      {/* Payments Table */}
      <div className="glass-effect rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-secondary/70">
              <tr>
                <th className="p-4 font-semibold text-text-secondary text-sm">Tenant / Property</th>
                <th className="p-4 font-semibold text-text-secondary text-sm">Amount Paid</th>
                <th className="p-4 font-semibold text-text-secondary text-sm">Amount Due</th>
                <th className="p-4 font-semibold text-text-secondary text-sm">Date</th>
                <th className="p-4 font-semibold text-text-secondary text-sm">Status</th>
                <th className="p-4 font-semibold text-text-secondary text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedPayments.map(payment => {
                const { name, propertyAddress, roomNumber } = getTenantInfo(payment.tenantId);
                return (
                  <tr key={payment.id} className="border-t border-border-color hover:bg-secondary/50">
                    <td className="p-4">
                      <button onClick={() => openHistoryModal(payment.tenantId)} className="text-accent hover:underline font-semibold">{name}</button>
                      <p className="text-xs text-text-secondary truncate">{propertyAddress} - Room {roomNumber}</p>
                    </td>
                    <td className="p-4 text-status-green font-semibold font-mono">UGX {payment.amountPaid.toLocaleString()}</td>
                    <td className="p-4 text-text-secondary font-mono">UGX {payment.amountDue.toLocaleString()}</td>
                    <td className="p-4 text-text-secondary">{new Date(payment.date).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusClasses[payment.status]}`}>{payment.status}</span>
                    </td>
                    <td className="p-4">
                        <button onClick={() => handleOpenEditModal(payment)} className="text-text-secondary hover:text-accent transition-colors">
                            <EditIcon className="w-5 h-5" />
                        </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Payment Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Record New Payment">
        <form onSubmit={handleAddPayment} className="space-y-4">
          <div>
            <label htmlFor="tenantId" className="block text-sm font-medium text-text-secondary">Tenant</label>
            <select name="tenantId" value={newPayment.tenantId} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required>
              <option value="">Select a tenant</option>
              {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="amountPaid" className="block text-sm font-medium text-text-secondary">Amount Paid (UGX)</label>
            <input type="number" name="amountPaid" value={newPayment.amountPaid} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required />
          </div>
          <div>
            <label htmlFor="method" className="block text-sm font-medium text-text-secondary">Payment Method</label>
            <select name="method" value={newPayment.method} onChange={handleInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2">
              <option>Bank Transfer</option>
              <option>Cash</option>
              <option>Mobile Money</option>
            </select>
          </div>
           <div className="flex items-center pt-2">
                <input
                  type="checkbox"
                  id="sendNotification"
                  name="sendNotification"
                  checked={newPayment.sendNotification}
                  onChange={handleInputChange}
                  className="h-4 w-4 rounded bg-secondary border-border-color text-accent focus:ring-accent"
                />
                <label htmlFor="sendNotification" className="ml-3 text-sm font-medium text-text-secondary">Send confirmation email to tenant</label>
            </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button type="button" onClick={() => setIsAddModalOpen(false)} className="bg-secondary text-text-primary font-semibold py-2 px-4 rounded-lg hover:bg-border-color">Cancel</button>
            <button type="submit" className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover">Record Payment</button>
          </div>
        </form>
      </Modal>
      
      {/* Edit Payment Modal */}
      {paymentToEdit && (
         <Modal isOpen={isEditModalOpen} onClose={handleCloseEditModal} title={`Edit Payment for ${getTenantInfo(paymentToEdit.tenantId).name}`}>
            <form onSubmit={handleSaveEditPayment} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-text-secondary">Amount Due</label>
                    <p className="mt-1 text-text-primary font-mono p-2 bg-primary/50 rounded-md">UGX {paymentToEdit.amountDue.toLocaleString()}</p>
                </div>
                <div>
                    <label htmlFor="amountPaid" className="block text-sm font-medium text-text-secondary">Amount Paid (UGX)</label>
                    <input type="number" name="amountPaid" value={editedPaymentData.amountPaid} onChange={handleEditInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2" required />
                </div>
                <div>
                    <label htmlFor="method" className="block text-sm font-medium text-text-secondary">Payment Method</label>
                    <select name="method" value={editedPaymentData.method} onChange={handleEditInputChange} className="mt-1 w-full bg-secondary border-border-color text-text-primary rounded-md p-2">
                        <option>Bank Transfer</option>
                        <option>Cash</option>
                        <option>Mobile Money</option>
                    </select>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={handleCloseEditModal} className="bg-secondary text-text-primary font-semibold py-2 px-4 rounded-lg hover:bg-border-color">Cancel</button>
                    <button type="submit" className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover">Save Changes</button>
                </div>
            </form>
         </Modal>
      )}
      
      {selectedTenantForHistory && (
        <TenantPaymentHistoryModal
            isOpen={isHistoryModalOpen}
            onClose={() => setIsHistoryModalOpen(false)}
            tenant={selectedTenantForHistory}
            payments={payments.filter(p => p.tenantId === selectedTenantForHistory.id)}
        />
      )}
    </div>
  );
};

export default PaymentsView;