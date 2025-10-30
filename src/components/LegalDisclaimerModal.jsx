
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from 'lucide-react';

const LegalDisclaimerModal = ({ isOpen, onAccept }) => {
  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-2xl bg-dark-card border-dark-border text-text-primary">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3 text-2xl font-serif text-warning-orange">
            <AlertTriangle className="w-7 h-7" />
            <span>Avertissement Important</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4 max-h-[60vh] overflow-y-auto pr-4 text-text-secondary space-y-4 text-sm">
          <p className="font-semibold text-text-primary">
            MORICE est une plateforme d'arbitrage virtuel utilisant l'intelligence artificielle.
          </p>
          
          <div>
            <h3 className="font-semibold text-text-primary mb-2">NOS SERVICES SONT :</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Informatifs et éducatifs</li>
              <li>Non-contraignants juridiquement</li>
              <li>Basés sur des algorithmes d'IA</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-text-primary mb-2">NOS SERVICES NE SONT PAS :</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Des conseils juridiques personnalisés</li>
              <li>Un remplacement d'un avocat</li>
              <li>Des jugements ayant force de loi</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-text-primary mb-2">POUR AGIR EN JUSTICE :</h3>
            <p>Consultez TOUJOURS un avocat membre du Barreau.</p>
          </div>

          <p className="font-semibold text-text-primary pt-2">
            Conforme aux règles du Barreau du Québec et des autres provinces canadiennes sur les services juridiques virtuels.
          </p>
          <p className="font-bold text-text-primary pt-2">
            En utilisant cette plateforme, vous reconnaissez avoir lu, compris et accepté ces limitations.
          </p>
        </div>

        <DialogFooter>
          <Button onClick={onAccept} className="btn-primary w-full">
            J'ai lu et je comprends ces limitations
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LegalDisclaimerModal;
