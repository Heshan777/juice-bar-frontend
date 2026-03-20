// client/src/App.jsx — Root with React Router, all modals wired
import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Menu from './components/Menu';
import Benefits from './components/Benefits';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import OrderModal from './components/OrderModal';
import AuthModal from './components/AuthModal';
import ReviewModal from './components/ReviewModal';
import MyOrders from './components/MyOrders';
import Toast from './components/Toast';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel';
import OrderTracking from './pages/OrderTracking';
import AdminDashboard from './pages/AdminDashboard';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import NotFound from './pages/NotFound';
import ProfileModal from './components/ProfileModal';
import BackToTop from './components/BackToTop';
import NetworkStatus from './components/NetworkStatus';

let _toastId = 0;

// Admin guard route
function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <AppBootScreen />;
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

function AppBootScreen() {
  return (
    <div className="app-boot" role="status" aria-live="polite">
      <div className="app-boot__spinner" />
      <p>Loading SplashBar...</p>
    </div>
  );
}

function HomePage({ showToast, cartOpen, orderOpen, authOpen, reviewOpen, ordersOpen, profileOpen,
  setCartOpen, setOrderOpen, setAuthOpen, setReviewOpen, setOrdersOpen, setProfileOpen,
  toasts, removeToast, onCheckout }) {
  return (
    <>
      <Navbar
        onCartOpen={() => setCartOpen(true)}
        onAuthOpen={() => setAuthOpen(true)}
        onOrdersOpen={() => setOrdersOpen(true)}
        onOrderOpen={() => setOrderOpen(true)}
        onProfileOpen={() => setProfileOpen(true)}
      />
      <main>
        <Hero />
        <About />
        <Menu showToast={showToast} />
        <Benefits />
        <Testimonials showToast={showToast} onReviewOpen={() => setReviewOpen(true)} />
        <Contact showToast={showToast} />
      </main>
      <Footer showToast={showToast} />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={onCheckout} />
      <OrderModal open={orderOpen} onClose={() => setOrderOpen(false)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} showToast={showToast} />
      <ReviewModal open={reviewOpen} onClose={() => setReviewOpen(false)} showToast={showToast} />
      <MyOrders open={ordersOpen} onClose={() => setOrdersOpen(false)} />
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} showToast={showToast} />
      <BackToTop />

      <div className="toast-container">
        {toasts.map(t => <Toast key={t.id} id={t.id} message={t.message} type={t.type} onRemove={removeToast} />)}
      </div>
    </>
  );
}

function AppContent() {
  const { loading } = useAuth();
  const [cartOpen, setCartOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++_toastId;
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const openCheckout = () => {
    setCartOpen(false);
    setTimeout(() => setOrderOpen(true), 300);
  };

  const shared = {
    showToast, cartOpen, orderOpen, authOpen, reviewOpen, ordersOpen, profileOpen,
    setCartOpen, setOrderOpen, setAuthOpen, setReviewOpen, setOrdersOpen, setProfileOpen,
    toasts, removeToast, onCheckout: openCheckout,
  };

  if (loading) {
    return <AppBootScreen />;
  }

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <NetworkStatus />
        <Routes>
          <Route path="/" element={<HomePage {...shared} />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/cancel" element={<PaymentCancel />} />
          <Route path="/track/:orderId" element={<OrderTracking />} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}
