import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Target, Plus, Trash2, ArrowLeft, Trophy, Flame } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function ActivityGoals() {
  const { isAuthenticated } = useAuth();
  const [selectedPetId, setSelectedPetId] = useState<string>("");
  const [addOpen, setAddOpen] = useState(false);

  const petsQuery = trpc.pets.list.useQuery(undefined, { enabled: isAuthenticated });
  const goalsQuery = trpc.activityGoals.listByPet.useQuery(
    { petId: Number(selectedPetId) },
    { enabled: isAuthenticated && !!selectedPetId }
  );
  const activitiesQuery = trpc.activities.listByPet.useQuery(
    { petId: Number(selectedPetId) },
    { enabled: isAuthenticated && !!selectedPetId }
  );
  const utils = trpc.useUtils();

  const createGoal = trpc.activityGoals.create.useMutation({
    onSuccess: () => {
      utils.activityGoals.listByPet.invalidate({ petId: Number(selectedPetId) });
      setAddOpen(false);
      toast.success("Ziel erstellt!");
    },
    onError: () => toast.error("Fehler beim Erstellen"),
  });

  const deleteGoal = trpc.activityGoals.delete.useMutation({
    onSuccess: () => {
      utils.activityGoals.listByPet.invalidate({ petId: Number(selectedPetId) });
      toast.success("Ziel gelöscht");
    },
  });

  // Calculate progress for each goal based on this week's activities
  const weeklyProgress = useMemo(() => {
    if (!activitiesQuery.data || !goalsQuery.data) return {};
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + 1); // Monday
    weekStart.setHours(0, 0, 0, 0);

    const thisWeekActivities = activitiesQuery.data.filter((a: any) => {
      const actDate = new Date(a.activityDate);
      return actDate >= weekStart;
    });

    const progress: Record<number, { count: number; duration: number }> = {};
    goalsQuery.data.forEach((goal: any) => {
      const matching = thisWeekActivities.filter((a: any) =>
        goal.goalType === "gesamt" || a.activityType === goal.goalType
      );
      progress[goal.id] = {
        count: matching.length,
        duration: matching.reduce((sum: number, a: any) => sum + (a.duration || 0), 0),
      };
    });
    return progress;
  }, [activitiesQuery.data, goalsQuery.data]);

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <Target className="w-16 h-16 mx-auto text-primary/40 mb-4" />
        <h1 className="font-serif text-3xl text-primary mb-2">Aktivitäten-Ziele</h1>
        <p className="text-muted-foreground">Bitte melde dich an.</p>
      </div>
    );
  }

  const goalTypeLabels: Record<string, string> = {
    spaziergang: "Spaziergänge",
    training: "Training",
    spielen: "Spielen",
    schwimmen: "Schwimmen",
    gesamt: "Gesamt",
  };

  return (
    <div className="container py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="font-serif text-3xl text-primary">Aktivitäten-Ziele</h1>
          <p className="text-sm text-muted-foreground">Setze Ziele und bleib motiviert</p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <Select value={selectedPetId} onValueChange={setSelectedPetId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Tier auswählen" />
          </SelectTrigger>
          <SelectContent>
            {petsQuery.data?.map((pet: any) => (
              <SelectItem key={pet.id} value={String(pet.id)}>{pet.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedPetId && (
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Neues Ziel</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-serif">Aktivitätsziel erstellen</DialogTitle>
              </DialogHeader>
              <GoalForm
                petId={Number(selectedPetId)}
                onSubmit={(data) => createGoal.mutate(data)}
                isLoading={createGoal.isPending}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {!selectedPetId && (
        <div className="text-center py-16">
          <Target className="w-16 h-16 mx-auto text-primary/30 mb-4" />
          <p className="text-muted-foreground">Wähle ein Tier aus, um dessen Ziele zu sehen.</p>
        </div>
      )}

      {selectedPetId && goalsQuery.data && goalsQuery.data.length === 0 && (
        <div className="text-center py-16">
          <Trophy className="w-16 h-16 mx-auto text-primary/30 mb-4" />
          <p className="text-muted-foreground">Noch keine Ziele gesetzt. Erstelle dein erstes Wochenziel!</p>
        </div>
      )}

      {goalsQuery.data && goalsQuery.data.length > 0 && (
        <div className="space-y-4">
          {goalsQuery.data.map((goal: any) => {
            const progress = weeklyProgress[goal.id] || { count: 0, duration: 0 };
            const percentage = Math.min(100, Math.round((progress.count / goal.targetCount) * 100));
            const isComplete = percentage >= 100;

            return (
              <Card key={goal.id} className={isComplete ? "border-green-200 bg-green-50/30" : ""}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      {isComplete ? <Trophy className="w-5 h-5 text-green-500" /> : <Flame className="w-5 h-5 text-primary" />}
                      <div>
                        <p className="font-medium text-sm">{goalTypeLabels[goal.goalType] || goal.goalType}</p>
                        <p className="text-xs text-muted-foreground">
                          Ziel: {goal.targetCount}x pro {goal.period === "monat" ? "Monat" : "Woche"}
                          {goal.targetDuration ? ` · je ${goal.targetDuration} Min.` : ""}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteGoal.mutate({ id: goal.id })}>
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </Button>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{progress.count} / {goal.targetCount} Aktivitäten</span>
                      <span className={isComplete ? "text-green-600 font-medium" : ""}>{percentage}%</span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function GoalForm({ petId, onSubmit, isLoading }: {
  petId: number;
  onSubmit: (data: any) => void;
  isLoading: boolean;
}) {
  const [goalType, setGoalType] = useState<string>("spaziergang");
  const [targetCount, setTargetCount] = useState("3");
  const [targetDuration, setTargetDuration] = useState("");
  const [period, setPeriod] = useState<"woche" | "monat">("woche");

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      onSubmit({
        petId,
        goalType,
        targetCount: Number(targetCount),
        targetDuration: targetDuration ? Number(targetDuration) : undefined,
        period,
      });
    }} className="space-y-4">
      <div>
        <Label>Aktivitätstyp</Label>
        <Select value={goalType} onValueChange={setGoalType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="spaziergang">Spaziergänge</SelectItem>
            <SelectItem value="training">Training</SelectItem>
            <SelectItem value="spielen">Spielen</SelectItem>
            <SelectItem value="schwimmen">Schwimmen</SelectItem>
            <SelectItem value="gesamt">Alle Aktivitäten</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div><Label>Anzahl pro Zeitraum *</Label><Input type="number" min="1" value={targetCount} onChange={e => setTargetCount(e.target.value)} required /></div>
      <div><Label>Mindestdauer (Minuten)</Label><Input type="number" min="1" value={targetDuration} onChange={e => setTargetDuration(e.target.value)} placeholder="optional" /></div>
      <div>
        <Label>Zeitraum</Label>
        <Select value={period} onValueChange={(v) => setPeriod(v as any)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="woche">Pro Woche</SelectItem>
            <SelectItem value="monat">Pro Monat</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading}>
        {isLoading ? "Wird erstellt..." : "Ziel erstellen"}
      </Button>
    </form>
  );
}
