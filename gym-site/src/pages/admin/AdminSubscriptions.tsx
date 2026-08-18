import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListSubscriptions, useDeleteSubscription, useUpdateSubscription, useCreateSubscription } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Plus } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const subSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  price: z.coerce.number().min(0),
  duration: z.string().min(1),
  benefits: z.string().transform(str => str.split(',').map(s => s.trim()).filter(Boolean)),
  active: z.boolean().default(true)
});

export default function AdminSubscriptions() {
  const { data: subscriptions = [], refetch } = useListSubscriptions();
  const deleteSub = useDeleteSubscription();
  const createSub = useCreateSubscription();
  const updateSub = useUpdateSubscription();
  const { toast } = useToast();
  
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm<z.infer<typeof subSchema>>({
    resolver: zodResolver(subSchema),
    defaultValues: { name: "", type: "mensuel", price: 0, duration: "1 mois", benefits: [], active: true }
  });

  const handleOpenEdit = (sub: any) => {
    setEditingId(sub.id);
    form.reset({
      name: sub.name,
      type: sub.type,
      price: sub.price,
      duration: sub.duration,
      benefits: sub.benefits.join(', '),
      active: sub.active
    });
    setIsOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    form.reset({ name: "", type: "mensuel", price: 0, duration: "1 mois", benefits: [], active: true });
    setIsOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof subSchema>) => {
    try {
      if (editingId) {
        await updateSub.mutateAsync({ id: editingId, data: values });
        toast({ title: "Abonnement mis à jour" });
      } else {
        await createSub.mutateAsync({ data: values });
        toast({ title: "Abonnement créé" });
      }
      setIsOpen(false);
      refetch();
    } catch (e) {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Supprimer cet abonnement ?")) {
      try {
        await deleteSub.mutateAsync({ id });
        toast({ title: "Supprimé" });
        refetch();
      } catch (e) {
        toast({ title: "Erreur", variant: "destructive" });
      }
    }
  };

  const handleToggleActive = async (id: number, active: boolean) => {
    try {
      await updateSub.mutateAsync({ id, data: { active: !active } });
      refetch();
    } catch (e) {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold uppercase">Abonnements</h1>
          <p className="text-muted-foreground">Gérez les plans tarifaires.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenCreate} className="gap-2"><Plus className="h-4 w-4"/> Nouveau Plan</Button>
          </DialogTrigger>
          <DialogContent className="bg-card text-foreground border-white/10 sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display uppercase">{editingId ? "Modifier" : "Nouveau"} Plan</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <FormField control={form.control} name="name" render={({field}) => (
                  <FormItem><FormLabel>Nom</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>
                )}/>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="type" render={({field}) => (
                    <FormItem><FormLabel>Type</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent><SelectItem value="journalier">Journalier</SelectItem><SelectItem value="mensuel">Mensuel</SelectItem><SelectItem value="annuel">Annuel</SelectItem></SelectContent></Select></FormItem>
                  )}/>
                  <FormField control={form.control} name="price" render={({field}) => (
                    <FormItem><FormLabel>Prix (€)</FormLabel><FormControl><Input type="number" step="0.01" {...field}/></FormControl></FormItem>
                  )}/>
                </div>
                <FormField control={form.control} name="duration" render={({field}) => (
                  <FormItem><FormLabel>Durée (ex: 1 mois)</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>
                )}/>
                <FormField control={form.control} name="benefits" render={({field}) => (
                  <FormItem><FormLabel>Avantages (séparés par virgule)</FormLabel><FormControl><Input {...field}/></FormControl></FormItem>
                )}/>
                <Button type="submit" className="w-full">{editingId ? "Mettre à jour" : "Créer"}</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subscriptions.map(sub => (
          <div key={sub.id} className={`bg-card p-6 rounded-lg border ${sub.active ? 'border-primary/50' : 'border-white/5'} flex flex-col`}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-display font-bold text-xl uppercase">{sub.name}</h3>
              <span className="text-2xl font-bold text-primary">{sub.price}€</span>
            </div>
            <p className="text-muted-foreground mb-4 text-sm">Durée: {sub.duration}</p>
            <ul className="text-sm space-y-1 mb-6 flex-1 text-gray-300">
              {sub.benefits.map((b, i) => <li key={i}>• {b}</li>)}
            </ul>
            <div className="flex justify-between items-center pt-4 border-t border-white/5">
              <button 
                onClick={() => handleToggleActive(sub.id, sub.active)}
                className={`text-sm font-bold uppercase tracking-wider ${sub.active ? 'text-green-500' : 'text-muted-foreground'}`}
              >
                {sub.active ? 'Actif' : 'Inactif'}
              </button>
              <div className="flex gap-2">
                <button onClick={() => handleOpenEdit(sub)} className="p-2 text-muted-foreground hover:text-white"><Edit className="h-4 w-4"/></button>
                <button onClick={() => handleDelete(sub.id)} className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4"/></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
