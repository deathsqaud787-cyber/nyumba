import React, { useMemo } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import type { Property, Tenant, Payment, MaintenanceRequest, Complaint } from '../types';
import ComparisonStatCard from '../ComparisonStatCard';
import { DollarSignIcon, UsersIcon, BuildingIcon } from '../icons';


ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

interface ReportsViewProps {
  properties: Property[];
  tenants: Tenant[];
  payments: Payment[];
  maintenanceRequests: MaintenanceRequest[];
  complaints: Complaint[];
}

const ReportsView: React.FC<ReportsViewProps> = ({ properties, tenants, payments, maintenanceRequests, complaints }) => {
    
    // Financial Summary
    const financialSummary = useMemo(() => {
        const thisMonth = new Date().getMonth();
        const lastMonth = new Date(new Date().setMonth(thisMonth - 1)).getMonth();
        
        const incomeThisMonth = payments
            .filter(p => new Date(p.date).getMonth() === thisMonth)
            .reduce((sum, p) => sum + p.amountPaid, 0);

        const incomeLastMonth = payments
            .filter(p => new Date(p.date).getMonth() === lastMonth)
            .reduce((sum, p) => sum + p.amountPaid, 0);
            
        // FIX: Explicitly type the accumulator for `reduce` to ensure `tenantBalances` is correctly typed as `Record<string, number>`.
        // This resolves downstream type inference issues with `Object.values`, fixing the "Operator cannot be applied to types 'unknown' and 'number'" error.
        const tenantBalances = tenants.reduce<Record<string, number>>((acc, tenant) => {
            const tenantPayments = payments.filter(p => p.tenantId === tenant.id);
            const totalBilled = tenantPayments.reduce((sum, p) => sum + p.amountDue, 0);
            const totalTenantPaid = tenantPayments.reduce((sum, p) => sum + p.amountPaid, 0);
            acc[tenant.id] = totalBilled - totalTenantPaid;
            return acc;
        }, {});

        const totalOutstanding = Object.values(tenantBalances).filter(balance => balance > 0).reduce((sum, balance) => sum + balance, 0);

        const change = incomeLastMonth > 0 ? ((incomeThisMonth - incomeLastMonth) / incomeLastMonth) * 100 : incomeThisMonth > 0 ? 100 : 0;

        return {
            incomeThisMonth,
            totalOutstanding,
            change: change.toFixed(1),
            isPositive: change >= 0
        };
    }, [payments, tenants]);

    // Occupancy Rate
    const occupancy = useMemo(() => {
        const totalRooms = properties.reduce((sum, p) => sum + p.rooms.length, 0);
        const occupiedRooms = properties.reduce((sum, p) => sum + p.rooms.filter(r => r.isOccupied).length, 0);
        return totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;
    }, [properties]);
    
    // Bar Chart Data: Income per Property
    const incomePerPropertyData = useMemo(() => {
        const data = properties.map(property => {
            const propertyTenants = tenants.filter(t => t.propertyId === property.id);
            const propertyIncome = payments
                .filter(p => propertyTenants.some(t => t.id === p.tenantId))
                .reduce((sum, p) => sum + p.amountPaid, 0);
            return {
                label: property.address.split(',')[0], // Shorten address for label
                income: propertyIncome,
            };
        });

        return {
            labels: data.map(d => d.label),
            datasets: [{
                label: 'Total Income (UGX)',
                data: data.map(d => d.income),
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1,
            }]
        };
    }, [properties, tenants, payments]);

    // Pie Chart Data: Maintenance Request Status
    const maintenanceStatusData = useMemo(() => {
        const statuses = maintenanceRequests.reduce<Record<string, number>>((acc, req) => {
            acc[req.status] = (acc[req.status] || 0) + 1;
            return acc;
        }, {});
        
        return {
            labels: Object.keys(statuses),
            datasets: [{
                data: Object.values(statuses),
                backgroundColor: [
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                ],
            }]
        };
    }, [maintenanceRequests]);
    
    const chartOptions = (title: string) => ({
        responsive: true,
        plugins: {
            legend: { position: 'top' as const, labels: { color: '#e5e7eb'} },
            title: { display: true, text: title, color: '#e5e7eb', font: { size: 16 } },
        },
        scales: {
            y: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(156, 163, 175, 0.1)' } },
            x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(156, 163, 175, 0.1)' } },
        },
    });

    const pieChartOptions = (title: string) => ({
        responsive: true,
        plugins: {
            legend: { position: 'top' as const, labels: { color: '#e5e7eb'} },
            title: { display: true, text: title, color: '#e5e7eb', font: { size: 16 } },
        },
    });

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-text-primary tracking-wide">Reports & Analytics</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <ComparisonStatCard title="Income This Month" value={`UGX ${financialSummary.incomeThisMonth.toLocaleString()}`} Icon={DollarSignIcon} color="text-status-green" comparisonValue={`${financialSummary.change}%`} isPositive={financialSummary.isPositive} />
                <ComparisonStatCard title="Occupancy Rate" value={`${occupancy.toFixed(1)}%`} Icon={BuildingIcon} color="text-accent" comparisonValue="" isPositive={true} />
                <ComparisonStatCard title="Total Outstanding" value={`UGX ${financialSummary.totalOutstanding.toLocaleString()}`} Icon={UsersIcon} color="text-status-red" comparisonValue="" isPositive={false} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="glass-effect p-6 rounded-xl">
                    <Bar options={chartOptions('Total Income per Property')} data={incomePerPropertyData} />
                </div>
                <div className="glass-effect p-6 rounded-xl flex flex-col justify-center items-center">
                    <div className="w-full max-w-sm">
                        <Pie options={pieChartOptions('Maintenance Request Status')} data={maintenanceStatusData} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsView;