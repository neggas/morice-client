
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import HomePage from '@/components/HomePage';
import AuthPage from '@/components/AuthPage';
import LegalDisclaimerModal from '@/components/LegalDisclaimerModal';
import Chatbot from '@/components/Chatbot';
import ClientArea from '@/components/ClientArea';
import ProfilePage from '@/components/ProfilePage';
import AdminDashboard from '@/components/admin/AdminDashboard';
import SupportDashboard from '@/components/support/SupportDashboard';
import { toast } from '@/components/ui/use-toast';

function App() {
  const [currentView, setCurrentView] = useState('home');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [activeCase, setActiveCase] = useState(null);

  useEffect(() => {
    const disclaimerAccepted = sessionStorage.getItem('morice_disclaimer_accepted');
    if (!disclaimerAccepted) {
      setShowDisclaimer(true);
    }

    const savedUser = localStorage.getItem('morice_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setIsAuthenticated(true);
      setCurrentView('clientArea');
    }
  }, []);

  const handleAcceptDisclaimer = () => {
    sessionStorage.setItem('morice_disclaimer_accepted', 'true');
    setShowDisclaimer(false);
  };

  const handleLogin = (userData) => {
    let newUser;
    const existingUsers = JSON.parse(localStorage.getItem('morice_users') || '[]');
  
    if (userData.isLogin) {
      const foundUser = existingUsers.find(u => u.email === userData.email);
      if (foundUser) {
        newUser = foundUser;
      } else if (userData.email === 'admin@morice.ca' || userData.email === 'support@morice.ca') {
        // Special users
        newUser = {
          id: userData.email,
          name: userData.email === 'admin@morice.ca' ? 'Admin MORICE' : 'Support MORICE',
          firstName: userData.email === 'admin@morice.ca' ? 'Admin' : 'Support',
          lastName: 'MORICE',
          email: userData.email,
          profileType: userData.email === 'admin@morice.ca' ? 'admin' : 'support',
        };
      } else {
        toast({ title: "Erreur de connexion", description: "Aucun utilisateur trouvé avec cet e-mail.", variant: "destructive" });
        return;
      }
    } else {
       newUser = {
        id: `user-${Date.now()}`,
        name: `${userData.firstName} ${userData.lastName}`,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        profileType: userData.profileType,
        isVerifiedLawyer: userData.profileType === 'avocat' ? false : undefined,
        status: userData.profileType === 'avocat' ? 'pending_validation' : 'active',
        lawyerInfo: userData.profileType === 'avocat' ? {
          barNumber: userData.barNumber,
          province: userData.province,
          firm: userData.firm,
        } : undefined,
      };
      localStorage.setItem('morice_users', JSON.stringify([...existingUsers, newUser]));
       if(newUser.profileType === 'avocat') {
         toast({ title: "Inscription en attente", description: "Votre profil avocat est en cours de validation." });
       }
    }
    
    setUser(newUser);
    localStorage.setItem('morice_user', JSON.stringify(newUser));
    setIsAuthenticated(true);
    setCurrentView('clientArea');
  };

  const handleLogout = () => {
    localStorage.removeItem('morice_user');
    setUser(null);
    setIsAuthenticated(false);
    setCurrentView('home');
    setActiveCase(null);
  };

  const handleNavigate = (view) => {
    if ((view === 'clientArea' || view === 'admin' || view === 'support') && !isAuthenticated) {
        setCurrentView('auth');
    } else {
        setCurrentView(view);
    }
  };
  
  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('morice_user', JSON.stringify(updatedUser));
    const existingUsers = JSON.parse(localStorage.getItem('morice_users') || '[]');
    const userIndex = existingUsers.findIndex(u => u.id === updatedUser.id);
    if (userIndex > -1) {
      existingUsers[userIndex] = updatedUser;
      localStorage.setItem('morice_users', JSON.stringify(existingUsers));
    }
  };

  const renderView = () => {
    if (!isAuthenticated) {
      switch (currentView) {
        case 'auth':
          return <AuthPage onLogin={handleLogin} onNavigate={handleNavigate} />;
        default:
          return <HomePage onStartCase={() => handleNavigate('clientArea')} />;
      }
    }

    switch (currentView) {
      case 'profile':
        return <ProfilePage user={user} onBack={() => setCurrentView('clientArea')} onUpdateUser={handleUpdateUser} />;
      case 'admin':
        return <AdminDashboard user={user} />;
      case 'support':
        return <SupportDashboard user={user} />;
      case 'clientArea':
      default:
        return <ClientArea user={user} onLogout={handleLogout} activeCase={activeCase} setActiveCase={setActiveCase} />;
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <Helmet>
        <title>MORICE - Plateforme d'Arbitrage Virtuel par IA</title>
        <meta name="description" content="Résolvez vos conflits civils et commerciaux grâce à notre plateforme d'arbitrage virtuel alimentée par l'intelligence artificielle. Conforme au droit canadien." />
      </Helmet>

      <LegalDisclaimerModal isOpen={showDisclaimer} onAccept={handleAcceptDisclaimer} />

      <Header 
        currentView={currentView}
        isAuthenticated={isAuthenticated}
        user={user}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        onBackToHome={() => setCurrentView('home')}
        onBackToDashboard={() => setCurrentView('clientArea')}
      />

      <main className="pt-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Chatbot user={user} isAuthenticated={isAuthenticated} currentView={currentView} />
      <Toaster />
    </div>
  );
}

export default App;
