import { useState } from "react";
import { useLocation } from "wouter";
import { useAdminLogin } from "@workspace/api-client-react";
import { Dumbbell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const loginMutation = useAdminLogin();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginMutation.mutateAsync({ data: { username, password } });
      window.location.href = "/admin"; // Force reload to fetch me endpoint correctly
    } catch (error) {
      toast({ title: "Erreur", description: "Identifiants incorrects.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-card p-8 rounded-lg border border-white/10 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <Dumbbell className="h-12 w-12 text-primary mb-4" />
          <h1 className="text-3xl font-display font-bold uppercase tracking-wider text-center">
            FIT<span className="text-primary">ADMIN</span>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm text-center">
            Connectez-vous pour accéder au tableau de bord.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Nom d'utilisateur</label>
            <Input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required 
              className="bg-background"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Mot de passe</label>
            <Input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              className="bg-background"
            />
          </div>
          <Button 
            type="submit" 
            className="w-full h-12 text-lg font-bold uppercase tracking-wider" 
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Connexion..." : "Se connecter"}
          </Button>
        </form>
      </div>
    </div>
  );
}
