import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Stats from './components/Stats';
import HowItWorks from './components/HowItWorks';
import ToolsGrid from './components/ToolsGrid';
import Categories from './components/Categories';
import AboutUs from './components/AboutUs';
import CTABanner from './components/CTABanner';
import Footer from './components/Footer';
import { ProfileModal } from "./components/AuthModals";
import PremiumPage from './components/PremiumPage';
import PointsPage from './components/PointsPage';
import ToolRequestBoard from './components/ToolRequestBoard';
import NotificationsPage from './components/NotificationsPage';
import WalletPage from './pages/WalletPage';
import AdminLogin from './components/AdminLogin';
import AdminRoute from './components/AdminRoute';
import AdminApp from './components/AdminApp';
import ReservationsPage from './pages/ReservationsPage';
import HelpPage from './pages/HelpPage';
import HelpButton from './components/HelpButton';
import HelpModal from './components/HelpModal';
function MainContent() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [ctaModal, setCtaModal] = useState(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [currentPage, setCurrentPage] = useState('home'); // 'home' | 'premium' | 'requests' | 'notifications' | 'wallet' | 'reservations' | 'help'

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <Navbar onSearch={(q) => { setSearchQuery(q); setSelectedCategory(null); setCurrentPage('tools'); window.scrollTo(0, 0); }} onNavigateHome={() => { setSearchQuery(''); setSelectedCategory(null); setCurrentPage('home'); window.scrollTo(0, 0); }} onNavigatePremium={() => setCurrentPage('premium')} onNavigatePoints={() => setCurrentPage('points')} onNavigateRequests={() => setCurrentPage('requests')} onNavigateNotifications={() => setCurrentPage('notifications')} onNavigateWallet={() => setCurrentPage('wallet')} onNavigateReservations={() => setCurrentPage('reservations')} onNavigateHelp={() => setCurrentPage('help')} />
      
      {currentPage === 'home' && (
        <>
          <Hero
            onBrowse={() => scrollTo('tools-sec')}
            onHowItWorks={() => scrollTo('how')}
          />
          <Stats />
          <HowItWorks />
          <ToolsGrid homeMode={true} onViewAll={(cat = null) => { setSelectedCategory(cat); setSearchQuery(''); setCurrentPage('tools'); window.scrollTo(0, 0); }} searchQuery={searchQuery} selectedCategory={selectedCategory} onClearCategory={() => setSelectedCategory(null)} />
          <Categories onFilter={(cat) => { setSelectedCategory(cat); setSearchQuery(''); setCurrentPage('tools'); window.scrollTo(0, 0); }} />
          <AboutUs />
          
          {!user && (
            <CTABanner
              onRegister={() => setCtaModal('register')}
              onLogin={() => setCtaModal('login')}
            />
          )}
        </>
      )}

      {currentPage === 'tools' && (
        <div style={{ paddingTop: '80px', minHeight: '100vh', background: '#f8fafc' }}>
          <ToolsGrid homeMode={false} searchQuery={searchQuery} selectedCategory={selectedCategory} onClearCategory={() => setSelectedCategory(null)} />
        </div>
      )}

      {currentPage === 'premium' && <PremiumPage />}
      {currentPage === 'points' && <PointsPage />}
      {currentPage === 'requests' && <ToolRequestBoard />}
      {currentPage === 'notifications' && <NotificationsPage />}
      {currentPage === 'wallet' && <WalletPage />}
      {currentPage === 'reservations' && <ReservationsPage />}
      {currentPage === 'help' && <HelpPage />}
      
      <Footer onNavigateHelp={() => setCurrentPage('help')} />
      
      <HelpButton onClick={() => setShowHelpModal(true)} />
      {showHelpModal && <HelpModal onClose={() => setShowHelpModal(false)} />}
    </>
  );
}

import AuthPage from './pages/AuthPage';
import ProtectedRoute from './components/ProtectedRoute';


function App() {
  const path = window.location.pathname;

  if (path === '/auth') {
    return (
      <AuthProvider>
        <AuthPage />
      </AuthProvider>
    );
  }



  if (path === '/admin/login') {
    return (
      <AuthProvider>
        <AdminLogin />
      </AuthProvider>
    );
  }

  if (path.startsWith('/admin')) {
    return (
      <AuthProvider>
        <AdminRoute>
          <AdminApp />
        </AdminRoute>
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <ProtectedRoute>
        <MainContent />
      </ProtectedRoute>
    </AuthProvider>
  );
}

export default App;
