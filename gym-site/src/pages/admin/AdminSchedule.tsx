import { AdminLayout } from "@/components/layout/AdminLayout";
import { useListSchedules, useCreateSchedule, useUpdateSchedule, useDeleteSchedule, useListCoaches, useListPrograms } from "@workspace/api-client-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Edit, Trash2 } from "lucide-react";

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

const scheduleSchema = z.object({
  dayOfWeek: z.string().min(1),
  programId: z.coerce.number().nullable().optional(),
  coachId: z.coerce.number().nullable().optional(),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  maxParticipants: z.coerce.number().optional(),
});

export default function AdminSchedule() {
  const { data: schedules = [], refetch } = useListSchedules();
  const { data: coaches = [] } = useListCoaches();
  const { data: programs = [] } = useListPrograms();
  const createSchedule = useCreateSchedule();
  const updateSchedule = useUpdateSchedule();
  const deleteSchedule = useDeleteSchedule();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm<z.infer<typeof scheduleSchema>>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: { dayOfWeek: "Lundi", programId: null, coachId: null, startTime: "08:00", endTime: "09:00", maxParticipants: 20 },
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    form.reset({ dayOfWeek: "Lundi", programId: null, coachId: null, startTime: "08:00", endTime: "09:00", maxParticipants: 20 });
    setIsOpen(true);
  };

  const handleOpenEdit = (s: any) => {
    setEditingId(s.id);
    form.reset({ dayOfWeek: s.dayOfWeek, programId: s.programId, coachId: s.coachId, startTime: s.startTime, endTime: s.endTime, maxParticipants: s.maxParticipants });
    setIsOpen(true);
  };

  const onSubmit = async (values: z.infer<typeof scheduleSchema>) => {
    try {
      if (editingId) {
        await updateSchedule.mutateAsync({ id: editingId, data: values });
        toast({ title: "Créneau mis à jour" });
      } else {
        await createSchedule.mutateAsync({ data: values });
        toast({ title: "Créneau créé" });
      }
      setIsOpen(false);
      refetch();
    } catch {
      toast({ title: "Erreur", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce créneau ?")) return;
    try {
      await deleteSchedule.mutateAsync({ id });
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
          <h1 className="text-3xl font-display font-bold uppercase">Planning</h1>
          <p className="text-muted-foreground">Gérez les créneaux de cours.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenCreate} className="gap-2"><Plus className="h-4 w-4" /> Nouveau Créneau</Button>
          </DialogTrigger>
          <DialogContent className="bg-card text-foreground border-white/10 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display uppercase">{editingId ? "Modifier" : "Nouveau"} Créneau</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <FormField control={form.control} name="dayOfWeek" render={({ field }) => (
                  <FormItem><FormLabel>Jour</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>{DAYS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="startTime" render={({ field }) => (
                    <FormItem><FormLabel>Début</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="endTime" render={({ field }) => (
                    <FormItem><FormLabel>Fin</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="programId" render={({ field }) => (
                  <FormItem><FormLabel>Programme</FormLabel>
                    <Select onValueChange={v => field.onChange(v ? Number(v) : null)} value={field.value ? String(field.value) : undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger></FormControl>
                      <SelectContent>{programs.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )} />
                <FormField control={form.control} name="coachId" render={({ field }) => (
                  <FormItem><FormLabel>Coach</FormLabel>
                    <Select onValueChange={v => field.onChange(v ? Number(v) : null)} value={field.value ? String(field.value) : undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger></FormControl>
                      <SelectContent>{coaches.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </FormItem>
                )} />
                <FormField control={form.control} name="maxParticipants" render={({ field }) => (
                  <FormItem><FormLabel>Participants max</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full">{editingId ? "Mettre à jour" : "Créer"}</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col gap-8">
        {DAYS.map(day => {
          const daySlots = schedules.filter(s => s.dayOfWeek === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
          if (daySlots.length === 0) return null;
          return (
            <div key={day}>
              <h2 className="text-xl font-display font-bold uppercase border-b border-primary pb-2 mb-4 inline-block">{day}</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {daySlots.map(s => (
                  <div key={s.id} className="bg-card p-5 rounded-lg border border-white/10 flex justify-between items-start">
                    <div>
                      <p className="font-bold text-lg">{s.programName || 'Cours'}</p>
                      <p className="text-primary text-sm font-bold">{s.startTime} - {s.endTime}</p>
                      {s.coachName && <p className="text-muted-foreground text-sm">Coach : {s.coachName}</p>}
                      {s.maxParticipants && <p className="text-muted-foreground text-sm">{s.maxParticipants} places</p>}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => handleOpenEdit(s)} className="p-2 text-muted-foreground hover:text-white"><Edit className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(s.id)} className="p-2 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}
