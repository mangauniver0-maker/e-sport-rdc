import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListMessages, useMarkMessageRead, useDeleteMessage } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Trash2, MailOpen, Mail } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";

export default function AdminMessages() {
  const { data, refetch } = useListMessages();
  const messages = data?.messages || [];
  const markRead = useMarkMessageRead();
  const deleteMessage = useDeleteMessage();
  const { toast } = useToast();

  const handleMarkRead = async (id: number, isRead: boolean) => {
    try {
      await markRead.mutateAsync({ id, data: { read: !isRead } });
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce message ?")) return;
    try {
      await deleteMessage.mutateAsync({ id });
      toast({ title: "Message supprimé" });
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold uppercase">Messages</h1>
        <p className="text-muted-foreground">Messages reçus via le formulaire de contact.</p>
      </div>

      <div className="flex flex-col gap-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Mail className="h-16 w-16 mb-4 opacity-30" />
            <p>Aucun message reçu</p>
          </div>
        ) : messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "bg-card rounded-lg border p-6 transition-colors",
              msg.read ? "border-white/5" : "border-primary/30"
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  {!msg.read && (
                    <span className="px-2 py-0.5 text-xs font-bold uppercase tracking-wider rounded bg-primary/20 text-primary">Nouveau</span>
                  )}
                  <span className="font-bold text-lg">{msg.name}</span>
                  <span className="text-muted-foreground text-sm">{msg.email}</span>
                  {msg.phone && <span className="text-muted-foreground text-sm">{msg.phone}</span>}
                </div>
                {msg.subject && <p className="text-sm font-bold text-primary mb-2">{msg.subject}</p>}
                <p className="text-muted-foreground whitespace-pre-wrap">{msg.message}</p>
                <p className="text-xs text-muted-foreground mt-3">
                  {format(new Date(msg.createdAt), "dd MMMM yyyy 'à' HH:mm", { locale: fr })}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleMarkRead(msg.id, msg.read)}
                  className="p-2 text-muted-foreground hover:text-primary"
                  title={msg.read ? "Marquer non lu" : "Marquer lu"}
                >
                  {msg.read ? <Mail className="h-5 w-5" /> : <MailOpen className="h-5 w-5" />}
                </button>
                <button
                  onClick={() => handleDelete(msg.id)}
                  className="p-2 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
