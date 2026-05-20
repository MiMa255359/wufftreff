import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Heart, MessageCircle, Clock, Trash2, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function ForumPost() {
  const [, params] = useRoute("/forum/:id");
  const postId = Number(params?.id);
  const { user, isAuthenticated } = useAuth();
  const [comment, setComment] = useState("");

  const postQuery = trpc.forum.postById.useQuery({ id: postId }, { enabled: !!postId });
  const myLikesQuery = trpc.forum.myLikes.useQuery(undefined, { enabled: isAuthenticated });
  const utils = trpc.useUtils();

  const toggleLike = trpc.forum.toggleLike.useMutation({
    onSuccess: () => {
      utils.forum.postById.invalidate({ id: postId });
      utils.forum.myLikes.invalidate();
    },
  });

  const addComment = trpc.forum.addComment.useMutation({
    onSuccess: () => {
      utils.forum.postById.invalidate({ id: postId });
      setComment("");
      toast.success("Kommentar hinzugefügt!");
    },
    onError: () => toast.error("Fehler beim Kommentieren"),
  });

  const deleteComment = trpc.forum.deleteComment.useMutation({
    onSuccess: () => {
      utils.forum.postById.invalidate({ id: postId });
      toast.success("Kommentar gelöscht");
    },
  });

  if (!postQuery.data) {
    return (
      <div className="container py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-32 bg-muted rounded" />
          <div className="h-32 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  const post = postQuery.data;
  const myLikes = new Set((myLikesQuery.data || []).map(l => l.postId));
  const isLiked = myLikes.has(post.id);

  return (
    <div className="container py-8 md:py-12 max-w-3xl">
      {/* Back */}
      <Link href="/forum" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" />
        Zurück zum Forum
      </Link>

      {/* Post */}
      <article className="mb-8">
        <h1 className="text-2xl md:text-3xl font-serif font-semibold mb-3">{post.title}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
          <span>{post.authorName}</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {new Date(post.createdAt).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}
          </span>
        </div>
        <div className="prose prose-sm max-w-none text-foreground/90 whitespace-pre-wrap leading-relaxed">
          {post.content}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 mt-6 pt-4 border-t border-border/50">
          <button
            onClick={() => {
              if (!isAuthenticated) { window.location.href = getLoginUrl(); return; }
              toggleLike.mutate({ postId: post.id });
            }}
            className={`flex items-center gap-2 text-sm transition-colors ${
              isLiked ? "text-pink-500" : "text-muted-foreground hover:text-pink-500"
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
            {post.likesCount || 0} Gefällt mir
          </button>
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <MessageCircle className="w-5 h-5" />
            {post.comments?.length || 0} Kommentare
          </span>
        </div>
      </article>

      {/* Comments */}
      <section>
        <h2 className="font-serif text-xl font-semibold mb-4">Kommentare</h2>

        {/* Add Comment */}
        {isAuthenticated ? (
          <form
            onSubmit={(e) => { e.preventDefault(); if (comment.trim()) addComment.mutate({ postId: post.id, content: comment }); }}
            className="mb-6"
          >
            <Textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Schreibe einen Kommentar..."
              rows={3}
              className="mb-2"
            />
            <Button type="submit" size="sm" className="bg-primary text-primary-foreground" disabled={!comment.trim() || addComment.isPending}>
              <Send className="w-4 h-4 mr-1" />
              {addComment.isPending ? "Senden..." : "Kommentar senden"}
            </Button>
          </form>
        ) : (
          <Card className="mb-6 border-border/50">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-muted-foreground mb-2">Melde dich an, um zu kommentieren.</p>
              <Button size="sm" onClick={() => { window.location.href = getLoginUrl(); }} className="bg-primary text-primary-foreground">
                Anmelden
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Comment List */}
        {post.comments && post.comments.length > 0 ? (
          <div className="space-y-3">
            {post.comments.map((c: any) => (
              <Card key={c.id} className="border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{c.authorName}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(c.createdAt).toLocaleDateString("de-DE")}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/80 whitespace-pre-wrap">{c.content}</p>
                    </div>
                    {user && user.id === c.userId && (
                      <Button variant="ghost" size="sm" onClick={() => deleteComment.mutate({ id: c.id })}>
                        <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">Noch keine Kommentare. Sei der Erste!</p>
        )}
      </section>
    </div>
  );
}
