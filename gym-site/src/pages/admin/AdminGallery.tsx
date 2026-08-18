import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListGallery, useCreateGalleryPhoto, useDeleteGalleryPhoto } from "@workspace/api-client-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";

const CATEGORIES = ["salle", "equipements", "coachs", "entrainements", "evenements"];

const photoSchema = z.object({
  url: z.string().url("URL invalide"),
  alt: z.string().optional(),
  category: z.string().optional(),
});

export default function AdminGallery() {
  const { data: photos = [], refetch } = useListGallery();
  const createPhoto = useCreateGalleryPhoto();
  const deletePhoto = useDeleteGalleryPhoto();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<z.infer<typeof photoSchema>>({
    resolver: zodResolver(photoSchema),
    defaultValues: { url: "", alt: "", category: "salle" },
  });

  const onSubmit = async (values: z.infer<typeof photoSchema>) => {
    try {
      await createPhoto.mutateAsync({ data: values });
      toast({ title: "Photo ajoutée" });
      setIsOpen(false);
      form.reset();
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer cette photo ?")) return;
    try {
      await deletePhoto.mutateAsync({ id });
      toast({ title: "Supprimée" });
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold uppercase">Galerie</h1>
          <p className="text-muted-foreground">Gérez les photos de la galerie.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { form.reset(); setIsOpen(true); }} className="gap-2"><Plus className="h-4 w-4" /> Ajouter Photo</Button>
          </DialogTrigger>
          <DialogContent className="bg-card text-foreground border-white/10">
            <DialogHeader>
              <DialogTitle className="font-display uppercase">Ajouter une Photo</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <FormField control={form.control} name="url" render={({ field }) => (
                  <FormItem><FormLabel>URL de la photo *</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="alt" render={({ field }) => (
                  <FormItem><FormLabel>Description (alt)</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem><FormLabel>Catégorie</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )} />
                {form.watch('url') && (
                  <div className="h-40 rounded overflow-hidden border border-white/10">
                    <img src={form.watch('url')} alt="preview" className="w-full h-full object-cover" onError={e => (e.currentTarget.style.display = 'none')} />
                  </div>
                )}
                <Button type="submit" className="w-full">Ajouter</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <ImageIcon className="h-16 w-16 mb-4 opacity-30" />
          <p>Aucune photo dans la galerie</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <div key={photo.id} className="group relative aspect-square rounded-lg overflow-hidden border border-white/10">
              <img src={photo.url} alt={photo.alt || ''} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                <span className="text-xs font-bold uppercase bg-primary/80 px-2 py-0.5 rounded">{photo.category}</span>
                <button onClick={() => handleDelete(photo.id)} className="p-2 bg-destructive/80 rounded-full text-white hover:bg-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
