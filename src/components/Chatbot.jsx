import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

const Chatbot = ({ user, isAuthenticated, currentView }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Bonjour ! Je suis l\'assistant virtuel de MORICE. Comment puis-je vous aider ?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const getBotResponse = (userMessage) => {
    const msg = userMessage.toLowerCase();
    
    // Contextual response
    if (isAuthenticated && currentView.includes('virtual_court') && msg.includes('dossier')) {
      return "Je vois que vous êtes dans la section Tribunal Virtuel. Avez-vous une question sur un dossier spécifique ?";
    }

    const responses = {
      "général": {
        "morice": "MORICE est une plateforme d'arbitrage virtuel qui utilise l'IA pour analyser des litiges et proposer des solutions équitables, conformément au droit canadien.",
        "légal": "Nos analyses sont informatives et non-contraignantes. Elles ne remplacent pas un conseil juridique. Pour toute action en justice, consultez un professionnel.",
        "coût": "L'accès aux différentes catégories peut être soumis à des frais. La tarification détaillée sera bientôt disponible.",
        "confidentiel": "Oui, la confidentialité et la sécurité de vos données sont notre priorité absolue. Toutes les informations sont chiffrées."
      },
      "compte": {
        "créer": "Pour créer un compte, cliquez sur 'Espace Client' et choisissez le type de profil qui vous correspond : Demandeur, Défenseur ou Avocat.",
        "différence": "Un Demandeur initie une plainte, un Défenseur y répond. Un Avocat peut représenter l'un ou l'autre et a accès à des outils exclusifs comme la catégorie Plaidoyer.",
        "avocat": "Pour devenir un avocat validé, vous devez fournir votre numéro de barreau et une preuve d'identité lors de l'inscription. Notre équipe vérifiera manuellement vos informations.",
        "modifier": "Vous pouvez modifier vos informations personnelles en cliquant sur votre avatar en haut à droite, puis sur 'Profil'."
      },
      "tribunal virtuel": {
        "inviter": "Dans un dossier du Tribunal Virtuel, vous trouverez un bouton 'Inviter l'autre partie'. Il vous suffira d'entrer l'email de la personne à inviter.",
        "temps": "Si vous manquez de temps pour répondre, vous pouvez demander un 'renvoi' (report). Chaque partie dispose d'un nombre limité de renvois.",
        "jugement": "Le jugement rendu par MORICE est une recommandation éclairée, mais il n'est pas légalement contraignant. Il vise à faciliter un accord à l'amiable."
      },
      "technique": {
        "format": "Nous acceptons les formats PDF, DOCX, JPG et PNG pour l'upload de documents.",
        "bug": "Je suis désolé d'apprendre que vous rencontrez un problème. Vous pouvez contacter le support en cliquant sur 'Parler à un humain'."
      },
      "default": "Je ne suis pas sûr de comprendre. Pouvez-vous reformuler ? Vous pouvez me poser des questions sur le 'compte', le 'tribunal virtuel' ou des questions d'ordre 'général'."
    };

    for (const category in responses) {
      for (const keyword in responses[category]) {
        if (msg.includes(keyword)) {
          return responses[category][keyword];
        }
      }
    }
    
    return responses.default;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;

    const userMessage = { sender: 'user', text: inputValue };
    setMessages(prev => [...prev, userMessage]);
    
    if (inputValue.toLowerCase().includes("parler à un humain")) {
      setTimeout(() => {
        setMessages(prev => [...prev, { sender: 'bot', text: 'Un instant, je crée un ticket pour vous mettre en relation avec notre équipe de support.' }]);
        toast({ title: "Ticket de support créé", description: "Notre équipe vous contactera par email dans les plus brefs délais." });
      }, 1000);
    } else {
      setTimeout(() => {
        const botResponse = { sender: 'bot', text: getBotResponse(inputValue) };
        setMessages(prev => [...prev, botResponse]);
      }, 1000);
    }
    
    setInputValue('');
  };

  const quickSuggestions = [
    "Comment créer un dossier ?",
    "Qu'est-ce que le tribunal virtuel ?",
    "Combien coûte MORICE ?"
  ];

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.5, type: 'spring' }}
        >
          <Button
            onClick={handleToggle}
            className="rounded-full w-16 h-16 bg-primary-blue hover:bg-accent-cyan shadow-lg"
          >
            <AnimatePresence>
              {isOpen ? (
                <motion.div key="close" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                  <X className="w-8 h-8" />
                </motion.div>
              ) : (
                <motion.div key="open" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                  <MessageSquare className="w-8 h-8" />
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-24 right-6 z-50 w-full max-w-sm"
          >
            <div className="glass-effect rounded-xl shadow-2xl flex flex-col h-[70vh]">
              <header className="p-4 border-b border-dark-border flex items-center space-x-3">
                <Bot className="w-7 h-7 text-primary-blue" />
                <div>
                  <h3 className="font-bold text-text-primary text-lg">Assistant MORICE</h3>
                  <p className="text-xs text-success-green flex items-center">
                    <span className="w-2 h-2 bg-success-green rounded-full mr-1.5"></span>
                    En ligne
                  </p>
                </div>
              </header>

              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                  <div key={index} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.sender === 'bot' && <Bot className="w-6 h-6 text-primary-blue flex-shrink-0" />}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`max-w-[80%] p-3 rounded-xl ${msg.sender === 'user' ? 'bg-primary-blue text-white rounded-br-none' : 'bg-dark-bg text-text-primary rounded-bl-none'}`}
                    >
                      <p className="text-sm">{msg.text}</p>
                    </motion.div>
                     {msg.sender === 'user' && <User className="w-6 h-6 text-text-secondary flex-shrink-0" />}
                  </div>
                ))}
                {messages.length <= 1 && (
                  <div className="pt-4 space-y-2">
                    <p className="text-sm text-text-secondary mb-2">Suggestions :</p>
                    {quickSuggestions.map((q, i) => (
                      <button key={i} onClick={() => setInputValue(q)} className="w-full text-left text-sm p-2 rounded-md bg-dark-border/50 hover:bg-dark-border transition-colors text-primary-blue">
                        {q}
                      </button>
                    ))}
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <footer className="p-4 border-t border-dark-border">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <Input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Posez votre question..."
                    className="flex-1"
                    autoComplete="off"
                  />
                  <Button type="submit" size="icon" className="btn-primary flex-shrink-0">
                    <Send className="w-5 h-5" />
                  </Button>
                </form>
              </footer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;