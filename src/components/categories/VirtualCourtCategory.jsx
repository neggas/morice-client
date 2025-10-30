import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Eye, Gavel, Calendar, Users, AlertCircle, CheckCircle, Clock, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import NewVirtualCourtCase from './NewVirtualCourtCase';

const VirtualCourtCategory = ({ user, setActiveCase, onBack }) => {
  const [cases, setCases] = useState([]);
  const [isCreatingCase, setIsCreatingCase] = useState(false);

  useEffect(() => {
    const savedCases = JSON.parse(localStorage.getItem('morice_virtual_court_cases') || '[]');
    const userCases = savedCases.filter(c => c.parties.claimant.userId === user.id || c.parties.defendant.userId === user.id);
    setCases(userCases);
  }, [user.id]);

  const handleCreateCase = (formData, userRole) => {
    const newCaseId = `VC-${Date.now().toString().slice(-6)}`;
    const newCase = {
      ...formData,
      id: newCaseId,
      status: 'waiting_defendant',
      parties: {
        claimant: userRole === 'claimant' 
            ? { userId: user.id, name: user.name, email: user.email, profileType: 'demandeur', documents: [] }
            : { userId: null, name: 'Partie Invitée', email: formData.inviteeEmail, profileType: 'demandeur', documents: [] },
        defendant: userRole === 'defendant'
            ? { userId: user.id, name: user.name, email: user.email, profileType: 'défenseur', documents: [] }
            : { userId: null, name: 'Partie Invitée', email: formData.inviteeEmail, profileType: 'défenseur', documents: [] }
      },
      courtSession: {
        status: 'not_started',
        transcript: []
      },
      createdAt: new Date().toISOString()
    };

    const allCases = JSON.parse(localStorage.getItem('morice_virtual_court_cases') || '[]');
    localStorage.setItem('morice_virtual_court_cases', JSON.stringify([...allCases, newCase]));
    setCases(prev => [...prev, newCase]);
    setIsCreatingCase(false);

    // Simulation de l'envoi d'email via une notification toast
    const emailBody = `
      Vous avez été invité par ${user.name} à joindre la plateforme Morice dans le cadre du Dossier ${newCaseId}.
      <br/><br/>
      Nous vous prions de bien vouloir joindre notre tribunal virtuel en cliquant sur le lien suivant (simulation).
      <br/><br/>
      Nous vous prions de bien vouloir suivre la procédure d'inscription pour des fins d'identifications.
      <br/><br/>
      Cordialement,
      <br/>
      L'équipe Morice
    `;

    toast({
      title: `(Simulation E-mail) Sujet : Vous avez été invité par ${user.name} sur la plateforme MORICE`,
      description: <div dangerouslySetInnerHTML={{ __html: emailBody }} />,
      duration: 15000,
    });
  };
  
  const getStatusInfo = (status) => {
    const statuses = {
      'waiting_defendant': { text: 'En attente de la partie adverse', icon: Clock, color: 'text-warning-orange' },
      'documents_pending': { text: 'Dépôt des documents', icon: AlertCircle, color: 'text-info-blue' },
      'hearing_ready': { text: 'Audience prête', icon: CheckCircle, color: 'text-success-green' },
      'hearing_in_progress': { text: 'Audience en cours', icon: Gavel, color: 'text-primary-blue' },
      'completed': { text: 'Terminé', icon: CheckCircle, color: 'text-success-green' }
    };
    return statuses[status] || { text: status, icon: AlertCircle, color: 'text-text-secondary' };
  };

  if (isCreatingCase) {
    return <NewVirtualCourtCase user={user} onCreateCase={handleCreateCase} onCancel={() => setIsCreatingCase(false)} />;
  }

  return (
    <motion.div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
            <Button onClick={onBack} variant="outline" className="flex items-center space-x-2 border-dark-border text-text-secondary hover:border-primary-blue hover:text-primary-blue">
                <ArrowLeft className="w-4 h-4" />
                <span>Dashboard</span>
            </Button>
            <div>
                <h1 className="text-3xl font-bold text-text-primary font-serif">
                    Tribunal Virtuel
                </h1>
                <p className="text-text-secondary mt-2">
                    Participez à un processus d'arbitrage contradictoire en temps réel.
                </p>
            </div>
        </div>
        <Button onClick={() => setIsCreatingCase(true)} className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Nouveau Dossier</span>
        </Button>
      </div>

      <div className="glass-effect rounded-xl p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-6">
            Historique des dossiers ({cases.length})
          </h2>

          {cases.length === 0 ? (
            <div className="text-center py-24">
              <Gavel className="w-20 h-20 text-dark-border mx-auto mb-6" />
              <h3 className="text-xl font-medium text-text-primary mb-3">
                Aucun dossier de tribunal virtuel
              </h3>
              <p className="text-text-secondary mb-8 max-w-md mx-auto">
                Créez un dossier pour inviter une autre partie à un arbitrage contradictoire.
              </p>
              <Button onClick={() => setIsCreatingCase(true)} className="btn-primary">
                Créer mon premier dossier
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {cases.map((caseItem) => {
                const statusInfo = getStatusInfo(caseItem.status);
                const userParty = caseItem.parties.claimant.userId === user.id ? caseItem.parties.claimant : caseItem.parties.defendant;
                const otherParty = caseItem.parties.claimant.userId !== user.id ? caseItem.parties.claimant : caseItem.parties.defendant;
                
                return(
                <motion.div
                  key={caseItem.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-dark-card rounded-lg border border-dark-border p-5 hover:border-primary-blue/50 transition-colors duration-200"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="font-semibold text-text-primary text-lg">
                          Dossier {caseItem.id}
                        </h3>
                        <span className={`inline-flex items-center gap-x-1.5 py-1 px-2.5 rounded-full text-xs font-medium ${statusInfo.color.replace('text-', 'bg-')}/20 ${statusInfo.color}`}>
                           <statusInfo.icon className="w-3.5 h-3.5" />
                           {statusInfo.text}
                        </span>
                      </div>
                      
                      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <Users className="w-4 h-4 text-text-secondary/80" />
                          <span className="text-text-secondary">
                             {caseItem.parties.claimant.name} vs {otherParty.name || 'Invité'}
                          </span>
                        </div>
                         <div className="flex items-center space-x-2">
                          <span className="text-text-secondary font-medium">Rôle:</span>
                          <span className="font-semibold text-primary-blue capitalize">{userParty.profileType}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-text-secondary/80" />
                          <span className="text-text-secondary">
                            Créé le {new Date(caseItem.createdAt).toLocaleDateString('fr-CA')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <Button
                        onClick={() => setActiveCase(caseItem)}
                        className="btn-primary flex items-center space-x-2"
                      >
                        <Eye className="w-4 h-4" />
                        <span>{caseItem.status === 'hearing_in_progress' ? 'Rejoindre' : 'Voir'}</span>
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )})}
            </div>
          )}
        </div>
    </motion.div>
  );
};

export default VirtualCourtCategory;