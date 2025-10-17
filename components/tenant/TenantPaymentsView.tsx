import React from 'react';
import type { Payment } from '../../types';

interface TenantPaymentsViewProps {
  payments: Payment[];
}

const TenantPaymentsView: React.FC<TenantPaymentsViewProps> = ({ payments }) => {
    
    const sortedPayments = [...payments].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const statusClasses = {
        'Paid': 'bg-status-green/10 text-status-green',
        'Overdue': 'bg-status-red/20 text-status-red',
        'Partially Paid': 'bg-status-yellow/10 text-status-yellow',
    };

    return (
        <div>
            <div className="glass-effect p-4 rounded-xl mb-6">
                 <h2 className="text-xl font-semibold text-text-primary">Your Payment History</h2>
            </div>
            
            <div className="glass-effect rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                        <thead className="bg-secondary/70">
                            <tr>
                                <th className="p-4 font-semibold text-text-secondary">Date</th>
                                <th className="p-4 font-semibold text-text-secondary">Amount Due</th>
                                <th className="p-4 font-semibold text-text-secondary">Amount Paid</th>
                                <th className="p-4 font-semibold text-text-secondary">Balance</th>
                                <th className="p-4 font-semibold text-text-secondary">Method</th>
                                <th className="p-4 font-semibold text-text-secondary">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedPayments.length > 0 ? (
                                sortedPayments.map(payment => {
                                    const balance = payment.amountDue - payment.amountPaid;
                                    return (
                                        <tr key={payment.id} className={`border-b border-border-color last:border-b-0 transition-colors duration-300 ${payment.status === 'Overdue' ? 'bg-status-red/10' : ''}`}>
                                            <td className="p-4 text-text-secondary">{new Date(payment.date).toLocaleDateString()}</td>
                                            <td className="p-4 text-text-secondary">UGX {payment.amountDue.toLocaleString()}</td>
                                            <td className="p-4 font-medium text-status-green">UGX {payment.amountPaid.toLocaleString()}</td>
                                            <td className={`p-4 font-medium ${balance > 0 ? 'text-status-red' : 'text-text-secondary'}`}>UGX {balance.toLocaleString()}</td>
                                            <td className="p-4 text-text-secondary">{payment.method}</td>
                                            <td className="p-4">
                                                <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusClasses[payment.status]}`}>
                                                    {payment.status}
                                                </span>
                                            </td>
                                        </tr>
                                    )
                                })
                            ) : (
                                <tr>
                                    <td colSpan={6} className="text-center p-8 text-text-secondary">
                                        You have no payment records.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TenantPaymentsView;