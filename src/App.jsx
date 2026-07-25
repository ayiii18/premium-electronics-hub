import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import StorefrontLayout from './components/storefront/StorefrontLayout';
import AdminLayout from './components/admin/AdminLayout';
import AuthModal from './components/AuthModal';

// Core content orchestrator
const AppContent = () => {
  const { activeView, userProfile } = useApp();

  return (
    <div className="flex flex-col min-h-screen relative">
      {/* Top Header Controls bar */}
      <Header />

      {/* Main viewport area */}
      <div className="flex-grow">
        {activeView === 'admin' && userProfile?.role === 'admin' ? (
          <AdminLayout />
        ) : (
          <StorefrontLayout />
        )}
      </div>

      <AuthModal />
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
