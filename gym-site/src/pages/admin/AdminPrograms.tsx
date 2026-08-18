import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListPrograms, useCreateProgram, useUpdateProgram, useDeleteProgram } from "@workspace/api-client-react";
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

const programSchema = z.object({
  name: z.string().min(1, "Nom requis"),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  benefits: z.string().transform(str => str ? str.split(',').map(s => s.trim()).filter(Boolean) : []),
});

export default function AdminPrograms() {
  const { data: programs = [], refetch } = useListPrograms();
  const createProgram = useCreateProgram();
  const updateProgram = useUpdateProgram();
  const deleteProgram = useDeleteProgram();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm<z.infer<typeof programSchema>>({
    resolver: zodResolver(programSchema),
    defaultValues: { name: "", description: "", imageUrl: "", benefits: [] },
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    form.reset({ name: "", description: "", imageUrl: "", benefits: [] });
    setIsOpen(true);
  };

  const handleOpenEdit = (prog: any) => {
    setEditingId(prog.id);
    form.reset({
      name: prog.name,
      description: prog.description || "",
      imageUrl: prog.imageUrl || "",
      benefits: prog.benefits?.join(', ') || "",
    } as any);
    setIsOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof programSchema>) => {
    try {
      if (editingId) {
        await updateProgram.mutateAsync({ id: editingId, data: values });
        toast({ title: "Programme mis à jour" });
      } else {
        await createProgram.mutateAsync({ data: values });
        toast({ title: "Programme créé" });
      }
      setIsOpen(false);
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce programme ?")) return;
    try {
      await deleteProgram.mutateAsync({ id });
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
          <h1 className="text-3xl font-display font-bold uppercase">Programmes</h1>
          <p className="text-muted-foreground">Gérez les programmes d'entraînement.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenCreate} className="gap-2"><Plus className="h-4 w-4" /> Nouveau Programme</Button>
          </DialogTrigger>
          <DialogContent className="bg-card text-foreground border-white/10 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display uppercase">{editingId ? "Modifier" : "Nouveau"} Programme</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Nom</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                  <FormItem><FormLabel>URL Image</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="benefits" render={({ field }) => (
                  <FormItem><FormLabel>Bénéfices (séparés par virgule)</FormLabel><FormControl><Input {...field as any} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full">{editingId ? "Mettre à jour" : "Créer"}</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card rounded-lg border border-white/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wider text-muted-foreground text-left">
            <tr>
              <th className="px-6 py-4">Nom</th>
              <th className="px-6 py-4">Description</th>
              <th className="px-6 py-4">Bénéfices</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {programs.map((prog) => (
              <tr key={prog.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 font-bold">{prog.name}</td>
                <td className="px-6 py-4 text-muted-foreground max-w-xs truncate">{prog.description}</td>
                <td className="px-6 py-4 text-muted-foreground text-xs">{prog.benefits?.join(', ')}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => handleOpenEdit(prog)} className="p-2 text-muted-foreground hover:text-white"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(prog.id)} className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
