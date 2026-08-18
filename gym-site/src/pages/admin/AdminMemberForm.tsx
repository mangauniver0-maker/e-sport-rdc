import { AdminLayout } from "@/components/layout/AdminLayout";
import { useCreateMember, useGetMember, useUpdateMember, useListSubscriptions } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams, Link } from "wouter";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

const memberSchema = z.object({
  fullName: z.string().min(2, "Nom requis"),
  email: z.string().email("Email invalide"),
  phone: z.string().min(1, "Téléphone requis"),
  gender: z.string().min(1, "Sexe requis"),
  birthDate: z.string().min(1, "Date de naissance requise"),
  address: z.string().min(1, "Adresse requise"),
  subscriptionId: z.number().nullable().optional(),
  startDate: z.string().min(1, "Date de début requise"),
  status: z.string().optional(),
  comment: z.string().optional()
});

export default function AdminMemberForm() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const memberId = isNew ? 0 : parseInt(id as string);

  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: subscriptions = [] } = useListSubscriptions();
  const { data: member, isLoading } = useGetMember(memberId, {
    query: { enabled: !isNew && !!memberId }
  });

  const createMember = useCreateMember();
  const updateMember = useUpdateMember();

  const form = useForm<z.infer<typeof memberSchema>>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      gender: "",
      birthDate: "",
      address: "",
      subscriptionId: null,
      startDate: new Date().toISOString().split('T')[0],
      status: "actif",
      comment: ""
    }
  });

  useEffect(() => {
    if (member && !isNew) {
      form.reset({
        fullName: member.fullName,
        email: member.email,
        phone: member.phone,
        gender: member.gender,
        birthDate: member.birthDate.split('T')[0],
        address: member.address,
        subscriptionId: member.subscriptionId,
        startDate: member.startDate.split('T')[0],
        status: member.status || "actif",
        comment: member.comment || ""
      });
    }
  }, [member, isNew, form]);

  const onSubmit = async (values: z.infer<typeof memberSchema>) => {
    try {
      if (isNew) {
        await createMember.mutateAsync({ data: values });
        toast({ title: "Membre créé" });
      } else {
        await updateMember.mutateAsync({ id: memberId, data: values });
        toast({ title: "Membre mis à jour" });
      }
      setLocation("/admin/members");
    } catch (error) {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  if (!isNew && isLoading) {
    return <AdminLayout>Chargement...</AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="mb-8">
        <Link href="/admin/members" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors text-sm font-bold uppercase tracking-wider mb-4">
          <ArrowLeft className="h-4 w-4" /> Retour aux membres
        </Link>
        <h1 className="text-3xl font-display font-bold uppercase">
          {isNew ? "Nouveau Membre" : "Modifier le Membre"}
        </h1>
      </div>

      <div className="bg-card p-6 md:p-8 rounded-lg border border-white/5 max-w-4xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <FormField control={form.control} name="fullName" render={({ field }) => (
                <FormItem><FormLabel>Nom complet *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email *</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel>Téléphone *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="gender" render={({ field }) => (
                <FormItem>
                  <FormLabel>Sexe *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Sexe" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="homme">Homme</SelectItem>
                      <SelectItem value="femme">Femme</SelectItem>
                      <SelectItem value="autre">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="birthDate" render={({ field }) => (
                <FormItem><FormLabel>Date de naissance *</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem><FormLabel>Adresse *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              
              <div className="col-span-2 my-4 border-t border-white/5"></div>

              <FormField control={form.control} name="subscriptionId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Abonnement</FormLabel>
                  <Select onValueChange={(v) => field.onChange(v ? Number(v) : null)} value={field.value ? String(field.value) : undefined}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Aucun abonnement" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="0">Aucun abonnement</SelectItem>
                      {subscriptions.map(sub => (
                        <SelectItem key={sub.id} value={String(sub.id)}>{sub.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="startDate" render={({ field }) => (
                <FormItem><FormLabel>Date de début d'abonnement *</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Statut</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="actif">Actif</SelectItem>
                      <SelectItem value="inactif">Inactif</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <Button type="submit" className="mt-8" disabled={createMember.isPending || updateMember.isPending}>
              {isNew ? "Créer le membre" : "Enregistrer les modifications"}
            </Button>
          </form>
        </Form>
      </div>
    </AdminLayout>
  );
}
