import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListNews, useCreateNews, useUpdateNews, useDeleteNews } from "@workspace/api-client-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const newsSchema = z.object({
  title: z.string().min(1, "Titre requis"),
  content: z.string().min(1, "Contenu requis"),
  imageUrl: z.string().optional(),
  published: z.boolean().default(false),
});

export default function AdminNews() {
  const { data: newsData, refetch } = useListNews({});
  const news = newsData?.news || [];
  const createNews = useCreateNews();
  const updateNews = useUpdateNews();
  const deleteNews = useDeleteNews();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm<z.infer<typeof newsSchema>>({
    resolver: zodResolver(newsSchema),
    defaultValues: { title: "", content: "", imageUrl: "", published: false },
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    form.reset({ title: "", content: "", imageUrl: "", published: false });
    setIsOpen(true);
  };

  const handleOpenEdit = (article: any) => {
    setEditingId(article.id);
    form.reset({ title: article.title, content: article.content, imageUrl: article.imageUrl || "", published: article.published });
    setIsOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof newsSchema>) => {
    try {
      if (editingId) {
        await updateNews.mutateAsync({ id: editingId, data: values });
        toast({ title: "Article mis à jour" });
      } else {
        await createNews.mutateAsync({ data: values });
        toast({ title: "Article créé" });
      }
      setIsOpen(false);
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  const handleTogglePublished = async (id: number, published: boolean) => {
    try {
      await updateNews.mutateAsync({ id, data: { published: !published } });
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer cet article ?")) return;
    try {
      await deleteNews.mutateAsync({ id });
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
          <h1 className="text-3xl font-display font-bold uppercase">Actualités</h1>
          <p className="text-muted-foreground">Gérez les articles du blog.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenCreate} className="gap-2"><Plus className="h-4 w-4" /> Nouvel Article</Button>
          </DialogTrigger>
          <DialogContent className="bg-card text-foreground border-white/10 sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display uppercase">{editingId ? "Modifier" : "Nouvel"} Article</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Titre *</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                  <FormItem><FormLabel>URL Image</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="content" render={({ field }) => (
                  <FormItem><FormLabel>Contenu *</FormLabel><FormControl><Textarea rows={8} {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="published" render={({ field }) => (
                  <FormItem className="flex items-center gap-3">
                    <FormControl>
                      <input type="checkbox" checked={field.value} onChange={field.onChange} className="w-4 h-4 accent-primary" />
                    </FormControl>
                    <FormLabel className="!mt-0">Publier immédiatement</FormLabel>
                  </FormItem>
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
              <th className="px-6 py-4">Titre</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Statut</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {news.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">Aucun article</td></tr>
            ) : news.map((article) => (
              <tr key={article.id} className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4 font-medium">{article.title}</td>
                <td className="px-6 py-4 text-muted-foreground">{format(new Date(article.createdAt), 'dd/MM/yyyy', { locale: fr })}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-bold uppercase tracking-wider rounded ${article.published ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                    {article.published ? 'Publié' : 'Brouillon'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => handleTogglePublished(article.id, article.published)} className="p-2 text-muted-foreground hover:text-primary" title={article.published ? 'Dépublier' : 'Publier'}>
                      {article.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button onClick={() => handleOpenEdit(article)} className="p-2 text-muted-foreground hover:text-white"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(article.id)} className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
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
