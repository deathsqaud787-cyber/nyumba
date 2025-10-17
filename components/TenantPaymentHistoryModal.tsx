import React from 'react';
import type { Tenant, Payment } from '../types';
import Modal from './Modal';

interface TenantPaymentHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    tenant: Tenant;
    payments: Payment[];
}

const TenantPaymentHistoryModal: React.FC<TenantPaymentHistoryModalProps> = ({ isOpen, onClose, tenant, payments }) => {

    const sortedPayments = [...payments].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const statusClasses = {
        'Paid': 'bg-status-green/10 text-status-green',
        'Overdue': 'bg-status-red/20 text-status-red',
        'Partially Paid': 'bg-status-yellow/10 text-status-yellow',
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Payment History for ${tenant.name}`}>
            <div className="max-h-[60vh] overflow-y-auto border border-border-color rounded-lg">
                <table className="w-full text-left text-sm">
                    <thead className="bg-secondary/70 sticky top-0 backdrop-blur-sm">
                        <tr>
                            <th className="p-3 font-semibold text-text-secondary">Date</th>
                            <th className="p-3 font-semibold text-text-secondary">Amount Due</th>
                            <th className="p-3 font-semibold text-text-secondary">Amount Paid</th>
                            <th className="p-3 font-semibold text-text-secondary">Balance</th>
                            <th className="p-3 font-semibold text-text-secondary">Method</th>
                            <th className="p-3 font-semibold text-text-secondary">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedPayments.length > 0 ? (
                            sortedPayments.map(payment => {
                                const balance = payment.amountDue - payment.amountPaid;
                                return (
                                    <tr key={payment.id} className="border-b border-border-color last:border-b-0 hover:bg-secondary/50">
                                        <td className="p-3 text-text-secondary">{new Date(payment.date).toLocaleDateString()}</td>
                                        <td className="p-3 text-text-secondary">UGX {payment.amountDue.toLocaleString()}</td>
                                        <td className="p-3 font-medium text-status-green">UGX {payment.amountPaid.toLocaleString()}</td>
                                        <td className={`p-3 font-medium ${balance > 0 ? 'text-status-red' : 'text-text-secondary'}`}>UGX {balance.toLocaleString()}</td>
                                        <td className="p-3 text-text-secondary">{payment.method}</td>
                                        <td className="p-3">
                                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusClasses[payment.status]}`}>
                                                {payment.status}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={6} className="text-center p-8 text-text-secondary">
                                    No payment history found for this tenant.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Modal>
    );
};

export default TenantPaymentHistoryModal;