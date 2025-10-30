
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Inbox, AlertTriangle, CheckCircle, Clock, User, Folder, Send, Eye, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const SupportDashboard = ({ user }) => {
  const [selectedTicket, setSelectedTicket] = useState(null);

  const tickets = [
    { id: '#4521', subject: 'Client insatisfait', priority: 'urgent', status: 'Nouveau', user: 'Marc Tremblay', caseId: '#VC-12345' },
    { id: '#4489', subject: 'Erreur technique', priority: 'urgent', status: 'En cours', user: 'Sophie Dubois', caseId: '#DA-67890' },
    { id: '#8821', subject: 'Validation bloquée', priority: 'urgent', status: 'Nouveau', user: 'Jean Avocat', caseId: null },
    { id: '#7734', subject: 'Question générale', priority: 'normal', status: 'Nouveau', user: 'Marie Curie', caseId: null },
  ];

  const ticketHistory = [
      { from: 'Client', text: 'Je ne comprends pas pourquoi le jugement recommande la solution A alors que mes arguments semblaient plus solides.', time: '2024-10-26 10:30' },
      { from: 'Assistant', text: 'Bonjour Marc, je vais regarder votre dossier et vous expliquer les points clés de l\'analyse de MORICE.', time: '2024-10-26 11:15' },
  ];

  const renderTicketList = () => (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="glass-effect p-6 rounded-xl">
        <h3 className="text-xl font-semibold text-text-primary mb-4 flex items-center"><Inbox className="w-6 h-6 mr-3 text-primary-blue" /> File d'attente ({tickets.length})</h3>
        <div className="space-y-4">
          <div>
            <h4 className="text-lg font-semibold text-error-red mb-2">🔴 Urgent ({tickets.filter(t => t.priority === 'urgent').length})</h4>
            <div className="space-y-3">
              {tickets.filter(t => t.priority === 'urgent').map(ticket => (
                <div key={ticket.id} onClick={() => setSelectedTicket(ticket)} className="p-4 bg-dark-card/50 rounded-lg cursor-pointer hover:bg-dark-card">
                  <p className="font-semibold text-text-primary">{ticket.id} - {ticket.subject}</p>
                  <p className="text-sm text-text-secondary">{ticket.user} - {ticket.status}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-lg font-semibold text-warning-orange mb-2">🟡 Normal ({tickets.filter(t => t.priority === 'normal').length})</h4>
            <div className="space-y-3">
              {tickets.filter(t => t.priority === 'normal').map(ticket => (
                <div key={ticket.id} onClick={() => setSelectedTicket(ticket)} className="p-4 bg-dark-card/50 rounded-lg cursor-pointer hover:bg-dark-card">
                  <p className="font-semibold text-text-primary">{ticket.id} - {ticket.subject}</p>
                  <p className="text-sm text-text-secondary">{ticket.user} - {ticket.status}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="glass-effect p-6 rounded-xl">
        <h3 className="text-xl font-semibold text-text-primary mb-4 flex items-center"><CheckCircle className="w-6 h-6 mr-3 text-success-green" /> Traités aujourd'hui</h3>
        <div className="h-64 flex items-center justify-center">
          <p className="text-5xl font-bold text-text-primary">23</p>
        </div>
      </div>
    </div>
  );

  const renderTicketDetail = () => (
    <div className="glass-effect p-6 rounded-xl">
      <h2 className="text-2xl font-bold text-text-primary mb-4 font-serif">Ticket {selectedTicket.id} - {selectedTicket.subject}</h2>
      <div className="flex flex-wrap gap-4 text-sm mb-6 border-b border-dark-border pb-4">
        <span className="flex items-center"><Clock className="w-4 h-4 mr-2" /> Statut: {selectedTicket.status}</span>
        <span className={`flex items-center ${selectedTicket.priority === 'urgent' ? 'text-error-red' : 'text-warning-orange'}`}><AlertTriangle className="w-4 h-4 mr-2" /> Priorité: {selectedTicket.priority}</span>
        <span className="flex items-center"><User className="w-4 h-4 mr-2" /> Client: {selectedTicket.user}</span>
        {selectedTicket.caseId && <span className="flex items-center"><Folder className="w-4 h-4 mr-2" /> Dossier lié: {selectedTicket.caseId}</span>}
      </div>

      <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
        <h3 className="text-lg font-semibold text-text-primary mb-2">Historique</h3>
        {ticketHistory.map((msg, i) => (
            <div key={i} className={`flex items-start space-x-3 ${msg.from === 'Client' ? '' : 'justify-end'}`}>
                <div className={`p-3 rounded-lg max-w-lg ${msg.from === 'Client' ? 'bg-dark-card/50' : 'bg-primary-blue/20'}`}>
                    <p className="text-sm text-text-primary">{msg.text}</p>
                    <p className="text-xs text-text-secondary mt-1 text-right">{msg.time}</p>
                </div>
            </div>
        ))}
      </div>

      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">Répondre</h3>
        <Textarea placeholder="Tapez votre réponse..." className="mb-4 h-28" />
        <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex space-x-2">
                <Button variant="outline" className="border-dark-border"><Eye className="w-4 h-4 mr-2" /> Voir dossier</Button>
                <Button variant="outline" className="border-dark-border"><MessageSquare className="w-4 h-4 mr-2" /> Note interne</Button>
            </div>
            <div className="flex space-x-2">
                <Button variant="secondary" onClick={() => setSelectedTicket(null)}>Fermer le ticket</Button>
                <Button className="btn-primary"><Send className="w-4 h-4 mr-2" /> Envoyer réponse</Button>
            </div>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 max-w-7xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-text-primary font-serif mb-8">Panel Assistant - Support Client</h1>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedTicket ? selectedTicket.id : 'list'}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {selectedTicket ? renderTicketDetail() : renderTicketList()}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};

export default SupportDashboard;

