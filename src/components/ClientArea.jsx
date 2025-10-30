
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Briefcase, Gavel, User, Bell } from 'lucide-react';
import AnalysisCategory from '@/components/categories/AnalysisCategory';
import PleadingCategory from '@/components/categories/PleadingCategory';
import VirtualCourtCategory from '@/components/categories/VirtualCourtCategory';
import VirtualCourtRoom from '@/components/categories/VirtualCourtRoom';
import { Button } from '@/components/ui/button';

const ClientArea = ({ user, activeCase, setActiveCase }) => {
  const [activeCategory, setActiveCategory] = useState(null);

  const categories = [
    { id: 'analysis', label: 'Analyse de Documents', icon: FileText, disabled: false, stats: '0 analyses' },
    { id: 'pleading', label: 'Plaidoyer', icon: Briefcase, disabled: user.profileType !== 'avocat' || !user.isVerifiedLawyer, stats: '0 plaidoyers' },
    { id: 'virtual_court', label: 'Tribunal Virtuel', icon: Gavel, disabled: false, stats: '0 dossiers' },
  ];
  
  const recentCases = [
    { id: '#4521', category: 'Tribunal Virtuel', status: 'En attente de défenseur' },
    { id: '#4489', category: 'Analyse Doc', status: 'Terminé' },
  ];

  const notifications = [
    { id: 1, text: 'Jugement disponible pour dossier #4489', icon: Gavel },
    { id: 2, text: 'Invitation acceptée par Jean Dupont', icon: User },
  ];

  const renderDashboard = () => (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="space-y-12">
        <div>
          <h1 className="text-3xl font-bold text-text-primary font-serif mb-2">Bonjour, {user.firstName}</h1>
          <p className="text-text-secondary">Choisissez une catégorie pour commencer.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {categories.map(cat => (
            <motion.div
              key={cat.id}
              onClick={() => !cat.disabled && setActiveCategory(cat.id)}
              className={`p-8 rounded-xl glass-effect card-hover flex flex-col text-center ${cat.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              whileHover={!cat.disabled ? { y: -5, boxShadow: '0px 10px 30px rgba(0, 170, 255, 0.2)' } : {}}
            >
              <cat.icon className="w-12 h-12 text-primary-blue mx-auto mb-4" />
              <h2 className="text-xl font-bold text-text-primary mb-2">{cat.label}</h2>
              <p className="text-text-secondary text-sm flex-grow">{cat.stats} en cours</p>
              {cat.disabled && user.profileType === 'avocat' && !user.isVerifiedLawyer && (
                <p className="text-xs text-warning-orange/80 mt-2">Validation requise</p>
              )}
              <button className="mt-6 text-sm font-semibold text-primary-blue hover:underline">Accéder</button>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="glass-effect rounded-xl p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Dossiers Récents</h2>
            <div className="space-y-3">
              {recentCases.map(c => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-dark-card/50 rounded-lg">
                  <div>
                    <p className="font-medium text-text-primary">{c.id} - <span className="text-text-secondary">{c.category}</span></p>
                    <p className="text-sm text-warning-orange">{c.status}</p>
                  </div>
                  <Button variant="ghost" size="sm">Voir</Button>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-effect rounded-xl p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4 flex items-center">
              <Bell className="w-5 h-5 mr-2"/> Notifications ({notifications.length})
            </h2>
            <div className="space-y-3">
              {notifications.map(n => (
                <div key={n.id} className="flex items-start space-x-3 p-3">
                  <n.icon className="w-5 h-5 text-primary-blue mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-text-primary">{n.text}</p>
                    <p className="text-xs text-text-secondary">il y a 2 heures</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    if (activeCase) {
        return <VirtualCourtRoom caseData={activeCase} setCaseData={setActiveCase} user={user} onBack={() => setActiveCase(null)} />;
    }
    
    switch (activeCategory) {
      case 'analysis':
        return <AnalysisCategory user={user} onBack={() => setActiveCategory(null)} />;
      case 'pleading':
        return <PleadingCategory user={user} onBack={() => setActiveCategory(null)} />;
      case 'virtual_court':
        return <VirtualCourtCategory user={user} setActiveCase={setActiveCase} onBack={() => setActiveCategory(null)} />;
      default:
        return renderDashboard();
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeCase ? `case-${activeCase.id}` : activeCategory || 'dashboard'}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        {renderContent()}
      </motion.div>
    </AnimatePresence>
  );
};

export default ClientArea;
