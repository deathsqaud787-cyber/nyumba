import React, { useState, useMemo } from 'react';
import type { Tenant, Property, Payment } from '../types';
import Modal from './Modal';
import TenantPaymentHistoryModal from './TenantPaymentHistoryModal';

interface TenantDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  tenant: Tenant;
  property: Property | null;
  paymentHistory: Payment[];
}

const TenantDetailModal: React.FC<TenantDetailModalProps> = ({ isOpen, onClose, tenant, property, paymentHistory }) => {
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const financialSnapshot = useMemo(() => {
    const totalBilled = paymentHistory.reduce((sum, p) => sum + p.amountDue, 0);
    const totalPaid = paymentHistory.reduce((sum, p) => sum + p.amountPaid, 0);
    const outstandingBalance = totalBilled - totalPaid;
    return { totalBilled, totalPaid, outstandingBalance };
  }, [paymentHistory]);


  if (!isOpen) return null;

  const room = property?.rooms.find(r => r.id === tenant.roomId);

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Tenant Details">
        <div className="space-y-4">
          <div className="p-4 bg-secondary/50 rounded-lg">
            <h3 className="text-xl font-semibold text-text-primary">{tenant.name}</h3>
            <span className={`text-xs font-medium px-2 py-1 rounded-full mt-1 inline-block ${tenant.verificationStatus === 'Verified' ? 'bg-status-green/10 text-status-green' : 'bg-status-yellow/10 text-status-yellow'}`}>
              {tenant.verificationStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-secondary/50 p-3 rounded-lg">
              <p className="font-medium text-text-secondary">Contact</p>
              <p className="text-text-primary">{tenant.email}</p>
              <p className="text-text-primary">{tenant.phone}</p>
            </div>
            <div className="bg-secondary/50 p-3 rounded-lg">
              <p className="font-medium text-text-secondary">Property</p>
              <p className="text-text-primary truncate">{property?.address || 'N/A'}</p>
              <p className="text-text-primary">Room: {room?.roomNumber || 'N/A'} (Rent: UGX {room?.rent.toLocaleString()})</p>
            </div>
          </div>
          
          {/* Financial Snapshot */}
           <div className="bg-secondary/50 p-4 rounded-lg">
                <h4 className="font-semibold text-text-primary mb-2">Financial Snapshot</h4>
                <div className="grid grid-cols-3 gap-2 text-center text-sm">
                    <div>
                        <p className="text-xs text-text-secondary">Total Billed</p>
                        <p className="font-semibold text-text-primary mt-1">UGX {financialSnapshot.totalBilled.toLocaleString()}</p>
                    </div>
                     <div>
                        <p className="text-xs text-text-secondary">Total Paid</p>
                        <p className="font-semibold text-status-green mt-1">UGX {financialSnapshot.totalPaid.toLocaleString()}</p>
                    </div>
                     <div>
                        <p className="text-xs text-text-secondary">Outstanding</p>
                        <p className={`font-semibold mt-1 ${financialSnapshot.outstandingBalance > 0 ? 'text-status-red' : 'text-text-primary'}`}>
                            UGX {financialSnapshot.outstandingBalance.toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={() => {
                onClose(); // Close this modal first
                setTimeout(() => setIsHistoryModalOpen(true), 150); // Open history modal after a short delay
              }}
              className="bg-accent text-primary font-semibold py-2 px-4 rounded-lg hover:bg-accent-hover"
            >
              View Full Payment History
            </button>
          </div>
        </div>
      </Modal>

      {/* This modal will be controlled separately to allow smooth transition */}
      <TenantPaymentHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        tenant={tenant}
        payments={paymentHistory}
      />
    </>
  );
};

export default TenantDetailModal;