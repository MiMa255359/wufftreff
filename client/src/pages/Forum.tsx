import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "wouter";
import { Plus, MessageSquare, Heart, MessageCircle, Clock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function Forum() {
  const { isAuthenticated } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(undefined);
  const [newPostOpen, setNewPostOpen] = useState(false);

  const categoriesQuery = trpc.forum.categories.useQuery();
  const postsQuery = trpc.forum.posts.useQuery({ categoryId: selectedCategory });
  const myLikesQuery = trpc.forum.myLikes.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const createPost = trpc.forum.createPost.useMutation({
    onSuccess: () => {
      utils.forum.posts.invalidate();
      setNewPostOpen(false);
      toast.success("Beitrag veröffentlicht!");
    },
    onError: () => toast.error("Fehler beim Veröffentlichen"),
  });

  const toggleLike = trpc.forum.toggleLike.useMutation({
    onSuccess: () => {
      utils.forum.posts.invalidate();
      utils.forum.myLikes.invalidate();
    },
  });

  const categories = categoriesQuery.data || [];
  const posts = postsQuery.data || [];
  const myLikes = new Set((myLikesQuery.data || []).map(l => l.postId));

  const categoryIcons: Record<string, string> = {
    hunde: "🐕", katzen: "🐈", pferde: "🐴", kleintiere: "🐇",
    voegel: "🐦", reptilien: "🦎", allgemein: "🐾",
  };

  return (
    <div className="container py-8 md:py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Community Forum</h1>
          <p className="text-muted-foreground mt-1">Tausche dich mit anderen Tierliebhabern aus</p>
        </div>
        {isAuthenticated ? (
          <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" />
                Neuer Beitrag
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-serif">Neuen Beitrag erstellen</DialogTitle>
              </DialogHeader>
              <NewPostForm
                categories={categories}
                onSubmit={(data) => createPost.mutate(data)}
                isLoading={createPost.isPending}
              />
            </DialogContent>
          </Dialog>
        ) : (
          <Button onClick={() => { window.location.href = getLoginUrl(); }} className="bg-primary text-primary-foreground">
            Anmelden zum Posten
          </Button>
        )}
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedCategory(undefined)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            !selectedCategory
              ? "bg-primary text-primary-foreground"
              : "bg-muted/50 text-muted-foreground hover:bg-muted"
          }`}
        >
          Alle
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              selectedCategory === cat.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            {categoryIcons[cat.slug] || "🐾"} {cat.name}
          </button>
        ))}
      </div>

      {/* Posts */}
      {posts.length === 0 ? (
        <div className="text-center py-16">
          <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">Noch keine Beiträge in dieser Kategorie.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(post => {
            const category = categories.find(c => c.id === post.categoryId);
            const isLiked = myLikes.has(post.id);
            return (
              <Card key={post.id} className="card-hover border-border/50">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {category && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            {categoryIcons[category.slug] || "🐾"} {category.name}
                          </span>
                        )}
                      </div>
                      <Link href={`/forum/${post.id}`}>
                        <h3 className="font-serif font-semibold text-lg hover:text-primary transition-colors cursor-pointer">
                          {post.title}
                        </h3>
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.content}</p>
                      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                        <span>{post.authorName}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(post.createdAt).toLocaleDateString("de-DE")}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <button
                        onClick={() => {
                          if (!isAuthenticated) { window.location.href = getLoginUrl(); return; }
                          toggleLike.mutate({ postId: post.id });
                        }}
                        className={`flex items-center gap-1 text-sm transition-colors ${
                          isLiked ? "text-pink-500" : "text-muted-foreground hover:text-pink-500"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
                        {post.likesCount || 0}
                      </button>
                      <Link href={`/forum/${post.id}`} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                        <MessageCircle className="w-4 h-4" />
                        {post.commentsCount || 0}
                      </Link>
                    </div>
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

function NewPostForm({
  categories,
  onSubmit,
  isLoading,
}: {
  categories: any[];
  onSubmit: (data: { categoryId: number; title: string; content: string }) => void;
  isLoading: boolean;
}) {
  const [categoryId, setCategoryId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ categoryId: Number(categoryId), title, content }); }} className="space-y-4">
      <div>
        <Label>Kategorie *</Label>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger><SelectValue placeholder="Kategorie wählen" /></SelectTrigger>
          <SelectContent>
            {categories.map(cat => (
              <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Titel *</Label>
        <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Worum geht es?" required />
      </div>
      <div>
        <Label>Inhalt *</Label>
        <Textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Schreibe deinen Beitrag..." rows={5} required />
      </div>
      <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={isLoading || !categoryId || !title || !content}>
        {isLoading ? "Wird veröffentlicht..." : "Beitrag veröffentlichen"}
      </Button>
    </form>
  );
}
