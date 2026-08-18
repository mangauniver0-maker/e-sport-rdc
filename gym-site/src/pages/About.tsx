import { PublicLayout } from "@/components/layout/PublicLayout";
import { motion } from "framer-motion";
import { Dumbbell, Target, Users, Zap } from "lucide-react";

export default function About() {
  return (
    <PublicLayout>
      <div className="bg-card border-b border-white/10 pt-32 pb-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-display font-bold uppercase mb-4">Notre <span className="text-primary">Histoire</span></h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Plus qu'une simple salle de sport, FitZone est une communauté dédiée au dépassement de soi.
          </p>
        </div>
      </div>

      <div className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <img 
                src="/attached_assets/generated_images/hero.jpg" 
                alt="FitZone Interior" 
                className="rounded-lg shadow-2xl"
              />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-display font-bold uppercase mb-6">L'Excellence comme <span className="text-primary">Standard</span></h2>
              <div className="space-y-6 text-lg text-muted-foreground">
                <p>
                  Fondée en 2020, FitZone est née d'une vision simple : créer un espace où l'équipement de classe mondiale rencontre une expertise d'entraînement inégalée.
                </p>
                <p>
                  Nous ne croyons pas aux solutions miracles. Nous croyons au travail acharné, à la discipline et à l'encadrement professionnel. Notre espace de plus de 2000m² est conçu pour offrir les meilleures conditions d'entraînement possibles.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6 mt-12">
                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg text-primary">
                    <Target className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold uppercase tracking-wider mb-1">Objectifs</h3>
                    <p className="text-sm text-muted-foreground">Des résultats mesurables et durables</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg text-primary">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold uppercase tracking-wider mb-1">Communauté</h3>
                    <p className="text-sm text-muted-foreground">Soutien mutuel et respect</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg text-primary">
                    <Dumbbell className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold uppercase tracking-wider mb-1">Équipement</h3>
                    <p className="text-sm text-muted-foreground">Matériel premium dernière génération</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 p-3 rounded-lg text-primary">
                    <Zap className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold uppercase tracking-wider mb-1">Énergie</h3>
                    <p className="text-sm text-muted-foreground">Une atmosphère motivante</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
