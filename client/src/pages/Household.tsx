import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Plus, Trash2, ArrowLeft, Mail, Shield, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

export default function Household() {
  const { isAuthenticated } = useAuth();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  const membersQuery = trpc.household.list.useQuery(undefined, { enabled: isAuthenticated });
  const invitesQuery = trpc.household.invites.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const inviteMember = trpc.household.invite.useMutation({
    onSuccess: (data) => {
      utils.household.list.invalidate();
      setInviteOpen(false);
      toast.success(`Einladung erstellt! Code: ${data.inviteCode}`);
    },
    onError: () => toast.error("Fehler beim Einladen"),
  });

  const acceptInvite = trpc.household.acceptInvite.useMutation({
    onSuccess: () => {
      utils.household.invites.invalidate();
      setJoinOpen(false);
      toast.success("Einladung angenommen!");
    },
    onError: () => toast.error("Einladungscode ungültig"),
  });

  const removeMember = trpc.household.remove.useMutation({
    onSuccess: () => {
      utils.household.list.invalidate();
      toast.success("Mitglied entfernt");
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="container py-12 text-center">
        <Users className="w-16 h-16 mx-auto text-primary/40 mb-4" />
        <h1 className="font-serif text-3xl text-primary mb-2">Haushalt</h1>
        <p className="text-muted-foreground">Bitte melde dich an.</p>
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div>
          <h1 className="font-serif text-3xl text-primary">Mein Haushalt</h1>
          <p className="text-sm text-muted-foreground">Familienmitglieder einladen und Tierdaten teilen</p>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Mitglied einladen</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Familienmitglied einladen</DialogTitle>
            </DialogHeader>
            <InviteForm onSubmit={(data) => inviteMember.mutate(data)} isLoading={inviteMember.isPending} />
          </DialogContent>
        </Dialog>

        <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
          <DialogTrigger asChild>
            <Button variant="outline"><UserPlus className="w-4 h-4 mr-1" /> Einladung annehmen</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Einladungscode eingeben</DialogTitle>
            </DialogHeader>
            <JoinForm onSubmit={(code) => acceptInvite.mutate({ inviteCode: code })} isLoading={acceptInvite.isPending} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-lg flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" /> Meine Haushaltsmitglieder
          </CardTitle>
        </CardHeader>
        <CardContent>
          {membersQuery.data && membersQuery.data.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Noch keine Mitglieder eingeladen. Lade Familie oder Partner ein, um Tierdaten zu teilen.</p>
          ) : (
            <div className="space-y-3">
              {membersQuery.data?.map((member: any) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-accent/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{member.memberName || member.memberEmail || "Eingeladen"}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="w-3 h-3" /> {member.memberEmail || "–"}
                        <Shield className="w-3 h-3 ml-2" />
                        {member.permission === "read" ? "Lesen" : member.permission === "write" ? "Bearbeiten" : "Admin"}
                        <span className={`ml-2 px-1.5 py-0.5 rounded text-xs ${member.status === "accepted" ? "bg-green-100 text-green-700" : member.status === "pending" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`}>
                          {member.status === "accepted" ? "Aktiv" : member.status === "pending" ? "Ausstehend" : "Abgelehnt"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeMember.mutate({ id: member.id })}>
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InviteForm({ onSubmit, isLoading }: {
  onSubmit: (data: { memberEmail: string; memberName?: string; permission?: "read" | "write" | "admin" }) => void;
  isLoading: boolean;
}) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [permission, setPermission] = useState<"read" | "write" | "admin">("read");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ memberEmail: email, memberName: name || undefined, permission }); }} className="space-y-4">
      <div><Label>E-Mail *</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="partner@email.de" required /></div>
      <div><Label>Name</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Max" /></div>
      <div>
        <Label>Berechtigung</Label>
        <Select value={permission} onValueChange={(v) => setPermission(v as any)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="read">Nur Lesen</SelectItem>
            <SelectItem value="write">Lesen & Bearbeiten</SelectItem>
            <SelectItem value="admin">Vollzugriff</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading}>
        {isLoading ? "Wird eingeladen..." : "Einladung senden"}
      </Button>
    </form>
  );
}

function JoinForm({ onSubmit, isLoading }: { onSubmit: (code: string) => void; isLoading: boolean }) {
  const [code, setCode] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(code); }} className="space-y-4">
      <div><Label>Einladungscode</Label><Input value={code} onChange={e => setCode(e.target.value)} placeholder="Code eingeben..." required /></div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading}>
        {isLoading ? "Wird geprüft..." : "Beitreten"}
      </Button>
    </form>
  );
}
