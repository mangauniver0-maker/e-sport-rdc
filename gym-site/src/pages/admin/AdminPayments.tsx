import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListPayments } from "@workspace/api-client-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useState } from "react";

export default function AdminPayments() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useListPayments({ page, limit: 20 });
  const payments = data?.payments || [];
  const total = data?.total || 0;

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold uppercase">Paiements</h1>
        <p className="text-muted-foreground">Historique de tous les paiements.</p>
      </div>

      <div className="bg-card rounded-lg border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/5 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">Membre</th>
                <th className="px-6 py-4 font-medium">Abonnement</th>
                <th className="px-6 py-4 font-medium">Montant</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Méthode</th>
                <th className="px-6 py-4 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Chargement...</td></tr>
              ) : payments.length > 0 ? (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap font-medium">{p.memberName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">{p.subscriptionName || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold">{p.amount}€</td>
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                      {format(new Date(p.date), 'dd/MM/yyyy', { locale: fr })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground capitalize">{p.method || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-bold uppercase tracking-wider rounded ${
                        p.status === 'completed' ? 'bg-green-500/20 text-green-500' :
                        p.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-red-500/20 text-red-500'
                      }`}>{p.status}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">Aucun paiement</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {total > 20 && (
          <div className="p-4 border-t border-white/5 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{total} paiements au total</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 bg-white/5 hover:bg-white/10 disabled:opacity-40 rounded text-sm">Préc.</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page * 20 >= total}
                className="px-3 py-1 bg-white/5 hover:bg-white/10 disabled:opacity-40 rounded text-sm">Suiv.</button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
