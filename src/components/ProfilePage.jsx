import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { User, Mail, Phone, MapPin, ArrowLeft, BadgeCheck, FileText, Gavel } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const ProfilePage = ({ user, onBack, onUpdateUser }) => {
  const [formData, setFormData] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    email: user.email || '',
    phone: user.phone || '',
    city: user.city || '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    const updatedUser = {
      ...user,
      ...formData,
      name: `${formData.firstName} ${formData.lastName}`,
    };
    onUpdateUser(updatedUser);
    toast({
      title: "Profil mis à jour",
      description: "Vos informations ont été enregistrées avec succès.",
    });
  };

  const handleActionClick = () => {
    toast({
      title: "🚧 Fonctionnalité en développement",
      description: "Cette action n'est pas encore disponible.",
    });
  };

  return (
    <div className="py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-4 mb-8">
          <Button onClick={onBack} variant="outline" className="flex items-center space-x-2 border-dark-border text-text-secondary hover:border-primary-blue hover:text-primary-blue">
            <ArrowLeft className="w-4 h-4" />
            <span>Retour</span>
          </Button>
          <h1 className="text-3xl font-bold text-text-primary font-serif">
            Mon Profil
          </h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass-effect rounded-xl p-8"
            >
              <h2 className="text-xl font-semibold text-text-primary mb-6">Informations personnelles</h2>
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Prénom</label>
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg focus:ring-2 focus:ring-primary-blue focus:border-transparent" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Nom</label>
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg focus:ring-2 focus:ring-primary-blue focus:border-transparent" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Adresse e-mail</label>
                  <input type="email" name="email" value={formData.email} className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg" disabled />
                </div>
                 <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-2">Numéro de téléphone</label>
                        <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg focus:ring-2 focus:ring-primary-blue focus:border-transparent" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-2">Ville</label>
                        <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg focus:ring-2 focus:ring-primary-blue focus:border-transparent" />
                    </div>
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleSave} className="btn-primary">Enregistrer</Button>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass-effect rounded-xl p-8"
            >
              <h2 className="text-xl font-semibold text-text-primary mb-6">Sécurité</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-text-primary">Changer le mot de passe</h3>
                    <p className="text-sm text-text-secondary">Il est recommandé d'utiliser un mot de passe fort.</p>
                  </div>
                  <Button variant="outline" className="border-dark-border text-text-secondary" onClick={handleActionClick}>Modifier</Button>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="space-y-8">
             <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="glass-effect rounded-xl p-6"
            >
              <div className="flex flex-col items-center text-center">
                <Avatar className="h-24 w-24 border-4 border-primary-blue mb-4">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} alt={user.name} />
                  <AvatarFallback>{(user.name || 'U').charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <h2 className="text-xl font-bold text-text-primary">{user.name}</h2>
                <p className="text-sm text-text-secondary capitalize">{user.profileType}</p>
                {user.profileType === 'avocat' && (
                  user.isVerifiedLawyer ? (
                    <span className="mt-2 inline-flex items-center gap-x-1.5 py-1 px-2.5 rounded-full text-xs font-medium bg-success-green/20 text-success-green">
                      <BadgeCheck className="w-4 h-4" /> Vérifié
                    </span>
                  ) : (
                    <span className="mt-2 inline-flex items-center gap-x-1.5 py-1 px-2.5 rounded-full text-xs font-medium bg-warning-orange/20 text-warning-orange">
                      En attente de validation
                    </span>
                  )
                )}
              </div>
              <div className="border-t border-dark-border my-6"></div>
              <h3 className="text-lg font-semibold text-text-primary mb-4">Mes statistiques</h3>
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-text-secondary"><FileText className="w-4 h-4" /><span>Analyses de documents:</span></div>
                  <span className="font-bold text-text-primary">0</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-text-secondary"><Gavel className="w-4 h-4" /><span>Tribunaux virtuels:</span></div>
                  <span className="font-bold text-text-primary">0</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;