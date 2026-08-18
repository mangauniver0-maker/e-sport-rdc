import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListCoaches, useCreateCoach, useUpdateCoach, useDeleteCoach } from "@workspace/api-client-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Edit, Trash2 } from "lucide-react";

const coachSchema = z.object({
  name: z.string().min(1, "Nom requis"),
  specialty: z.string().min(1, "Spécialité requise"),
  experience: z.string().optional(),
  description: z.string().optional(),
  photoUrl: z.string().optional(),
});

export default function AdminCoaches() {
  const { data: coaches = [], refetch } = useListCoaches();
  const createCoach = useCreateCoach();
  const updateCoach = useUpdateCoach();
  const deleteCoach = useDeleteCoach();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm<z.infer<typeof coachSchema>>({
    resolver: zodResolver(coachSchema),
    defaultValues: { name: "", specialty: "", experience: "", description: "", photoUrl: "" },
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    form.reset({ name: "", specialty: "", experience: "", description: "", photoUrl: "" });
    setIsOpen(true);
  };

  const handleOpenEdit = (coach: any) => {
    setEditingId(coach.id);
    form.reset({
      name: coach.name,
      specialty: coach.specialty,
      experience: coach.experience || "",
      description: coach.description || "",
      photoUrl: coach.photoUrl || "",
    });
    setIsOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof coachSchema>) => {
    try {
      if (editingId) {
        await updateCoach.mutateAsync({ id: editingId, data: values });
        toast({ title: "Coach mis à jour" });
      } else {
        await createCoach.mutateAsync({ data: values });
        toast({ title: "Coach créé" });
      }
      setIsOpen(false);
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce coach ?")) return;
    try {
      await deleteCoach.mutateAsync({ id });
      toast({ title: "Supprimé" });
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold uppercase">Coachs</h1>
          <p className="text-muted-foreground">Gérez l'équipe de coaches.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenCreate} className="gap-2"><Plus className="h-4 w-4" /> Nouveau Coach</Button>
          </DialogTrigger>
          <DialogContent className="bg-card text-foreground border-white/10 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display uppercase">{editingId ? "Modifier" : "Nouveau"} Coach</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Nom</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="specialty" render={({ field }) => (
                  <FormItem><FormLabel>Spécialité</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="experience" render={({ field }) => (
                  <FormItem><FormLabel>Expérience (ex: 5 ans)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="photoUrl" render={({ field }) => (
                  <FormItem><FormLabel>URL Photo</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full">{editingId ? "Mettre à jour" : "Créer"}</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coaches.map((coach) => (
          <div key={coach.id} className="bg-card rounded-lg border border-white/10 overflow-hidden">
            {coach.photoUrl && (
              <div className="h-48 overflow-hidden">
                <img src={coach.photoUrl} alt={coach.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-display font-bold text-xl uppercase">{coach.name}</h3>
                  <p className="text-primary text-sm font-bold">{coach.specialty}</p>
                  {coach.experience && <p className="text-muted-foreground text-sm">{coach.experience}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => handleOpenEdit(coach)} className="p-2 text-muted-foreground hover:text-white"><Edit className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(coach.id)} className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              {coach.description && <p className="text-muted-foreground text-sm mt-2 line-clamp-3">{coach.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
