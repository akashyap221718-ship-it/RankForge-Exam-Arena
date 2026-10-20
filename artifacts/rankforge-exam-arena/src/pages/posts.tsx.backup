import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { MessageSquare, Send, Trash2, LoaderCircle } from 'lucide-react';
import { AppShell, PageHeader } from '@/components/AppShell';

type Post = {
  id: number;
  userId: string;
  content: string;
  createdAt: string;
};

export default function PostsPage() {
  const { userId } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function loadPosts() {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/posts');

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? 'Please sign in again to view posts.'
            : 'Could not load posts.'
        );
      }

      setPosts(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPosts();
  }, []);

  async function createPost() {
    if (!content.trim() || sending) return;

    setSending(true);
    setError('');

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim() }),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? 'Please sign in again to publish.'
            : 'Could not publish your post.'
        );
      }

      const newPost: Post = await response.json();
      setPosts((current) => [newPost, ...current].slice(0, 50));
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSending(false);
    }
  }

  async function deletePost(id: number) {
    if (!window.confirm('Delete this post?')) return;

    setError('');

    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? 'Post not found, or you cannot delete it.'
            : 'Could not delete this post.'
        );
      }

      setPosts((current) => current.filter((post) => post.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    }
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Community"
        title="Share ideas. Learn together."
        description="Ask questions, share learning progress, and discuss engineering and coding with the RankForge community."
      />

      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold">Create a post</h2>
              <p className="text-sm text-muted-foreground">
                Share something useful with other learners.
              </p>
            </div>
          </div>

          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value.slice(0, 2000))}
            maxLength={2000}
            rows={4}
            placeholder="What's on your mind?"
            className="mt-5 w-full resize-y rounded-xl border border-input bg-background p-4 text-sm outline-none focus:border-primary"
          />

          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              {content.length}/2000
            </span>
            <button
              type="button"
              onClick={createPost}
              disabled={sending || !content.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {sending ? 'Publishing...' : 'Publish post'}
            </button>
          </div>
        </section>

        {error && (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
            {error}
            <button
              type="button"
              onClick={() => void loadPosts()}
              className="ml-2 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Community posts</h2>
            <button
              type="button"
              onClick={() => void loadPosts()}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-border p-10 text-sm text-muted-foreground">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading posts...
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground" />
              <h3 className="mt-3 font-bold">No posts yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Be the first to share something with the community.
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <article
                key={post.id}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground">
                      {post.userId === userId ? 'You' : 'RankForge member'}
                      {' · '}
                      {new Date(post.createdAt).toLocaleString()}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">
                      {post.content}
                    </p>
                  </div>

                  {post.userId === userId && (
                    <button
                      type="button"
                      onClick={() => void deletePost(post.id)}
                      aria-label="Delete your post"
                      title="Delete post"
                      className="shrink-0 rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </AppShell>
  );
}
