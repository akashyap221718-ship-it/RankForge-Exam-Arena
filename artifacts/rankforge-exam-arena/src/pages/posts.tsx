import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import {
  MessageSquare,
  Send,
  Trash2,
  LoaderCircle,
  Heart,
  MessageCircle,
  Flag,
  X,
  Paperclip,
  FileText,
  Download,
} from 'lucide-react';
import { AppShell, PageHeader } from '@/components/AppShell';

type Post = {
  id: number;
  userId: string;
  authorName?: string | null;
  authorUsername?: string | null;
  content: string;
  createdAt: string;
  updatedAt?: string;
  likeCount?: number;
  likedByMe?: boolean;
  commentCount?: number;
};

type PostAttachment = {
  id: number;
  postId: number;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
};

type Comment = {
  id: number;
  postId: number;
  userId: string;
  content: string;
  createdAt: string;
};

const reportReasons = [
  { value: 'spam', label: 'Spam or advertising' },
  { value: 'harassment', label: 'Harassment or bullying' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'misinformation', label: 'Misinformation' },
  { value: 'copyright', label: 'Copyright concern' },
  { value: 'other', label: 'Other' },
];

export default function PostsPage() {
  const { userId } = useAuth();

  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<Record<number, PostAttachment[]>>({});
  const [selectedFiles, setSelectedFiles] = useState<Record<number, File | null>>({});
  const [uploadingPosts, setUploadingPosts] = useState<number[]>([]);
  const [loadingAttachments, setLoadingAttachments] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [expandedComments, setExpandedComments] = useState<number[]>([]);
  const [comments, setComments] = useState<Record<number, Comment[]>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});
  const [busyActions, setBusyActions] = useState<string[]>([]);
  const [reportingPost, setReportingPost] = useState<number | null>(null);
  const [reportReason, setReportReason] = useState('spam');
  const [reportDetails, setReportDetails] = useState('');

  function setBusy(key: string, busy: boolean) {
    setBusyActions((current) =>
      busy
        ? current.includes(key) ? current : [...current, key]
        : current.filter((item) => item !== key),
    );
  }

  async function requestJson(url: string, options?: RequestInit) {
    const response = await fetch(url, options);

    if (!response.ok) {
      let message = 'Request failed. Please try again.';
      try {
        const body = await response.json();
        if (typeof body.error === 'string') message = body.error;
      } catch {
        // Keep the default error message.
      }
      throw new Error(response.status === 401 ? 'Please sign in again.' : message);
    }

    if (response.status === 204) return null;
    return response.json();
  }

  async function loadPosts() {
    setLoading(true);
    setError('');

    try {
      const result = await requestJson('/api/posts');
      setPosts(result as Post[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load posts.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPosts();
  }, []);

  async function loadAttachments(postId: number) {
    setLoadingAttachments((current) =>
      current.includes(postId) ? current : [...current, postId],
    );
    try {
      const result = await requestJson(`/api/posts/${postId}/attachments`);
      setAttachments((current) => ({
        ...current,
        [postId]: result as PostAttachment[],
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load attachments.');
    } finally {
      setLoadingAttachments((current) => current.filter((id) => id !== postId));
    }
  }

  async function uploadAttachment(postId: number) {
    const file = selectedFiles[postId];
    if (!file || uploadingPosts.includes(postId)) return;

    const isImage = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
    const isPdf = file.type === 'application/pdf';
    if (!isImage && !isPdf) {
      setError('Only JPEG, PNG, WebP images and PDF files are allowed.');
      return;
    }
    if (file.size > (isImage ? 5 : 10) * 1024 * 1024) {
      setError(isImage ? 'Images cannot exceed 5 MB.' : 'PDF files cannot exceed 10 MB.');
      return;
    }

    setError('');
    setNotice('');
    setUploadingPosts((current) => [...current, postId]);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await requestJson(`/api/posts/${postId}/attachments`, {
        method: 'POST',
        body: formData,
      });
      setSelectedFiles((current) => ({ ...current, [postId]: null }));
      const input = document.getElementById(`attachment-file-${postId}`) as HTMLInputElement | null;
      if (input) input.value = '';
      await loadAttachments(postId);
      setNotice('Attachment uploaded successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload attachment.');
    } finally {
      setUploadingPosts((current) => current.filter((id) => id !== postId));
    }
  }

  async function downloadAttachment(attachment: PostAttachment) {
    setError('');
    try {
      const response = await fetch(`/api/attachments/${attachment.id}/download`);
      if (!response.ok) {
        let message = 'Could not download attachment.';
        try {
          const body = await response.json();
          if (typeof body.error === 'string') message = body.error;
        } catch {}
        throw new Error(response.status === 401 ? 'Please sign in again.' : message);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.originalName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download attachment.');
    }
  }

  async function deleteAttachment(attachment: PostAttachment) {
    if (!window.confirm(`Delete attachment "${attachment.originalName}"?`)) return;
    setError('');
    try {
      await requestJson(`/api/attachments/${attachment.id}`, { method: 'DELETE' });
      setAttachments((current) => ({
        ...current,
        [attachment.postId]: (current[attachment.postId] ?? []).filter(
          (item) => item.id !== attachment.id,
        ),
      }));
      setNotice('Attachment deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete attachment.');
    }
  }

  async function createPost() {
    if (!content.trim() || sending) return;

    setSending(true);
    setError('');
    setNotice('');

    try {
      await requestJson('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim() }),
      });

      setContent('');
      setNotice('Your post was published.');
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish your post.');
    } finally {
      setSending(false);
    }
  }

  async function deletePost(id: number) {
    if (!window.confirm('Delete this post?')) return;

    setError('');
    setNotice('');

    try {
      await requestJson(`/api/posts/${id}`, { method: 'DELETE' });
      setPosts((current) => current.filter((post) => post.id !== id));
      setNotice('Post deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete post.');
    }
  }

  async function toggleLike(post: Post) {
    const key = `like-${post.id}`;
    if (busyActions.includes(key)) return;

    setBusy(key, true);
    setError('');

    try {
      const liked = !post.likedByMe;
      await requestJson(`/api/posts/${post.id}/like`, {
        method: liked ? 'POST' : 'DELETE',
      });

      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                likedByMe: liked,
                likeCount: Math.max(0, (item.likeCount ?? 0) + (liked ? 1 : -1)),
              }
            : item,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update like.');
    } finally {
      setBusy(key, false);
    }
  }

  async function toggleComments(postId: number) {
    if (expandedComments.includes(postId)) {
      setExpandedComments((current) => current.filter((id) => id !== postId));
      return;
    }

    setExpandedComments((current) => [...current, postId]);

    if (comments[postId]) return;

    const key = `comments-${postId}`;
    setBusy(key, true);
    setError('');

    try {
      const result = await requestJson(`/api/posts/${postId}/comments`);
      setComments((current) => ({ ...current, [postId]: result as Comment[] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load comments.');
    } finally {
      setBusy(key, false);
    }
  }

  async function addComment(postId: number) {
    const draft = (commentDrafts[postId] ?? '').trim();
    const key = `add-comment-${postId}`;

    if (!draft || busyActions.includes(key)) return;

    setBusy(key, true);
    setError('');

    try {
      const comment = await requestJson(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: draft }),
      }) as Comment;

      setComments((current) => ({
        ...current,
        [postId]: [comment, ...(current[postId] ?? [])],
      }));
      setCommentDrafts((current) => ({ ...current, [postId]: '' }));
      setPosts((current) =>
        current.map((post) =>
          post.id === postId
            ? { ...post, commentCount: (post.commentCount ?? 0) + 1 }
            : post,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add comment.');
    } finally {
      setBusy(key, false);
    }
  }

  async function deleteComment(comment: Comment) {
    if (!window.confirm('Delete your comment?')) return;

    setError('');

    try {
      await requestJson(
        `/api/posts/${comment.postId}/comments/${comment.id}`,
        { method: 'DELETE' },
      );

      setComments((current) => ({
        ...current,
        [comment.postId]: (current[comment.postId] ?? []).filter(
          (item) => item.id !== comment.id,
        ),
      }));
      setPosts((current) =>
        current.map((post) =>
          post.id === comment.postId
            ? { ...post, commentCount: Math.max(0, (post.commentCount ?? 0) - 1) }
            : post,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete comment.');
    }
  }

  async function submitReport() {
    if (reportingPost === null) return;

    setError('');
    setNotice('');

    try {
      await requestJson(`/api/posts/${reportingPost}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: reportReason,
          details: reportDetails.trim() || undefined,
        }),
      });

      setReportingPost(null);
      setReportDetails('');
      setReportReason('spam');
      setNotice('Thank you. Your report has been submitted for review.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit report.');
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
            <span className="text-xs text-muted-foreground">{content.length}/2000</span>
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
            <button type="button" onClick={() => void loadPosts()} className="ml-2 font-bold underline">
              Retry
            </button>
          </div>
        )}

        {notice && (
          <div role="status" className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm">
            {notice}
            <button type="button" onClick={() => setNotice('')} className="ml-2 underline">
              Dismiss
            </button>
          </div>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Community posts</h2>
            <button type="button" onClick={() => void loadPosts()} className="text-sm font-semibold text-primary hover:underline">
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
              <article key={post.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {post.userId === userId
                        ? 'You'
                        : (post.authorName?.trim() || post.authorUsername?.trim() || 'RankForge learner')}
                    </p>
                    {post.authorUsername?.trim() && post.userId !== userId && (
                      <p className="text-xs text-muted-foreground">
                        @{post.authorUsername.trim()}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {new Date(post.createdAt).toLocaleString()}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">{post.content}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {post.userId !== userId && (
                      <a
                        href={`/messages?userId=${encodeURIComponent(post.userId)}&name=${encodeURIComponent(post.authorName || '')}&username=${encodeURIComponent(post.authorUsername || '')}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-2 text-xs font-semibold hover:bg-muted"
                        aria-label={`Message ${post.authorName || post.authorUsername || 'post author'}`}
                        title="Message post author"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Message</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setReportingPost(post.id);
                        setReportReason('spam');
                        setReportDetails('');
                      }}
                      aria-label="Report post"
                      title="Report post"
                      className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Flag className="h-4 w-4" />
                    </button>
                    {post.userId === userId && (
                      <button
                        type="button"
                        onClick={() => void deletePost(post.id)}
                        aria-label="Delete your post"
                        title="Delete post"
                        className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-border p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor={`attachment-file-${post.id}`}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-muted"
                    >
                      <Paperclip className="h-4 w-4" />
                      Choose image/PDF
                    </label>
                    <input
                      id={`attachment-file-${post.id}`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      className="sr-only"
                      onChange={(event) =>
                        setSelectedFiles((current) => ({
                          ...current,
                          [post.id]: event.target.files?.[0] ?? null,
                        }))
                      }
                    />
                    <button
                      type="button"
                      disabled={!selectedFiles[post.id] || uploadingPosts.includes(post.id)}
                      onClick={() => void uploadAttachment(post.id)}
                      className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                    >
                      {uploadingPosts.includes(post.id) ? 'Uploading...' : 'Upload'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void loadAttachments(post.id)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted"
                    >
                      {loadingAttachments.includes(post.id) ? 'Loading...' : 'Show files'}
                    </button>
                    {selectedFiles[post.id] && (
                      <span className="max-w-full break-all text-xs text-muted-foreground">
                        {selectedFiles[post.id]?.name}
                      </span>
                    )}
                  </div>

                  {(attachments[post.id] ?? []).length > 0 && (
                    <div className="mt-3 space-y-2">
                      {(attachments[post.id] ?? []).map((attachment) => (
                        <div
                          key={attachment.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/40 p-3"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            {attachment.mimeType.startsWith('image/') ? (
                              <Paperclip className="h-4 w-4 shrink-0 text-primary" />
                            ) : (
                              <FileText className="h-4 w-4 shrink-0 text-primary" />
                            )}
                            <span className="break-all text-sm">{attachment.originalName}</span>
                            <span className="shrink-0 text-xs text-muted-foreground">
                              {(attachment.sizeBytes / 1024 / 1024).toFixed(2)} MB
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void downloadAttachment(attachment)}
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold text-primary hover:bg-muted"
                            >
                              <Download className="h-4 w-4" />
                              Download
                            </button>
                            {post.userId === userId && (
                              <button
                                type="button"
                                onClick={() => void deleteAttachment(attachment)}
                                className="rounded-md px-2 py-1 text-sm font-semibold text-destructive hover:bg-destructive/10"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  <button
                    type="button"
                    disabled={busyActions.includes(`like-${post.id}`)}
                    onClick={() => void toggleLike(post)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-50 ${post.likedByMe ? 'text-rose-600' : 'text-muted-foreground'}`}
                  >
                    <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`} />
                    {post.likeCount ?? 0} {post.likeCount === 1 ? 'Like' : 'Likes'}
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleComments(post.id)}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {post.commentCount ?? 0} Comments
                  </button>
                </div>

                {expandedComments.includes(post.id) && (
                  <div className="mt-3 space-y-4 border-t border-border pt-4">
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        void addComment(post.id);
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        value={commentDrafts[post.id] ?? ''}
                        onChange={(event) =>
                          setCommentDrafts((current) => ({
                            ...current,
                            [post.id]: event.target.value.slice(0, 2000),
                          }))
                        }
                        maxLength={2000}
                        placeholder="Write a comment..."
                        aria-label="Write a comment"
                        className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                      />
                      <button
                        type="submit"
                        disabled={!(commentDrafts[post.id] ?? '').trim() || busyActions.includes(`add-comment-${post.id}`)}
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" />
                        Send
                      </button>
                    </form>

                    {busyActions.includes(`comments-${post.id}`) ? (
                      <p className="text-sm text-muted-foreground">Loading comments...</p>
                    ) : (comments[post.id] ?? []).length === 0 ? (
                      <p className="text-sm text-muted-foreground">No comments yet. Start the discussion.</p>
                    ) : (
                      (comments[post.id] ?? []).map((comment) => (
                        <div key={comment.id} className="rounded-xl bg-muted/40 p-3">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-muted-foreground">
                              {comment.userId === userId ? 'You' : 'RankForge member'}
                              {' · '}
                              {new Date(comment.createdAt).toLocaleString()}
                            </p>
                            {comment.userId === userId && (
                              <button
                                type="button"
                                onClick={() => void deleteComment(comment)}
                                aria-label="Delete your comment"
                                title="Delete comment"
                                className="rounded-md p-1 text-muted-foreground hover:text-destructive"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm">{comment.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </div>

      {reportingPost !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-title"
            className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="report-title" className="text-lg font-bold">Report post</h2>
              <button
                type="button"
                onClick={() => setReportingPost(null)}
                aria-label="Close report dialog"
                className="rounded-lg p-2 hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              Choose the reason that best describes the issue.
            </p>

            <label htmlFor="report-reason" className="mt-4 block text-sm font-semibold">
              Reason
            </label>
            <select
              id="report-reason"
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value)}
              className="mt-2 w-full rounded-xl border border-input bg-background p-3 text-sm"
            >
              {reportReasons.map((reason) => (
                <option key={reason.value} value={reason.value}>{reason.label}</option>
              ))}
            </select>

            <label htmlFor="report-details" className="mt-4 block text-sm font-semibold">
              Additional details (optional)
            </label>
            <textarea
              id="report-details"
              value={reportDetails}
              onChange={(event) => setReportDetails(event.target.value.slice(0, 1000))}
              maxLength={1000}
              rows={3}
              placeholder="Tell us more..."
              className="mt-2 w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-primary"
            />

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportingPost(null)}
                className="rounded-xl border border-border px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void submitReport()}
                className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
              >
                Submit report
              </button>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
