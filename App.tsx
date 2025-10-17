// FIX: Implemented the main App component which was previously a placeholder.
// This component now manages all application state, user authentication, and renders the appropriate views based on user role and navigation.
// This resolves the "Cannot find name 'App'" and "'App.tsx' is not a module" errors.
import React, { useState, useEffect, useMemo } from 'react';
import type { Page, Property, Tenant, Payment, User, MaintenanceRequest, Complaint, Broadcast } from './types';
import { 
  ADMIN_USER,
  INITIAL_PROPERTIES, 
  INITIAL_TENANTS, 
  INITIAL_PAYMENTS, 
  INITIAL_MAINTENANCE_REQUESTS, 
  INITIAL_COMPLAINTS,
  INITIAL_BROADCASTS,
} from './constants';
import { useLocalStorage } from './hooks/useLocalStorage';

// Component Imports
import Sidebar from './components/Sidebar';
import TenantSidebar from './components/tenant/TenantSidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PropertiesView from './components/PropertiesView';
import TenantsView from './components/TenantsView';
import PaymentsView from './components/PaymentsView';
import TaxCalculatorView from './components/TaxCalculatorView';
import Login from './components/Login';
import Notification from './components/Notification';
import MaintenanceViewAdmin from './components/maintenance/MaintenanceViewAdmin';
import MaintenanceViewTenant from './components/maintenance/MaintenanceViewTenant';
import ComplaintsViewAdmin from './components/complaints/ComplaintsViewAdmin';
import ComplaintsViewTenant from './components/complaints/ComplaintsViewTenant';
import TenantDashboard from './components/tenant/TenantDashboard';
import TenantPaymentsView from './components/tenant/TenantPaymentsView';
import ReportsView from './components/reports/ReportsView';
import BroadcastsViewAdmin from './components/broadcasts/BroadcastsViewAdmin';

const App: React.FC = () => {
  // --- STATE MANAGEMENT ---
  const [properties, setProperties] = useLocalStorage<Property[]>('nyumba-properties', INITIAL_PROPERTIES);
  const [tenants, setTenants] = useLocalStorage<Tenant[]>('nyumba-tenants', INITIAL_TENANTS);
  const [payments, setPayments] = useLocalStorage<Payment[]>('nyumba-payments', INITIAL_PAYMENTS);
  const [maintenanceRequests, setMaintenanceRequests] = useLocalStorage<MaintenanceRequest[]>('nyumba-maintenance', INITIAL_MAINTENANCE_REQUESTS);
  const [complaints, setComplaints] = useLocalStorage<Complaint[]>('nyumba-complaints', INITIAL_COMPLAINTS);
  const [broadcasts, setBroadcasts] = useLocalStorage<Broadcast[]>('nyumba-broadcasts', INITIAL_BROADCASTS);

  const [user, setUser] = useLocalStorage<User | null>('nyumba-user', null);
  
  const [currentPage, setCurrentPage] = useLocalStorage<Page>('nyumba-currentPage', 'Dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [notification, setNotification] = useState<string>('');
  
  // --- DERIVED STATE ---
  const currentTenant = useMemo(() => {
    if (user?.role === 'tenant') {
      return tenants.find(t => t.id === user.id);
    }
    return null;
  }, [user, tenants]);

  // --- EFFECTS ---
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    if (!user) {
        setCurrentPage('Dashboard'); // Reset page on logout
    }
  }, [user, setCurrentPage]);

  // --- HANDLERS ---
  const handleLogin = (email: string, password: string): User | null => {
    if (email.toLowerCase() === ADMIN_USER.email && password === ADMIN_USER.password) {
      setUser(ADMIN_USER);
      setCurrentPage('Dashboard');
      return ADMIN_USER;
    }
    const tenantUser = tenants.find(t => t.email.toLowerCase() === email.toLowerCase() && t.password === password);
    if (tenantUser) {
        const userForStorage: User = {
            id: tenantUser.id,
            name: tenantUser.name,
            email: tenantUser.email,
            password: tenantUser.password,
            role: 'tenant',
        };
        setUser(userForStorage);
        setCurrentPage('Dashboard');
        return userForStorage;
    }
    return null;
  };

  const handleLogout = () => {
    setUser(null);
  };

  // --- RENDER LOGIC ---
  const renderPage = () => {
    if (user?.role === 'admin') {
      switch (currentPage) {
        case 'Dashboard':
          return <Dashboard properties={properties} tenants={tenants} payments={payments} theme="dark" />;
        case 'Properties':
          return <PropertiesView properties={properties} setProperties={setProperties} />;
        case 'Tenants':
          return <TenantsView tenants={tenants} setTenants={setTenants} properties={properties} setProperties={setProperties} payments={payments} setNotification={setNotification} />;
        case 'Payments':
          return <PaymentsView payments={payments} setPayments={setPayments} tenants={tenants} properties={properties} setNotification={setNotification} />;
        case 'Broadcasts':
          return <BroadcastsViewAdmin broadcasts={broadcasts} setBroadcasts={setBroadcasts} properties={properties} tenants={tenants} setNotification={setNotification} />;
        case 'Maintenance':
          return <MaintenanceViewAdmin requests={maintenanceRequests} setRequests={setMaintenanceRequests} tenants={tenants} />;
        case 'Complaints':
          return <ComplaintsViewAdmin complaints={complaints} setComplaints={setComplaints} tenants={tenants} />;
        case 'Reports':
          return <ReportsView properties={properties} tenants={tenants} payments={payments} maintenanceRequests={maintenanceRequests} complaints={complaints} />;
        case 'Tax Calculator':
          return <TaxCalculatorView />;
        default:
          return <Dashboard properties={properties} tenants={tenants} payments={payments} theme="dark" />;
      }
    } else if (user?.role === 'tenant' && currentTenant) {
        const tenantBroadcasts = broadcasts.filter(b => b.targetPropertyIds.includes('all') || b.targetPropertyIds.includes(currentTenant.propertyId));
        switch (currentPage) {
            case 'Dashboard':
                return <TenantDashboard 
                    tenant={currentTenant} 
                    property={properties.find(p => p.id === currentTenant.propertyId)} 
                    payments={payments.filter(p => p.tenantId === user.id)}
                    maintenanceRequests={maintenanceRequests.filter(r => r.tenantId === user.id)}
                    complaints={complaints.filter(c => c.tenantId === user.id)}
                    broadcasts={tenantBroadcasts}
                />;
            case 'Payments':
                return <TenantPaymentsView payments={payments.filter(p => p.tenantId === user.id)} />;
            case 'Maintenance':
                return <MaintenanceViewTenant 
                    tenant={currentTenant} 
                    requests={maintenanceRequests.filter(r => r.tenantId === user.id)} 
                    setRequests={setMaintenanceRequests}
                    setNotification={setNotification}
                />;
            case 'Complaints':
                 return <ComplaintsViewTenant 
                    tenant={currentTenant}
                    complaints={complaints.filter(c => c.tenantId === user.id)}
                    setComplaints={setComplaints}
                    setNotification={setNotification}
                />;
            default:
                return <div>Page not found</div>
        }
    }
    return null;
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen text-text-primary font-sans">
      {notification && <Notification message={notification} />}

      {user.role === 'admin' ? (
        <Sidebar 
          isOpen={isSidebarOpen} 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage}
          onLogout={handleLogout}
          user={user}
        />
      ) : (
        <TenantSidebar
           isOpen={isSidebarOpen} 
           currentPage={currentPage} 
           setCurrentPage={setCurrentPage}
           onLogout={handleLogout}
           user={user}
        />
      )}
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          currentPage={currentPage} 
          user={user} 
          onToggleSidebar={() => setSidebarOpen(!isSidebarOpen)}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8">
          {renderPage()}
        </main>
      </div>
      {/* Sidebar overlay for mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default App;