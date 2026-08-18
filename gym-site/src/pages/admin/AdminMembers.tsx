import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListMembers, useDeleteMember } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

export default function AdminMembers() {
  const [search, setSearch] = useState("");
  const { data: response, isLoading, refetch } = useListMembers({ search, limit: 50 });
  const members = response?.members || [];
  
  const deleteMember = useDeleteMember();
  const { toast } = useToast();

  const handleDelete = async (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce membre ?")) {
      try {
        await deleteMember.mutateAsync({ id });
        toast({ title: "Membre supprimé" });
        refetch();
      } catch (e) {
        toast({ title: "Erreur", variant: "destructive" });
      }
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold uppercase">Membres</h1>
          <p className="text-muted-foreground">Gérez vos adhérents.</p>
        </div>
        <Link href="/admin/members/new" className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 inline-flex items-center justify-center rounded-md text-sm font-bold uppercase tracking-wider gap-2">
          <Plus className="h-4 w-4" /> Nouveau Membre
        </Link>
      </div>

      <div className="bg-card rounded-lg border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5 flex gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Rechercher un membre..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background border-white/10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/5 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">Nom</th>
                <th className="px-6 py-4 font-medium">Contact</th>
                <th className="px-6 py-4 font-medium">Abonnement</th>
                <th className="px-6 py-4 font-medium">Statut</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Chargement...</td></tr>
              ) : members.length > 0 ? (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap font-medium">{member.fullName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                      {member.email}<br/>{member.phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                      {member.subscriptionName || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-bold uppercase tracking-wider rounded ${
                        member.status === 'actif' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                      }`}>
                        {member.status || 'actif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/admin/members/${member.id}`} className="p-2 text-muted-foreground hover:text-white transition-colors">
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button onClick={() => handleDelete(member.id)} className="p-2 text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    Aucun membre trouvé
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
