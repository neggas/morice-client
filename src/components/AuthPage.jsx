
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Scale, User, Gavel, Briefcase, LogIn, UserPlus } from 'lucide-react';
import { Input } from '@/components/ui/input';

const AuthPage = ({ onLogin, onNavigate }) => {
  const [step, setStep] = useState(0); // 0: choice, 1: form
  const [profileType, setProfileType] = useState(null);
  const [isLogin, setIsLogin] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  
  // Lawyer specific fields
  const [barNumber, setBarNumber] = useState('');
  const [province, setProvince] = useState('');
  const [firm, setFirm] = useState('');

  const handleProfileSelect = (type) => {
    setProfileType(type);
    setIsLogin(false);
    setStep(1);
  };
  
  const handleShowLogin = () => {
    setProfileType(null);
    setIsLogin(true);
    setStep(1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) {
      if (!email || !password) {
        toast({ title: "Erreur", description: "Veuillez remplir l'e-mail et le mot de passe.", variant: "destructive" });
        return;
      }
      toast({ title: `Bienvenue !`, description: "Vous êtes maintenant connecté." });
      onLogin({ email, password, isLogin: true });
    } else {
      if (!email || !password || !firstName || !lastName) {
        toast({ title: "Erreur", description: "Veuillez remplir tous les champs obligatoires.", variant: "destructive" });
        return;
      }
      if (password !== confirmPassword) {
        toast({ title: "Erreur", description: "Les mots de passe ne correspondent pas.", variant: "destructive" });
        return;
      }
      if (profileType === 'avocat' && (!barNumber || !province)) {
        toast({ title: "Erreur", description: "Numéro de barreau et province sont obligatoires pour les avocats.", variant: "destructive" });
        return;
      }
      
      const userData = { 
        email, password, firstName, lastName, profileType, isLogin: false,
        ...(profileType === 'avocat' && { barNumber, province, firm })
      };
      
      onLogin(userData);
    }
  };

  const ProfileCard = ({ icon, title, description, badge, onClick }) => (
    <motion.div
      whileHover={{ y: -5, boxShadow: '0px 10px 30px rgba(0, 170, 255, 0.2)' }}
      className="glass-effect rounded-xl p-6 text-center cursor-pointer h-full flex flex-col"
      onClick={onClick}
    >
      <div className="relative">
        {icon}
        {badge && <span className="absolute top-0 right-0 bg-warning-orange text-dark-bg text-xs font-bold px-2 py-1 rounded-full">{badge}</span>}
      </div>
      <h3 className="text-xl font-bold text-text-primary mt-4 font-serif">{title}</h3>
      <p className="text-text-secondary mt-2 text-sm flex-grow">{description}</p>
    </motion.div>
  );

  const renderChoiceScreen = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-text-primary font-serif">Rejoignez MORICE</h1>
        <p className="text-text-secondary mt-3 max-w-2xl mx-auto">Choisissez le profil qui vous correspond pour commencer à résoudre vos litiges.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        <ProfileCard
          icon={<User className="w-16 h-16 text-primary-blue mx-auto" />}
          title="Demandeur"
          description="Vous souhaitez initier un dossier pour faire valoir vos droits dans un litige."
          onClick={() => handleProfileSelect('demandeur')}
        />
        <ProfileCard
          icon={<Gavel className="w-16 h-16 text-primary-blue mx-auto" />}
          title="Défenseur"
          description="Vous avez été invité à un dossier ou souhaitez répondre à une réclamation."
          onClick={() => handleProfileSelect('défenseur')}
        />
        <ProfileCard
          icon={<Briefcase className="w-16 h-16 text-primary-blue mx-auto" />}
          title="Avocat"
          description="Accédez à des outils avancés d'analyse et de plaidoyer pour vos clients."
          badge="Validation requise"
          onClick={() => handleProfileSelect('avocat')}
        />
      </div>
      <div className="mt-8 text-center">
        <button onClick={handleShowLogin} className="text-sm text-text-secondary hover:text-primary-blue transition-colors">
          Déjà un compte ? Se connecter
        </button>
      </div>
    </motion.div>
  );

  const renderFormScreen = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md"
    >
      <div className="glass-effect rounded-xl p-8">
        <div className="text-center mb-8">
          <Scale className="w-12 h-12 text-primary-blue mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-text-primary font-serif">
            {isLogin ? 'Connexion' : `Inscription ${profileType ? ` - ${profileType.charAt(0).toUpperCase() + profileType.slice(1)}` : ''}`}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Prénom*" required />
                <Input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Nom*" required />
              </div>
            </>
          )}
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Adresse e-mail*" required />
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe*" required />
          {!isLogin && (
            <>
              <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirmer mot de passe*" required />
              {profileType === 'avocat' && (
                <>
                  <Input type="text" value={barNumber} onChange={(e) => setBarNumber(e.target.value)} placeholder="Numéro de membre du Barreau*" required />
                  <Input type="text" value={province} onChange={(e) => setProvince(e.target.value)} placeholder="Province d'exercice*" required />
                  <Input type="text" value={firm} onChange={(e) => setFirm(e.target.value)} placeholder="Cabinet d'avocat (optionnel)" />
                  <p className="text-xs text-text-secondary text-center">Une validation manuelle sera effectuée.</p>
                </>
              )}
            </>
          )}
          <Button type="submit" className="w-full btn-primary flex items-center justify-center space-x-2 text-base py-6 mt-4">
            {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            <span>{isLogin ? 'Se connecter' : 'S\'inscrire'}</span>
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button onClick={() => setStep(0)} className="text-sm text-text-secondary hover:text-primary-blue transition-colors">
            Retour au choix du profil
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4">
      {step === 0 ? renderChoiceScreen() : renderFormScreen()}
    </div>
  );
};

export default AuthPage;
