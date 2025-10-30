import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, User, Gavel, AlertCircle } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const formSchema = z.object({
  disputeType: z.string().min(3, "Ce champ est requis."),
  description: z.string().min(10, "Veuillez fournir une description plus détaillée."),
  amount: z.preprocess((val) => Number(val), z.number().positive("Le montant doit être positif.").optional().or(z.literal(''))),
  incidentDate: z.string().optional(),
  inviteeEmail: z.string().email("Veuillez entrer une adresse e-mail valide."),
});

const NewVirtualCourtCase = ({ user, onCreateCase, onCancel }) => {
  const [step, setStep] = useState(1);
  const [userRole, setUserRole] = useState(null);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(formSchema)
  });

  const handleRoleSelect = (role) => {
    setUserRole(role);
    setStep(2);
  };

  const processSubmit = (data) => {
    onCreateCase(data, userRole);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 max-w-7xl mx-auto"
    >
      <div className="flex items-center space-x-4 mb-8">
        <Button onClick={onCancel} variant="outline" className="flex items-center space-x-2 border-dark-border text-text-secondary hover:border-primary-blue hover:text-primary-blue">
          <ArrowLeft className="w-4 h-4" />
          <span>Annuler</span>
        </Button>
        <h1 className="text-3xl font-bold text-text-primary font-serif">
          Nouveau Dossier de Tribunal Virtuel
        </h1>
      </div>

      <div className="glass-effect rounded-xl p-8 max-w-3xl mx-auto">
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-2xl font-bold text-center text-text-primary mb-8 font-serif">Quel est votre rôle dans ce litige ?</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div onClick={() => handleRoleSelect('claimant')} className="p-8 rounded-lg border-2 border-dark-border text-center cursor-pointer card-hover">
                <User className="w-16 h-16 text-primary-blue mx-auto mb-4" />
                <h3 className="text-xl font-bold text-text-primary">Demandeur</h3>
                <p className="text-text-secondary mt-2">J'initie la plainte.</p>
              </div>
              <div onClick={() => handleRoleSelect('defendant')} className="p-8 rounded-lg border-2 border-dark-border text-center cursor-pointer card-hover">
                <Gavel className="w-16 h-16 text-primary-blue mx-auto mb-4" />
                <h3 className="text-xl font-bold text-text-primary">Défendeur</h3>
                <p className="text-text-secondary mt-2">Je réponds à une plainte.</p>
              </div>
            </div>
            <div className="mt-8 p-4 bg-warning-orange/10 rounded-lg flex items-start space-x-3">
              <AlertCircle className="w-6 h-6 text-warning-orange mt-1" />
              <div>
                <h4 className="font-semibold text-warning-orange">Attention, ce choix est définitif !</h4>
                <p className="text-sm text-text-secondary">Une fois le dossier créé, vous ne pourrez plus changer de rôle.</p>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-2xl font-bold text-text-primary mb-6 font-serif">Détails du litige</h2>
            <form onSubmit={handleSubmit(processSubmit)} className="space-y-4">
              <div>
                <Input {...register("disputeType")} placeholder="Type de litige (ex: non-paiement de facture)*" />
                {errors.disputeType && <p className="text-error-red text-xs mt-1">{errors.disputeType.message}</p>}
              </div>
              <div>
                <Textarea {...register("description")} placeholder="Description courte du litige*" className="h-24" />
                {errors.description && <p className="text-error-red text-xs mt-1">{errors.description.message}</p>}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Input {...register("amount")} type="number" placeholder="Montant en litige (CAD)" />
                  {errors.amount && <p className="text-error-red text-xs mt-1">{errors.amount.message}</p>}
                </div>
                <div>
                  <Input {...register("incidentDate")} type="date" placeholder="Date de l'incident" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text-primary mt-4 mb-2">Inviter l'autre partie</h3>
                <Input {...register("inviteeEmail")} type="email" placeholder="Email de la partie adverse*" />
                {errors.inviteeEmail && <p className="text-error-red text-xs mt-1">{errors.inviteeEmail.message}</p>}
                <p className="text-xs text-text-secondary mt-2">Un e-mail d'invitation sera (simulé) pour rejoindre ce dossier.</p>
              </div>
              <div className="flex justify-end pt-4">
                <Button type="submit" className="btn-primary">Créer le dossier et inviter</Button>
              </div>
            </form>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default NewVirtualCourtCase;