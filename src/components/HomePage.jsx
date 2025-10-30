
import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Briefcase, Gavel, ArrowRight, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

const HomePage = ({ onStartCase }) => {
  const categories = [
    {
      icon: FileText,
      title: 'Analyse de Documents',
      description: 'Analysez des documents juridiques de manière indépendante pour extraire des informations clés.',
      access: 'Tous profils'
    },
    {
      icon: Briefcase,
      title: 'Plaidoyer Assisté par IA',
      description: 'Créez et améliorez des plaidoyers avec des suggestions basées sur le droit canadien.',
      access: 'Avocats uniquement'
    },
    {
      icon: Gavel,
      title: 'Tribunal Virtuel',
      description: 'Participez à un processus contradictoire en temps réel, arbitré par l\'IA.',
      access: 'Tous profils'
    }
  ];

  const stats = [
    { number: '1,2k+', label: 'Utilisateurs Actifs' },
    { number: '92%', label: 'Satisfaction' },
    { number: '24h', label: 'Analyse moyenne' },
    { number: '3', label: 'Catégories d\'outils' }
  ];

  return (
    <div className="overflow-x-hidden">
      <section className="relative py-24 md:py-32 text-center">
        <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-text-primary mb-6 font-serif">
              L'arbitrage virtuel
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-blue to-accent-cyan">
                nouvelle génération.
              </span>
            </h1>
            <p className="text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
              MORICE est une plateforme complète offrant analyse de documents, assistance au plaidoyer et un tribunal virtuel pour une résolution de litiges efficace et moderne.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-12 flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button 
              onClick={onStartCase}
              className="btn-primary text-lg px-8 py-6"
            >
              Commencer
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              variant="outline"
              className="text-lg px-8 py-6 border-dark-border text-text-secondary hover:text-text-primary hover:border-text-primary"
              onClick={() => document.getElementById('categories').scrollIntoView({ behavior: 'smooth' })}
            >
              Découvrir les catégories
            </Button>
          </motion.div>
        </div>
      </section>

      <section className="py-8 bg-dark-card/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="legal-disclaimer">
            <div className="flex items-start space-x-3">
              <Shield className="w-6 h-6 text-warning-orange mt-1 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-warning-orange mb-2">Avertissement Légal</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  <strong>MORICE fournit des analyses informatives et non-contraignantes.</strong> 
                  Nos services ne constituent pas des conseils juridiques. Pour toute action en justice, consultez un professionnel du droit.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="py-24 bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-text-primary mb-4 font-serif">
              Les 3 catégories de MORICE
            </h2>
            <p className="text-xl text-text-secondary max-w-2xl mx-auto">
              Des outils spécialisés pour chaque étape de la résolution de votre litige.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {categories.map((category, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center p-8 rounded-xl glass-effect card-hover flex flex-col"
              >
                <div className="w-16 h-16 bg-primary-blue/10 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-primary-blue/20">
                  <category.icon className="w-8 h-8 text-primary-blue" />
                </div>
                <h3 className="text-xl font-semibold text-text-primary mb-3">{category.title}</h3>
                <p className="text-text-secondary flex-grow">{category.description}</p>
                <div className="mt-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${category.access.includes('Avocats') ? 'bg-warning-orange/20 text-warning-orange' : 'bg-success-green/20 text-success-green'}`}>
                    {category.access}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center glass-effect p-8 rounded-xl"
              >
                <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-blue to-accent-cyan mb-2">{stat.number}</div>
                <div className="text-text-secondary">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl font-bold text-text-primary mb-6 font-serif">
              Prêt à trouver une solution ?
            </h2>
            <p className="text-xl text-text-secondary mb-8">
              Créez votre compte et laissez notre technologie vous guider vers une résolution.
            </p>
            <Button 
              onClick={onStartCase}
              className="btn-primary text-lg px-8 py-6"
            >
              Créer mon compte
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
