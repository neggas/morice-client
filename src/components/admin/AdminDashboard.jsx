
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Folder, UserCheck, BarChart2, AlertTriangle, Settings, Mail, Trash2, Edit, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const AdminDashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const kpis = [
    { label: 'Usagers', value: '1,247', icon: Users },
    { label: 'Dossiers', value: '342', icon: Folder },
    { label: 'Avocats', value: '128', icon: UserCheck },
    { label: 'Taux Résolution', value: '89%', icon: BarChart2 },
  ];

  const requiredActions = [
    { text: '12 comptes avocat en attente de validation', priority: 'high' },
    { text: '3 dossiers signalés pour révision', priority: 'medium' },
    { text: '1 paiement échoué', priority: 'low' },
  ];

  const pendingLawyers = [
    { name: 'Jean Tremblay', email: 'jtremblay@cabinetabc.ca', barNumber: 'QC-12345', province: 'Québec' },
    { name: 'Sophie Martin', email: 'smartin@loi.com', barNumber: 'ON-54321', province: 'Ontario' },
  ];

  const renderDashboard = () => (
    <>
      <h2 className="text-2xl font-bold text-text-primary mb-6 font-serif">Statistiques Globales</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpis.map(kpi => (
          <div key={kpi.label} className="glass-effect p-6 rounded-xl flex items-center space-x-4">
            <div className="p-3 bg-primary-blue/10 rounded-lg border border-primary-blue/20">
              <kpi.icon className="w-8 h-8 text-primary-blue" />
            </div>
            <div>
              <p className="text-3xl font-bold text-text-primary">{kpi.value}</p>
              <p className="text-text-secondary">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="glass-effect p-6 rounded-xl">
          <h3 className="text-xl font-semibold text-text-primary mb-4">Activité des 30 derniers jours</h3>
          <div className="h-64 bg-dark-card/50 rounded-lg flex items-center justify-center">
            <p className="text-text-secondary">[Graphique de courbe]</p>
          </div>
        </div>
        <div className="glass-effect p-6 rounded-xl">
          <h3 className="text-xl font-semibold text-text-primary mb-4">Actions Requises</h3>
          <div className="space-y-4">
            {requiredActions.map((action, i) => (
              <div key={i} className="flex items-start space-x-3 p-3 bg-dark-card/50 rounded-lg">
                <AlertTriangle className={`w-5 h-5 mt-1 ${action.priority === 'high' ? 'text-error-red' : 'text-warning-orange'}`} />
                <p className="text-text-secondary">{action.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  const renderUserManagement = () => (
    <>
      <h2 className="text-2xl font-bold text-text-primary mb-6 font-serif">Validation des Comptes Avocat</h2>
      <div className="space-y-6">
        {pendingLawyers.map((lawyer, i) => (
          <div key={i} className="glass-effect p-6 rounded-xl">
            <h3 className="text-lg font-semibold text-text-primary mb-4">{lawyer.name}</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm mb-4">
              <p><span className="text-text-secondary">Email:</span> {lawyer.email}</p>
              <p><span className="text-text-secondary">Barreau:</span> {lawyer.barNumber} ({lawyer.province})</p>
            </div>
            <div className="flex items-center space-x-3 mb-4">
              <Button variant="outline" size="sm" className="border-dark-border">📄 Carte du Barreau.pdf</Button>
              <Button variant="outline" size="sm" className="border-dark-border">📄 Pièce d'identité.pdf</Button>
            </div>
            <div className="flex justify-end space-x-3">
              <Button variant="destructive">Rejeter</Button>
              <Button className="bg-success-green/80 hover:bg-success-green text-dark-bg">Approuver</Button>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'users': return renderUserManagement();
      default: return <div className="text-center p-12"><p className="text-text-secondary">Section en construction.</p></div>;
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { id: 'users', label: 'Gestion Utilisateurs', icon: Users },
    { id: 'cases', label: 'Gestion Dossiers', icon: Folder },
    { id: 'settings', label: 'Configuration', icon: Settings },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 max-w-7xl mx-auto"
    >
      <h1 className="text-3xl font-bold text-text-primary font-serif mb-8">Dashboard Administrateur</h1>
      
      <div className="flex border-b border-dark-border mb-8">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium transition-colors ${activeTab === tab.id ? 'text-primary-blue border-b-2 border-primary-blue' : 'text-text-secondary hover:text-text-primary'}`}
          >
            <tab.icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {renderContent()}
    </motion.div>
  );
};

export default AdminDashboard;
