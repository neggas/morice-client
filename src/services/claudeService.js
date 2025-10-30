import fetchAPI from './api';

/**
 * Service pour les interactions avec MORICE IA via le backend
 */

/**
 * TRIBUNAL VIRTUEL
 */
export const courtService = {
  /**
   * Génère une réponse de l'arbitre MORICE
   * @param {Object} data - Données de l'audience
   * @returns {Promise<Object>} Réponse de MORICE IA avec la prochaine question
   */
  generateResponse: async (data) => {
    return fetchAPI('/court/respond', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Génère le jugement final
   * @param {Object} data - Transcript complet et informations du dossier
   * @returns {Promise<Object>} Jugement complet
   */
  generateJudgment: async (data) => {
    return fetchAPI('/court/judgment', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

/**
 * ANALYSE DE DOCUMENTS
 */
export const analysisService = {
  /**
   * Analyse un document juridique
   * @param {File} file - Fichier à analyser
   * @param {string} fileName - Nom du fichier
   * @returns {Promise<Object>} Analyse complète
   */
  analyzeDocument: async (file, fileName) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', fileName);
    formData.append('fileType', file.type);

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    
    const response = await fetch(`${API_BASE_URL}/analysis/document`, {
      method: 'POST',
      body: formData,
      // Ne pas définir Content-Type, le navigateur le fera automatiquement avec la boundary
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Erreur lors de l\'analyse');
    }

    return await response.json();
  },

  /**
   * Analyse plusieurs documents juridiques simultanément
   * @param {FileList|Array<File>} files - Liste de fichiers à analyser
   * @returns {Promise<Object>} Résultats d'analyse pour tous les fichiers
   */
  analyzeMultipleDocuments: async (files) => {
    const formData = new FormData();
    
    // Ajouter tous les fichiers
    Array.from(files).forEach((file) => {
      formData.append('files', file);
    });

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
    
    const response = await fetch(`${API_BASE_URL}/analysis/documents/multiple`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Erreur lors de l\'analyse multiple');
    }

    return await response.json();
  },

  /**
   * Extrait des informations spécifiques d'un texte
   * @param {string} text - Texte à analyser
   * @param {string} extractionType - Type d'extraction (parties, dates, amounts, clauses)
   * @returns {Promise<Object>} Informations extraites
   */
  extractInformation: async (text, extractionType) => {
    return fetchAPI('/analysis/extract', {
      method: 'POST',
      body: JSON.stringify({ text, extractionType }),
    });
  },
};

/**
 * PLAIDOYERS
 */
export const pleadingService = {
  /**
   * Génère un nouveau plaidoyer
   * @param {Object} data - Informations du dossier
   * @returns {Promise<Object>} Plaidoyer généré
   */
  generatePleading: async (data) => {
    return fetchAPI('/pleading/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Améliore un plaidoyer existant
   * @param {string} existingPleading - Texte du plaidoyer à améliorer
   * @param {string} improvementFocus - Focus de l'amélioration
   * @returns {Promise<Object>} Plaidoyer amélioré
   */
  improvePleading: async (existingPleading, improvementFocus = 'all') => {
    return fetchAPI('/pleading/improve', {
      method: 'POST',
      body: JSON.stringify({ existingPleading, improvementFocus }),
    });
  },

  /**
   * Génère les 3 versions (Stricte, Modérée, Sévère)
   * @param {Object} data - Informations du dossier
   * @returns {Promise<Object>} 3 versions du plaidoyer
   */
  generateVariants: async (data) => {
    return fetchAPI('/pleading/generate-variants', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

/**
 * Hook pour vérifier la connexion au backend
 */
export const useBackendHealth = () => {
  const [isHealthy, setIsHealthy] = React.useState(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    const checkBackend = async () => {
      try {
        const health = await fetchAPI('/health');
        setIsHealthy(health.status === 'ok');
      } catch (err) {
        setIsHealthy(false);
        setError(err.message);
      }
    };

    checkBackend();
  }, []);

  return { isHealthy, error };
};

export default {
  courtService,
  analysisService,
  pleadingService,
};

