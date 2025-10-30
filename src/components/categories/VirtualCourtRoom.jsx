
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Clock, Paperclip, Send, AlertTriangle, CheckCircle, Scale, Download } from 'lucide-react';
import { courtService } from '@/services/claudeService';
import { toast } from '@/components/ui/use-toast';

const VirtualCourtRoom = ({ caseData: initialCaseData, setCaseData, user }) => {
  const [caseData, setInternalCaseData] = useState(initialCaseData);
  const [userAnswer, setUserAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingJudgment, setIsGeneratingJudgment] = useState(false);
  const [finalJudgment, setFinalJudgment] = useState(null);

  const { claimant, defendant } = caseData.parties;
  const userRole = claimant.userId === user.id ? 'claimant' : 'defendant';
  const otherRole = userRole === 'claimant' ? 'defendant' : 'claimant';
  const myParty = caseData.parties[userRole];
  const otherParty = caseData.parties[otherRole];
  const currentTurn = caseData.courtSession.currentTurn;

  useEffect(() => {
    // Démarrer l'audience avec MORICE IA
    const startHearing = async () => {
      if (caseData.status === 'hearing_ready' && caseData.courtSession.transcript.length === 0) {
        setIsLoading(true);
        
        try {
          // Première question générée par MORICE IA
          const response = await courtService.generateResponse({
            caseId: caseData.id,
            transcript: [],
            caseDescription: caseData.description,
            currentSpeaker: null,
            parties: caseData.parties
          });

          setInternalCaseData(prev => ({
            ...prev,
            status: 'hearing_in_progress',
            courtSession: {
              ...prev.courtSession,
              status: 'in_progress',
              currentTurn: 'claimant',
              transcript: [{
                speaker: 'morice',
                content: response.response,
                timestamp: new Date().toISOString()
              }]
            }
          }));
        } catch (error) {
          console.error('Erreur démarrage audience:', error);
          toast({
            title: "Erreur de connexion",
            description: "Impossible de démarrer l'audience. Vérifiez que le backend est démarré.",
            variant: "destructive"
          });
        } finally {
          setIsLoading(false);
        }
      }
    };

    startHearing();
  }, [caseData.status, caseData.courtSession.transcript.length, caseData.id, caseData.description, caseData.parties]);
  
  const handleAnswerSubmit = async () => {
    if (!userAnswer.trim()) return;

    const newTranscript = [
      ...caseData.courtSession.transcript,
      { speaker: userRole, content: userAnswer, timestamp: new Date().toISOString() }
    ];

    // Mettre à jour immédiatement avec la réponse de l'utilisateur
    setInternalCaseData(prev => ({
      ...prev,
      courtSession: {
        ...prev.courtSession,
        currentTurn: 'morice',
        transcript: newTranscript,
      }
    }));
    setUserAnswer('');
    setIsLoading(true);

    try {
      // Appeler MORICE IA pour générer la prochaine question
      const response = await courtService.generateResponse({
        caseId: caseData.id,
        transcript: newTranscript,
        caseDescription: caseData.description,
        currentSpeaker: userRole,
        parties: caseData.parties
      });

      const moriceResponse = {
        speaker: 'morice',
        content: response.response,
        timestamp: new Date().toISOString()
      };

      setInternalCaseData(prev => ({
        ...prev,
        courtSession: {
          ...prev.courtSession,
          currentTurn: response.nextTurn,
          transcript: [...newTranscript, moriceResponse]
        }
      }));
    } catch (error) {
      console.error('Erreur génération réponse:', error);
      toast({
        title: "Erreur",
        description: "Impossible de générer la réponse de MORICE. Réessayez.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateJudgment = async () => {
    setIsGeneratingJudgment(true);

    try {
      const response = await courtService.generateJudgment({
        caseId: caseData.id,
        transcript: caseData.courtSession.transcript,
        caseDescription: caseData.description,
        parties: caseData.parties
      });

      setFinalJudgment(response.judgment);
      
      toast({
        title: "✅ Jugement généré",
        description: "Le jugement final a été généré avec succès.",
      });
    } catch (error) {
      console.error('Erreur génération jugement:', error);
      toast({
        title: "Erreur",
        description: "Impossible de générer le jugement. Réessayez.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingJudgment(false);
    }
  };

  const handleDownloadTranscript = () => {
    const transcriptText = caseData.courtSession.transcript
      .map(msg => {
        const speaker = msg.speaker === 'morice' ? 'MORICE (Arbitre)' :
                       msg.speaker === 'claimant' ? `${claimant.name} (Demandeur)` :
                       `${defendant.name} (Défenseur)`;
        return `[${new Date(msg.timestamp).toLocaleString('fr-CA')}] ${speaker}:\n${msg.content}\n`;
      })
      .join('\n---\n\n');

    const blob = new Blob([transcriptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${caseData.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderPartyPanel = (party, role, isCurrentUser) => (
    <div className={`p-4 rounded-xl flex flex-col items-center ${isCurrentUser ? 'bg-primary-blue/10' : 'bg-dark-card/50'}`}>
      <Avatar className="w-16 h-16 mb-3 border-2 border-primary-blue">
        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${party.name}`} />
        <AvatarFallback>{party.name ? party.name[0].toUpperCase() : '?'}</AvatarFallback>
      </Avatar>
      <p className="font-bold text-text-primary">{party.name}</p>
      <p className="text-sm text-text-secondary capitalize">{role === 'claimant' ? 'Demandeur' : 'Défenseur'}</p>
      <div className="mt-4 text-center">
        {currentTurn === role ? (
            <div className="text-success-green text-sm font-semibold animate-pulse">À votre tour</div>
        ) : (
            <div className="text-text-secondary text-sm">En attente</div>
        )}
      </div>
    </div>
  );
  
  const renderMessage = (msg, index) => {
    const isMorice = msg.speaker === 'morice';
    const isUser = msg.speaker === userRole;
    const speakerName = msg.speaker === 'morice' ? 'MORICE' : (caseData.parties[msg.speaker]?.name || 'Utilisateur');

    return (
      <motion.div 
        key={index} 
        className={`flex items-end gap-3 my-4 ${isUser ? 'justify-end' : 'justify-start'}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        {!isUser && (
            <Avatar className="w-8 h-8">
                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${speakerName}`} />
                <AvatarFallback>{speakerName[0]}</AvatarFallback>
            </Avatar>
        )}
        <div className={`p-4 rounded-2xl max-w-lg ${isMorice ? 'bg-dark-border/50 rounded-bl-none' : isUser ? 'bg-primary-blue text-white rounded-br-none' : 'bg-dark-card rounded-bl-none'}`}>
          <p className="text-sm">{msg.content}</p>
          <p className="text-xs opacity-70 mt-2 text-right">{new Date(msg.timestamp).toLocaleTimeString('fr-CA', { hour: '2-digit', minute:'2-digit' })}</p>
        </div>
      </motion.div>
    );
  };

  const renderInitialState = () => (
      <div className="text-center p-8">
          <Clock className="w-12 h-12 mx-auto text-primary-blue animate-spin mb-4" />
          <h3 className="text-xl font-semibold text-text-primary">Préparation de l'audience</h3>
          <p className="text-text-secondary mt-2">MORICE analyse les documents des deux parties. L'audience commencera sous peu.</p>
      </div>
  );

  // Affichage du jugement final
  if (finalJudgment) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <Button onClick={() => setCaseData(null)} variant="outline" className="mb-6 flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l'espace client</span>
        </Button>

        <div className="glass-effect rounded-2xl p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Scale className="w-10 h-10 text-primary-blue" />
              <div>
                <h1 className="text-2xl font-bold text-text-primary">Jugement Final</h1>
                <p className="text-text-secondary">Dossier {caseData.id}</p>
              </div>
            </div>
            <Button onClick={handleDownloadTranscript} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Télécharger
            </Button>
          </div>

          <div className="prose prose-invert max-w-none">
            <div className="whitespace-pre-wrap text-text-primary leading-relaxed">
              {finalJudgment}
            </div>
          </div>

          <div className="mt-8 p-4 bg-warning-orange/10 border-l-4 border-warning-orange rounded-r-lg">
            <p className="text-sm text-text-secondary">
              <strong className="text-warning-orange">Avertissement:</strong> Ce jugement est fourni à titre informatif par une intelligence artificielle 
              et n'a aucune force exécutoire. Il ne remplace pas l'avis d'un avocat ou d'un tribunal compétent.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <Button onClick={() => setCaseData(null)} variant="outline" className="flex items-center space-x-2 border-dark-border text-text-secondary hover:border-primary-blue hover:text-primary-blue">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l'espace client</span>
        </Button>
        
        {caseData.courtSession.transcript.length > 6 && !isGeneratingJudgment && (
          <Button 
            onClick={handleGenerateJudgment} 
            className="bg-success-green/80 hover:bg-success-green text-dark-bg"
          >
            <Scale className="w-4 h-4 mr-2" />
            Générer le Jugement
          </Button>
        )}
        
        {isGeneratingJudgment && (
          <div className="flex items-center space-x-2 text-primary-blue">
            <Clock className="w-4 h-4 animate-spin" />
            <span className="text-sm">Génération du jugement...</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="hidden lg:block">{renderPartyPanel(claimant, 'claimant', userRole === 'claimant')}</div>
        
        <div className="lg:col-span-2 glass-effect rounded-2xl flex flex-col h-[75vh]">
          <div className="p-4 border-b border-dark-border text-center">
            <h2 className="font-bold text-xl text-text-primary">Audience Virtuelle - Dossier {caseData.id}</h2>
            <p className="text-sm text-text-secondary">Arbitre: MORICE IA</p>
          </div>
          
          <div className="flex-grow p-4 overflow-y-auto">
            {caseData.status === 'hearing_ready' && renderInitialState()}
            {caseData.courtSession.transcript.map(renderMessage)}
            {(currentTurn === 'morice' || isLoading) && (
              <div className="flex justify-center items-center gap-2 p-4 text-text-secondary">
                <div className="w-2 h-2 bg-primary-blue rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-primary-blue rounded-full animate-bounce [animation-delay:-.3s]"></div>
                <div className="w-2 h-2 bg-primary-blue rounded-full animate-bounce [animation-delay:-.5s]"></div>
                <span className="text-sm">MORICE analyse...</span>
              </div>
            )}
          </div>
          
          <AnimatePresence>
          {currentTurn === userRole && !isLoading && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-4 border-t border-dark-border"
            >
              <div className="relative">
                <Textarea 
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      handleAnswerSubmit();
                    }
                  }}
                  placeholder="Saisissez votre réponse... (Ctrl+Enter pour envoyer)" 
                  className="bg-dark-bg border-dark-border pr-24"
                  rows={3}
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <Button 
                    size="icon" 
                    onClick={handleAnswerSubmit}
                    disabled={!userAnswer.trim()}
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
        
        <div className="hidden lg:block">{renderPartyPanel(defendant, 'defendant', userRole === 'defendant')}</div>
      </div>
    </div>
  );
};

export default VirtualCourtRoom;
