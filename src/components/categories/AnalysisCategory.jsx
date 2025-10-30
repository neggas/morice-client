import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Plus, ArrowLeft, Upload, Loader2, Download, CheckCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { analysisService } from '@/services/claudeService';
import jsPDF from 'jspdf';

const AnalysisCategory = ({ user, onBack }) => {
  const [view, setView] = useState('list'); // 'list', 'upload', 'result'
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) return;

    // Vérifier le nombre de fichiers (max 10)
    if (files.length > 10) {
      toast({
        title: "Trop de fichiers",
        description: "Vous pouvez analyser jusqu'à 10 fichiers simultanément.",
        variant: "destructive"
      });
      return;
    }

    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    const validFiles = [];
    
    for (const file of files) {
      // Vérifier le type de fichier
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Format non supporté",
          description: `${file.name}: Format non supporté. Utilisez PDF, DOC, DOCX ou TXT.`,
          variant: "destructive"
        });
        continue;
      }

      // Vérifier la taille (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Fichier trop volumineux",
          description: `${file.name}: Taille maximale de 10MB dépassée.`,
          variant: "destructive"
        });
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      setSelectedFiles(validFiles);
      setView('upload');
    }
  };

  const handleAnalyze = async () => {
    if (selectedFiles.length === 0) return;

    setIsAnalyzing(true);

    try {
      let result;
      
      // Si un seul fichier, utiliser l'ancienne méthode
      if (selectedFiles.length === 1) {
        const file = selectedFiles[0];
        result = await analysisService.analyzeDocument(file, file.name);
      } else {
        // Plusieurs fichiers - analyser comme un dossier unique
        result = await analysisService.analyzeMultipleDocuments(selectedFiles);
      }
      
      setAnalysisResult(result);
      
      // Ajouter à la liste des analyses
      const newAnalysis = {
        id: `analysis-${Date.now()}`,
        fileName: result.fileName,
        analyzedAt: result.analyzedAt,
        analysis: result.analysis,
        wordCount: result.wordCount,
        documentsCount: result.documentsCount || 1,
        documents: result.documents || []
      };
      setAnalyses(prev => [newAnalysis, ...prev]);
      
      setView('result');
      
      toast({
        title: "✅ Analyse terminée",
        description: selectedFiles.length > 1 
          ? `Dossier de ${selectedFiles.length} documents analysé avec succès.`
          : "Le document a été analysé avec succès.",
      });
    } catch (error) {
      console.error('Erreur analyse:', error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible d'analyser les documents. Vérifiez que le backend est démarré.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadAnalysis = () => {
    if (!analysisResult) return;

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      const maxWidth = pageWidth - (margin * 2);
      let yPosition = margin;

      // Fonction pour ajouter du texte avec gestion des pages
      const addText = (text, fontSize = 10, isBold = false, color = [0, 0, 0]) => {
        doc.setFontSize(fontSize);
        doc.setTextColor(...color);
        doc.setFont('helvetica', isBold ? 'bold' : 'normal');
        
        const lines = doc.splitTextToSize(text, maxWidth);
        
        lines.forEach(line => {
          if (yPosition > pageHeight - margin) {
            doc.addPage();
            yPosition = margin;
          }
          doc.text(line, margin, yPosition);
          yPosition += fontSize * 0.5;
        });
        
        yPosition += 3; // Espace après le paragraphe
      };

      // En-tête
      addText('ANALYSE JURIDIQUE', 18, true, [0, 102, 204]);
      addText('Généré par MORICE IA', 10, false, [100, 100, 100]);
      yPosition += 5;

      // Informations du document
      if (analysisResult.documentsCount > 1) {
        addText(`📁 Dossier: ${analysisResult.documentsCount} documents`, 12, true);
        if (analysisResult.documents) {
          analysisResult.documents.forEach((doc, idx) => {
            addText(`   ${idx + 1}. ${doc.name} (${doc.wordCount} mots)`, 9);
          });
        }
      } else {
        addText(`📄 Fichier: ${analysisResult.fileName}`, 11, true);
      }
      
      addText(`📅 Date d'analyse: ${new Date(analysisResult.analyzedAt).toLocaleString('fr-CA')}`, 9);
      addText(`📊 Nombre de mots: ${analysisResult.wordCount}`, 9);
      yPosition += 5;

      // Ligne de séparation
      doc.setDrawColor(0, 102, 204);
      doc.setLineWidth(0.5);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 10;

      // Contenu de l'analyse
      const analysisText = analysisResult.analysis;
      
      // Traiter le texte ligne par ligne pour préserver la structure
      const lines = analysisText.split('\n');
      
      lines.forEach(line => {
        const trimmedLine = line.trim();
        
        if (!trimmedLine) {
          yPosition += 3;
          return;
        }
        
        // Titres principaux (##)
        if (trimmedLine.startsWith('## ')) {
          yPosition += 5;
          addText(trimmedLine.substring(3), 14, true, [0, 102, 204]);
          return;
        }
        
        // Sous-titres (###)
        if (trimmedLine.startsWith('### ')) {
          yPosition += 3;
          addText(trimmedLine.substring(4), 12, true, [51, 51, 51]);
          return;
        }
        
        // Sous-sous-titres (####)
        if (trimmedLine.startsWith('#### ')) {
          yPosition += 2;
          addText(trimmedLine.substring(5), 11, true, [51, 51, 51]);
          return;
        }
        
        // Texte en gras (**texte**)
        if (trimmedLine.includes('**')) {
          const parts = trimmedLine.split('**');
          let processedText = '';
          parts.forEach((part, idx) => {
            if (idx % 2 === 1) {
              processedText += part; // Le texte entre ** (on le garde mais sans le formater spécialement ici)
            } else {
              processedText += part;
            }
          });
          addText(processedText, 10, trimmedLine.match(/^\*\*/));
          return;
        }
        
        // Listes à puces
        if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
          addText(`  • ${trimmedLine.substring(2)}`, 10);
          return;
        }
        
        // Listes numérotées
        if (trimmedLine.match(/^\d+\./)) {
          addText(`  ${trimmedLine}`, 10);
          return;
        }
        
        // Texte normal
        addText(trimmedLine, 10);
      });

      // Pied de page - Avertissement
      yPosition += 10;
      doc.setDrawColor(255, 153, 0);
      doc.setLineWidth(0.5);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 8;

      addText('⚠️ AVERTISSEMENT', 11, true, [255, 153, 0]);
      addText('Cette analyse est fournie à titre informatif par MORICE et ne constitue pas un avis juridique. Consultez un avocat membre du Barreau du Québec pour des conseils spécifiques à votre situation.', 9, false, [100, 100, 100]);

      // Numérotation des pages
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Page ${i} / ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      }

      // Sauvegarder le PDF
      const fileName = analysisResult.documentsCount > 1 
        ? `analyse-dossier-${analysisResult.documentsCount}-docs.pdf`
        : `analyse-${analysisResult.fileName.replace(/\.[^/.]+$/, '')}.pdf`;
      
      doc.save(fileName);

      toast({
        title: "✅ Téléchargement réussi",
        description: "L'analyse a été téléchargée en PDF.",
      });
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      toast({
        title: "Erreur",
        description: "Impossible de générer le PDF.",
        variant: "destructive"
      });
    }
  };

  const handleNewAnalysis = () => {
    setSelectedFiles([]);
    setAnalysisResult(null);
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setSelectedFiles([]);
    setAnalysisResult(null);
    setView('list');
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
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
              Analyse de Documents
            </h1>
            <p className="text-text-secondary mt-2">
              Analysez des documents juridiques avec MORICE IA
            </p>
          </div>
        </div>
        <Button onClick={handleNewAnalysis} className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Nouvelle Analyse</span>
        </Button>
      </div>

      {analyses.length === 0 ? (
        <div className="glass-effect rounded-xl p-6">
          <div className="text-center py-24">
            <FileText className="w-20 h-20 text-dark-border mx-auto mb-6" />
            <h3 className="text-xl font-medium text-text-primary mb-3">
              Aucune analyse pour le moment
            </h3>
            <p className="text-text-secondary mb-8 max-w-md mx-auto">
              Commencez par soumettre un document pour obtenir une analyse détaillée par MORICE IA.
            </p>
            <Button onClick={handleNewAnalysis} className="btn-primary">
              Démarrer une nouvelle analyse
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {analyses.map(analysis => (
            <motion.div
              key={analysis.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-effect rounded-xl p-6 card-hover cursor-pointer"
              onClick={() => {
                setAnalysisResult(analysis);
                setView('result');
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <FileText className="w-10 h-10 text-primary-blue" />
                  <div>
                    <h3 className="text-lg font-semibold text-text-primary">{analysis.fileName}</h3>
                    <p className="text-sm text-text-secondary">
                      Analysé le {new Date(analysis.analyzedAt).toLocaleDateString('fr-CA')}
                    </p>
                  </div>
                </div>
                <CheckCircle className="w-6 h-6 text-success-green" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  const renderUploadView = () => (
    <div>
      <div className="mb-8">
        <Button onClick={handleReset} variant="outline" className="flex items-center space-x-2 border-dark-border text-text-secondary hover:border-primary-blue hover:text-primary-blue">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </Button>
      </div>

      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-text-primary mb-6">
          Analyser {selectedFiles.length > 1 ? `${selectedFiles.length} documents` : 'un document'}
        </h2>
        
        <div className="glass-effect rounded-xl p-8">
          {selectedFiles.length > 0 ? (
            <div className="space-y-6">
              {/* Liste des fichiers sélectionnés */}
              <div className="space-y-3">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-dark-card/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-10 h-10 text-primary-blue" />
                      <div>
                        <p className="font-medium text-text-primary">{file.name}</p>
                        <p className="text-sm text-text-secondary">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(index)}
                      disabled={isAnalyzing}
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Bouton pour ajouter plus de fichiers */}
              {selectedFiles.length < 10 && !isAnalyzing && (
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="w-full"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Ajouter d'autres documents ({selectedFiles.length}/10)
                </Button>
              )}

              {/* Bouton d'analyse */}
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing || selectedFiles.length === 0}
                className="w-full btn-primary"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyse en cours... ({selectedFiles.length} document{selectedFiles.length > 1 ? 's' : ''})
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5 mr-2" />
                    Analyser {selectedFiles.length > 1 ? `les ${selectedFiles.length} documents` : 'le document'}
                  </>
                )}
              </Button>

              {selectedFiles.length > 1 && (
                <p className="text-sm text-center text-text-secondary">
                  Les documents seront analysés simultanément
                </p>
              )}
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="upload-zone"
            >
              <Upload className="w-16 h-16 text-primary-blue mx-auto mb-4" />
              <h3 className="text-xl font-medium text-text-primary mb-2">
                Cliquez pour sélectionner vos documents
              </h3>
              <p className="text-text-secondary text-sm mb-2">
                Formats supportés: PDF, DOC, DOCX, TXT (max 10MB par fichier)
              </p>
              <p className="text-sm text-primary-blue font-medium">
                ✨ Vous pouvez sélectionner jusqu'à 10 documents simultanément
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderResultView = () => (
    <div>
      <div className="flex items-center justify-between mb-8">
        <Button onClick={handleReset} variant="outline" className="flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux analyses</span>
        </Button>
        <div className="flex items-center space-x-3">
          <Button onClick={handleDownloadAnalysis} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Télécharger
          </Button>
          <Button onClick={handleNewAnalysis} className="btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle analyse
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto glass-effect rounded-xl p-8">
        <div className="flex items-center space-x-3 mb-6">
          <FileText className="w-10 h-10 text-primary-blue" />
          <div>
            <h1 className="text-2xl font-bold text-text-primary">
              {analysisResult?.documentsCount > 1 
                ? `Étude de Cas - ${analysisResult.documentsCount} Documents`
                : analysisResult?.fileName}
            </h1>
            <p className="text-sm text-text-secondary">
              Analysé le {new Date(analysisResult?.analyzedAt).toLocaleString('fr-CA')} • {analysisResult?.wordCount} mots
            </p>
          </div>
        </div>

        {/* Afficher la liste des documents si c'est un dossier */}
        {analysisResult?.documentsCount > 1 && analysisResult?.documents && (
          <div className="mb-6 p-4 bg-primary-blue/10 border border-primary-blue/30 rounded-lg">
            <h3 className="text-lg font-bold text-text-primary mb-3">📁 Documents du dossier:</h3>
            <ul className="space-y-2">
              {analysisResult.documents.map((doc, idx) => (
                <li key={idx} className="flex items-center text-text-secondary">
                  <CheckCircle className="w-4 h-4 text-success-green mr-2" />
                  <span>{doc.name}</span>
                  <span className="ml-auto text-xs">({doc.wordCount} mots)</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="prose prose-invert max-w-none">
          <div className="whitespace-pre-wrap text-text-primary leading-relaxed">
            {analysisResult?.analysis}
          </div>
        </div>

        <div className="mt-8 p-4 bg-warning-orange/10 border-l-4 border-warning-orange rounded-r-lg">
          <p className="text-sm text-text-secondary">
            <strong className="text-warning-orange">Avertissement:</strong> Cette analyse est fournie à titre informatif par MORICE 
            et ne constitue pas un avis juridique. Consultez un avocat pour des conseils spécifiques à votre situation.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        onChange={handleFileSelect}
        className="hidden"
        multiple
      />

      <AnimatePresence mode="wait">
        {view === 'list' && renderListView()}
        {view === 'upload' && renderUploadView()}
        {view === 'result' && renderResultView()}
      </AnimatePresence>
    </motion.div>
  );
};

export default AnalysisCategory;