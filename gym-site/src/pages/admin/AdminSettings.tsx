import { AdminLayout } from "@/components/layout/AdminLayout";
import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

const settingsSchema = z.object({
  gymName: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Email invalide").optional().or(z.literal("")),
  address: z.string().optional(),
  openingHours: z.string().optional(),
  facebookUrl: z.string().optional(),
  instagramUrl: z.string().optional(),
  heroTitle: z.string().optional(),
  heroSubtitle: z.string().optional(),
});

export default function AdminSettings() {
  const { data: settings, isLoading, refetch } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      gymName: "", phone: "", email: "", address: "",
      openingHours: "", facebookUrl: "", instagramUrl: "",
      heroTitle: "", heroSubtitle: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        gymName: settings.gymName || "",
        phone: settings.phone || "",
        email: settings.email || "",
        address: settings.address || "",
        openingHours: settings.openingHours || "",
        facebookUrl: settings.facebookUrl || "",
        instagramUrl: settings.instagramUrl || "",
        heroTitle: settings.heroTitle || "",
        heroSubtitle: settings.heroSubtitle || "",
      });
    }
  }, [settings, form]);

  const onSubmit = async (values: z.infer<typeof settingsSchema>) => {
    try {
      await updateSettings.mutateAsync({ data: values });
      toast({ title: "Paramètres enregistrés" });
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  if (isLoading) return <AdminLayout><div className="animate-pulse h-96 bg-card rounded-lg" /></AdminLayout>;

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold uppercase">Paramètres</h1>
        <p className="text-muted-foreground">Configuration générale du site FitZone.</p>
      </div>

      <div className="bg-card p-6 md:p-8 rounded-lg border border-white/5 max-w-3xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

            <div className="space-y-4">
              <h2 className="text-lg font-display font-bold uppercase border-b border-white/10 pb-2">Informations générales</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <FormField control={form.control} name="gymName" render={({ field }) => (
                  <FormItem><FormLabel>Nom de la salle</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>Téléphone</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email de contact</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem><FormLabel>Adresse</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="openingHours" render={({ field }) => (
                <FormItem><FormLabel>Horaires d'ouverture</FormLabel><FormControl><Textarea rows={3} placeholder="Lun-Ven: 6h-23h&#10;Sam-Dim: 8h-20h" {...field} /></FormControl></FormItem>
              )} />
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-display font-bold uppercase border-b border-white/10 pb-2">Page d'accueil</h2>
              <FormField control={form.control} name="heroTitle" render={({ field }) => (
                <FormItem><FormLabel>Titre Hero</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="heroSubtitle" render={({ field }) => (
                <FormItem><FormLabel>Sous-titre Hero</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl></FormItem>
              )} />
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-display font-bold uppercase border-b border-white/10 pb-2">Réseaux sociaux</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <FormField control={form.control} name="facebookUrl" render={({ field }) => (
                  <FormItem><FormLabel>Facebook</FormLabel><FormControl><Input placeholder="https://facebook.com/..." {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="instagramUrl" render={({ field }) => (
                  <FormItem><FormLabel>Instagram</FormLabel><FormControl><Input placeholder="https://instagram.com/..." {...field} /></FormControl></FormItem>
                )} />
              </div>
            </div>

            <Button type="submit" className="h-12 px-8 font-bold uppercase tracking-wider" disabled={updateSettings.isPending}>
              {updateSettings.isPending ? "Enregistrement..." : "Enregistrer les paramètres"}
            </Button>
          </form>
        </Form>
      </div>
    </AdminLayout>
  );
}
