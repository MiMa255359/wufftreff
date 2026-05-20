import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Scale, Utensils, Plus, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function PetHealth() {
  const { isAuthenticated, loading } = useAuth();
  const [selectedPetId, setSelectedPetId] = useState<string>("");

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const pets = petsQuery.data || [];

  const petId = selectedPetId ? Number(selectedPetId) : (pets[0]?.id || 0);

  if (loading) return <div className="container py-12 text-center text-muted-foreground">Laden...</div>;
  if (!isAuthenticated) {
    return (
      <div className="container py-16 text-center">
        <Scale className="w-12 h-12 mx-auto text-primary/50 mb-4" />
        <h2 className="font-serif text-2xl mb-2">Gesundheit & Ernährung</h2>
        <p className="text-muted-foreground mb-6">Melde dich an, um Gewicht und Fütterung zu tracken.</p>
        <Button asChild className="bg-primary text-primary-foreground">
          <a href={getLoginUrl()}>Anmelden</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 md:py-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Gesundheit & Ernährung</h1>
          <p className="text-muted-foreground mt-1">Gewichtstracker und Fütterungsplan</p>
        </div>
        {pets.length > 1 && (
          <Select value={selectedPetId || String(pets[0]?.id || "")} onValueChange={setSelectedPetId}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Tier auswählen" /></SelectTrigger>
            <SelectContent>
              {pets.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      {pets.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <p>Lege zuerst ein Haustier an.</p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="weight" className="space-y-6">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="weight" className="gap-2"><Scale className="w-4 h-4" /> Gewicht</TabsTrigger>
            <TabsTrigger value="feeding" className="gap-2"><Utensils className="w-4 h-4" /> Fütterung</TabsTrigger>
          </TabsList>

          <TabsContent value="weight">
            <WeightTracker petId={petId} />
          </TabsContent>
          <TabsContent value="feeding">
            <FeedingPlanSection petId={petId} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function WeightTracker({ petId }: { petId: number }) {
  const [addOpen, setAddOpen] = useState(false);
  const [weight, setWeight] = useState("");
  const [unit, setUnit] = useState("kg");
  const [logDate, setLogDate] = useState(new Date().toISOString().split("T")[0]);

  const logsQuery = trpc.weightLogs.listByPet.useQuery({ petId }, { enabled: petId > 0 });
  const utils = trpc.useUtils();

  const createLog = trpc.weightLogs.create.useMutation({
    onSuccess: () => {
      utils.weightLogs.listByPet.invalidate({ petId });
      setAddOpen(false);
      setWeight("");
      toast.success("Gewicht eingetragen!");
    },
  });

  const deleteLog = trpc.weightLogs.delete.useMutation({
    onSuccess: () => {
      utils.weightLogs.listByPet.invalidate({ petId });
      toast.success("Eintrag gelöscht");
    },
  });

  const logs = logsQuery.data || [];

  const trend = useMemo(() => {
    if (logs.length < 2) return null;
    const latest = parseFloat(logs[0].weight);
    const previous = parseFloat(logs[1].weight);
    const diff = latest - previous;
    return { diff, direction: diff > 0 ? "up" : diff < 0 ? "down" : "same" };
  }, [logs]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {logs.length > 0 && (
            <Card className="border-border/50">
              <CardContent className="p-3 flex items-center gap-2">
                <span className="text-lg font-semibold">{logs[0].weight} {logs[0].unit}</span>
                {trend && trend.direction === "up" && <TrendingUp className="w-4 h-4 text-amber-500" />}
                {trend && trend.direction === "down" && <TrendingDown className="w-4 h-4 text-green-500" />}
                {trend && <span className="text-xs text-muted-foreground">({trend.diff > 0 ? "+" : ""}{trend.diff.toFixed(1)} {logs[0].unit})</span>}
              </CardContent>
            </Card>
          )}
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground" size="sm">
              <Plus className="w-4 h-4 mr-1" /> Gewicht eintragen
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader><DialogTitle className="font-serif">Gewicht eintragen</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createLog.mutate({ petId, weight, unit: unit as any, logDate }); }} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Gewicht *</Label><Input type="number" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} placeholder="z.B. 8.5" required /></div>
                <div><Label>Einheit</Label>
                  <Select value={unit} onValueChange={setUnit}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="g">g</SelectItem>
                      <SelectItem value="lbs">lbs</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Datum</Label><Input type="date" value={logDate} onChange={e => setLogDate(e.target.value)} /></div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={createLog.isPending || !weight}>
                {createLog.isPending ? "Speichern..." : "Speichern"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {logs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <Scale className="w-8 h-8 mx-auto mb-2 text-primary/30" />
            <p className="text-sm">Noch keine Gewichtseinträge. Trage das erste Gewicht ein!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {/* Simple visual chart */}
          {logs.length >= 2 && (
            <Card className="border-border/50 mb-4">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-2">Gewichtsverlauf (letzte {Math.min(logs.length, 10)} Einträge)</p>
                <div className="flex items-end gap-1 h-20">
                  {logs.slice(0, 10).reverse().map((log, i) => {
                    const values = logs.slice(0, 10).map(l => parseFloat(l.weight));
                    const max = Math.max(...values);
                    const min = Math.min(...values);
                    const range = max - min || 1;
                    const height = ((parseFloat(log.weight) - min) / range) * 60 + 20;
                    return (
                      <div key={log.id} className="flex-1 flex flex-col items-center gap-0.5">
                        <div className="w-full bg-primary/30 rounded-t" style={{ height: `${height}%` }} />
                        <span className="text-[9px] text-muted-foreground">{new Date(log.logDate).toLocaleDateString("de-DE", { day: "numeric", month: "numeric" })}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {logs.map(log => (
            <div key={log.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <span className="font-medium text-sm">{log.weight} {log.unit}</span>
                <span className="text-xs text-muted-foreground">{new Date(log.logDate).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => deleteLog.mutate({ id: log.id })}>
                <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FeedingPlanSection({ petId }: { petId: number }) {
  const [addOpen, setAddOpen] = useState(false);
  const [foodName, setFoodName] = useState("");
  const [foodType, setFoodType] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState("");
  const [time, setTime] = useState("");

  const plansQuery = trpc.feedingPlans.listByPet.useQuery({ petId }, { enabled: petId > 0 });
  const utils = trpc.useUtils();

  const createPlan = trpc.feedingPlans.create.useMutation({
    onSuccess: () => {
      utils.feedingPlans.listByPet.invalidate({ petId });
      setAddOpen(false);
      setFoodName(""); setFoodType(""); setAmount(""); setFrequency(""); setTime("");
      toast.success("Fütterungsplan hinzugefügt!");
    },
  });

  const deletePlan = trpc.feedingPlans.delete.useMutation({
    onSuccess: () => {
      utils.feedingPlans.listByPet.invalidate({ petId });
      toast.success("Eintrag gelöscht");
    },
  });

  const plans = plansQuery.data || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{plans.length} Fütterungseinträge</p>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground" size="sm">
              <Plus className="w-4 h-4 mr-1" /> Futter hinzufügen
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader><DialogTitle className="font-serif">Fütterungsplan ergänzen</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createPlan.mutate({ petId, foodName, foodType: foodType || undefined, amount: amount || undefined, frequency: frequency || undefined, time: time || undefined }); }} className="space-y-3">
              <div><Label>Futtername *</Label><Input value={foodName} onChange={e => setFoodName(e.target.value)} placeholder="z.B. Royal Canin Adult" required /></div>
              <div><Label>Futterart</Label><Input value={foodType} onChange={e => setFoodType(e.target.value)} placeholder="z.B. Trockenfutter, Nassfutter" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Menge</Label><Input value={amount} onChange={e => setAmount(e.target.value)} placeholder="z.B. 200g" /></div>
                <div><Label>Häufigkeit</Label><Input value={frequency} onChange={e => setFrequency(e.target.value)} placeholder="z.B. 2x täglich" /></div>
              </div>
              <div><Label>Uhrzeit</Label><Input type="time" value={time} onChange={e => setTime(e.target.value)} /></div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={createPlan.isPending || !foodName}>
                {createPlan.isPending ? "Speichern..." : "Speichern"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {plans.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center text-muted-foreground">
            <Utensils className="w-8 h-8 mx-auto mb-2 text-primary/30" />
            <p className="text-sm">Noch kein Fütterungsplan angelegt.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {plans.map(plan => (
            <Card key={plan.id} className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-sm">{plan.foodName}</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {plan.foodType && <span className="text-xs bg-muted px-1.5 py-0.5 rounded">{plan.foodType}</span>}
                      {plan.amount && <span className="text-xs text-muted-foreground">{plan.amount}</span>}
                      {plan.frequency && <span className="text-xs text-muted-foreground">· {plan.frequency}</span>}
                      {plan.time && <span className="text-xs text-primary">⏰ {plan.time}</span>}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => deletePlan.mutate({ id: plan.id })}>
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
