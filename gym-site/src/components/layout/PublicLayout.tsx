import { Link, useLocation } from "wouter";
import { Menu, X, Dumbbell } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Accueil" },
    { href: "/about", label: "À Propos" },
    { href: "/programs", label: "Programmes" },
    { href: "/coaches", label: "Coachs" },
    { href: "/schedule", label: "Planning" },
    { href: "/subscriptions", label: "Tarifs" },
    { href: "/gallery", label: "Galerie" },
    { href: "/news", label: "Actualités" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <Dumbbell className="h-8 w-8 text-primary group-hover:rotate-12 transition-transform" />
            <span className="font-display text-2xl font-bold tracking-wider">FIT<span className="text-primary">ZONE</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-6">
            {links.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary uppercase tracking-wider",
                  location === link.href ? "text-primary" : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/inscription" className={cn(
              "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
              "bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 py-2 uppercase tracking-wider"
            )}>
              S'inscrire
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="xl:hidden p-2 text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <div className="xl:hidden absolute top-20 left-0 w-full bg-background border-b border-white/10 p-4 flex flex-col gap-4">
            {links.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={cn(
                  "block text-lg font-medium transition-colors hover:text-primary uppercase tracking-wider",
                  location === link.href ? "text-primary" : "text-muted-foreground"
                )}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link 
              href="/inscription" 
              className="mt-4 flex w-full items-center justify-center rounded-md bg-primary text-primary-foreground h-12 text-lg font-bold uppercase tracking-wider"
              onClick={() => setIsOpen(false)}
            >
              S'inscrire
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-white/10 bg-black py-12 mt-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <Link href="/" className="flex items-center gap-2 mb-6">
                <Dumbbell className="h-8 w-8 text-primary" />
                <span className="font-display text-2xl font-bold tracking-wider">FIT<span className="text-primary">ZONE</span></span>
              </Link>
              <p className="text-muted-foreground">
                La salle de sport de référence pour atteindre vos objectifs avec des professionnels passionnés.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl mb-4">Liens Rapides</h3>
              <ul className="space-y-2">
                {links.slice(0, 5).map(l => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-muted-foreground hover:text-primary transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-xl mb-4">Contact</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>123 Rue de la Forme, 75000 Paris</li>
                <li>+33 1 23 45 67 89</li>
                <li>contact@fitzone.com</li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-xl mb-4">Horaires</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>Lun - Ven: 6h00 - 23h00</li>
                <li>Samedi: 8h00 - 20h00</li>
                <li>Dimanche: 8h00 - 18h00</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/10 text-center text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} FitZone. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
