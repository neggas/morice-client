import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Plus, ArrowLeft, Loader2, Download, Sparkles, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import { pleadingService } from '@/services/claudeService';

const PleadingCategory = ({ user, onBack }) => {
  const [view, setView] = useState('list'); // 'list', 'create', 'improve', 'result', 'variants'
  const [formData, setFormData] = useState({
    caseDescription: '',
    facts: '',
    tone: 'moderate'
  });
  const [existingPleading, setExistingPleading] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [variants, setVariants] = useState(null);
  const [pleadings, setPleadings] = useState([]);

  const handleNewPleading = () => {
    setFormData({ caseDescription: '', facts: '', tone: 'moderate' });
    setView('create');
  };

  const handleImprovePleading = () => {
    setExistingPleading('');
    setView('improve');
  };

  const handleGeneratePleading = async () => {
    if (!formData.caseDescription || !formData.facts) {
      toast({
        title: "Champs obligatoires",
        description: "Veuillez remplir la description et les faits du dossier.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      const response = await pleadingService.generatePleading(formData);
      
      setResult(response);
      
      const newPleading = {
        id: `pleading-${Date.now()}`,
        title: formData.caseDescription.substring(0, 50) + '...',
        generatedAt: response.generatedAt,
        pleading: response.pleading,
        tone: response.tone
      };
      setPleadings(prev => [newPleading, ...prev]);
      
      setView('result');
      
      toast({
        title: "✅ Plaidoyer généré",
        description: "Le plaidoyer a été généré avec succès.",
      });
    } catch (error) {
      console.error('Erreur génération plaidoyer:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de générer le plaidoyer. Vérifiez que le backend est démarré.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImprove = async () => {
    if (!existingPleading.trim()) {
      toast({
        title: "Plaidoyer requis",
        description: "Veuillez coller votre plaidoyer à améliorer.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      const response = await pleadingService.improvePleading(existingPleading, 'all');
      
      setResult(response);
      setView('result');
      
      toast({
        title: "✅ Plaidoyer amélioré",
        description: "Le plaidoyer a été amélioré avec succès.",
      });
    } catch (error) {
      console.error('Erreur amélioration:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible d'améliorer le plaidoyer.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateVariants = async () => {
    if (!formData.caseDescription || !formData.facts) {
      toast({
        title: "Champs obligatoires",
        description: "Veuillez remplir la description et les faits du dossier.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    try {
      const response = await pleadingService.generateVariants(formData);
      
      setVariants(response.variants);
      setView('variants');
      
      toast({
        title: "✅ 3 versions générées",
        description: "Les versions Stricte, Modérée et Sévère ont été générées.",
      });
    } catch (error) {
      console.error('Erreur génération variants:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de générer les variants.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (content, filename) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderListView = () => (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Button onClick={onBack} variant="outline" className="flex items-center space-x-2 border-dark-border text-text-secondary hover:border-primary-blue hover:text-primary-blue">
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-text-primary font-serif">
              Assistance au Plaidoyer
            </h1>
            <p className="text-text-secondary mt-2">
              Créez ou améliorez des plaidoyers avec MORICE IA • Exclusif aux avocats
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button onClick={handleImprovePleading} variant="outline" className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4" />
            <span>Améliorer</span>
          </Button>
          <Button onClick={handleNewPleading} className="btn-primary flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Nouveau Plaidoyer</span>
          </Button>
        </div>
      </div>

      {pleadings.length === 0 ? (
        <div className="glass-effect rounded-xl p-6">
          <div className="text-center py-24">
            <Briefcase className="w-20 h-20 text-dark-border mx-auto mb-6" />
            <h3 className="text-xl font-medium text-text-primary mb-3">
              Aucun plaidoyer en cours
            </h3>
            <p className="text-text-secondary mb-8 max-w-md mx-auto">
              Utilisez cet outil pour générer des plaidoyers optimisés basés sur les faits et le droit canadien.
            </p>
            <div className="flex items-center justify-center space-x-4">
              <Button onClick={handleNewPleading} className="btn-primary">
                Créer un nouveau plaidoyer
              </Button>
              <Button onClick={handleImprovePleading} variant="outline">
                Améliorer un plaidoyer existant
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {pleadings.map(pleading => (
            <motion.div
              key={pleading.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-effect rounded-xl p-6 card-hover cursor-pointer"
              onClick={() => {
                setResult({ pleading: pleading.pleading, tone: pleading.tone });
                setView('result');
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Briefcase className="w-10 h-10 text-primary-blue" />
                  <div>
                    <h3 className="text-lg font-semibold text-text-primary">{pleading.title}</h3>
                    <p className="text-sm text-text-secondary">
                      Généré le {new Date(pleading.generatedAt).toLocaleDateString('fr-CA')} • Ton: {pleading.tone}
                    </p>
                  </div>
                </div>
                <FileText className="w-6 h-6 text-success-green" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCreateView = () => (
    <div>
      <div className="mb-8">
        <Button onClick={() => setView('list')} variant="outline" className="flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </Button>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-text-primary">Créer un nouveau plaidoyer</h2>

        <div className="glass-effect rounded-xl p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Description du dossier *
            </label>
            <Input
              value={formData.caseDescription}
              onChange={(e) => setFormData({ ...formData, caseDescription: e.target.value })}
              placeholder="Ex: Litige commercial concernant un contrat de vente non respecté..."
              className="bg-dark-bg border-dark-border"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Faits du dossier *
            </label>
            <Textarea
              value={formData.facts}
              onChange={(e) => setFormData({ ...formData, facts: e.target.value })}
              placeholder="Décrivez en détail les faits pertinents, dates importantes, montants, parties impliquées, etc."
              className="bg-dark-bg border-dark-border min-h-[200px]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Ton du plaidoyer
            </label>
            <select
              value={formData.tone}
              onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
              className="w-full p-2 rounded-lg bg-dark-bg border border-dark-border text-text-primary"
            >
              <option value="strict">Strict - Ferme et rigoureux</option>
              <option value="moderate">Modéré - Équilibré et professionnel</option>
              <option value="lenient">Conciliant - Ouvert au compromis</option>
            </select>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              onClick={handleGeneratePleading}
              disabled={isGenerating}
              className="flex-1 btn-primary"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Génération en cours...
                </>
              ) : (
                <>
                  <Briefcase className="w-5 h-5 mr-2" />
                  Générer le plaidoyer
                </>
              )}
            </Button>

            <Button
              onClick={handleGenerateVariants}
              disabled={isGenerating}
              variant="outline"
              className="flex-1"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Génération...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Générer 3 versions
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderImproveView = () => (
    <div>
      <div className="mb-8">
        <Button onClick={() => setView('list')} variant="outline" className="flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </Button>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-text-primary">Améliorer un plaidoyer existant</h2>

        <div className="glass-effect rounded-xl p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Collez votre plaidoyer ici *
            </label>
            <Textarea
              value={existingPleading}
              onChange={(e) => setExistingPleading(e.target.value)}
              placeholder="Collez le texte complet de votre plaidoyer à améliorer..."
              className="bg-dark-bg border-dark-border min-h-[300px]"
            />
          </div>

          <Button
            onClick={handleImprove}
            disabled={isGenerating}
            className="w-full btn-primary"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Amélioration en cours...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Améliorer avec MORICE IA
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );

  const renderResultView = () => (
    <div>
      <div className="flex items-center justify-between mb-8">
        <Button onClick={() => setView('list')} variant="outline" className="flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux plaidoyers</span>
        </Button>
        <Button
          onClick={() => handleDownload(
            result.pleading || result.improvement,
            `plaidoyer-${Date.now()}.txt`
          )}
          variant="outline"
        >
          <Download className="w-4 h-4 mr-2" />
          Télécharger
        </Button>
      </div>

      <div className="max-w-4xl mx-auto glass-effect rounded-xl p-8">
        <div className="flex items-center space-x-3 mb-6">
          <Briefcase className="w-10 h-10 text-primary-blue" />
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Plaidoyer Généré</h1>
            <p className="text-sm text-text-secondary">
              Propulsé par MORICE IA • {result?.tone && `Ton: ${result.tone}`}
            </p>
          </div>
        </div>

        <div className="prose prose-invert max-w-none">
          <div className="whitespace-pre-wrap text-text-primary leading-relaxed">
            {result?.pleading || result?.improvement}
          </div>
        </div>

        <div className="mt-8 p-4 bg-warning-orange/10 border-l-4 border-warning-orange rounded-r-lg">
          <p className="text-sm text-text-secondary">
            <strong className="text-warning-orange">Avertissement:</strong> Ce plaidoyer est généré par une intelligence artificielle 
            à titre d'assistance uniquement. Il doit être révisé et adapté par un avocat avant toute utilisation officielle.
          </p>
        </div>
      </div>
    </div>
  );

  const renderVariantsView = () => (
    <div>
      <div className="mb-8">
        <Button onClick={() => setView('list')} variant="outline" className="flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux plaidoyers</span>
        </Button>
      </div>

      <h2 className="text-2xl font-bold text-text-primary mb-6 text-center">3 Versions Générées</h2>

      <div className="grid md:grid-cols-3 gap-6">
        {variants?.map((variant, index) => {
          const titles = { strict: 'Version Stricte', moderate: 'Version Modérée', lenient: 'Version Conciliante' };
          const colors = { strict: 'error-red', moderate: 'primary-blue', lenient: 'success-green' };
          
          return (
            <motion.div
              key={variant.tone}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-effect rounded-xl p-6"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className={`w-3 h-3 rounded-full bg-${colors[variant.tone]}`}></div>
                <h3 className="text-lg font-bold text-text-primary">{titles[variant.tone]}</h3>
              </div>

              <div className="text-text-secondary text-sm mb-4 line-clamp-6">
                {variant.pleading.substring(0, 200)}...
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  onClick={() => {
                    setResult(variant);
                    setView('result');
                  }}
                  size="sm"
                  className="flex-1"
                >
                  Voir complet
                </Button>
                <Button
                  onClick={() => handleDownload(variant.pleading, `plaidoyer-${variant.tone}.txt`)}
                  size="sm"
                  variant="outline"
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8"
    >
      <AnimatePresence mode="wait">
        {view === 'list' && renderListView()}
        {view === 'create' && renderCreateView()}
        {view === 'improve' && renderImproveView()}
        {view === 'result' && renderResultView()}
        {view === 'variants' && renderVariantsView()}
      </AnimatePresence>
    </motion.div>
  );
};

export default PleadingCategory;