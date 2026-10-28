import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import { MessageCircle, Search, Send, RefreshCw, UserRound } from "lucide-react";
import { AppShell, PageHeader } from "@/components/AppShell";

type ChatUser = {
  userId: string;
  fullName: string | null;
  username: string | null;
  college?: string | null;
  branch?: string | null;
};

type Conversation = {
  id: number;
  otherUser?: ChatUser;
  lastMessage?: {
    content: string;
    senderId: string;
    createdAt: string;
  } | null;
};

type ChatMessage = {
  id: number;
  conversationId: number;
  senderId: string;
  content: string;
  createdAt: string;
};

export default function MessagesPage() {
  const { getToken } = useAuth();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [active, setActive] = useState<Conversation | null>(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = await getToken();
    if (!token) throw new Error("Please sign in again to use Personal Chat.");

    const response = await fetch(`/api${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `Request failed (${response.status})`);
    }
    return response.json() as Promise<T>;
  }

  async function loadConversations() {
    setLoading(true);
    setError("");
    try {
      const rows = await api<Conversation[]>("/messages/conversations");
      setConversations(rows);
      if (active) {
        const updated = rows.find((item) => item.id === active.id);
        if (updated) setActive(updated);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load conversations.");
    } finally {
      setLoading(false);
    }
  }

  async function searchUsers(value: string) {
    setSearch(value);
    setNotice("");
    if (value.trim().length < 2) {
      setUsers([]);
      return;
    }

    try {
      const results = await api<ChatUser[]>(
        `/messages/users?q=${encodeURIComponent(value.trim())}`,
      );
      setUsers(results);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "User search failed.");
    }
  }

  async function openConversation(user: ChatUser) {
    setError("");
    setNotice("");
    try {
      const conversation = await api<Conversation>("/messages/conversations", {
        method: "POST",
        body: JSON.stringify({ userId: user.userId }),
      });
      const selected: Conversation = { ...conversation, otherUser: user };
      setActive(selected);
      setUsers([]);
      setSearch("");
      const rows = await api<Conversation[]>("/messages/conversations");
      setConversations(rows);
      await loadMessages(selected.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open conversation.");
    }
  }

  async function loadMessages(conversationId: number) {
    try {
      const rows = await api<ChatMessage[]>(
        `/messages/conversations/${conversationId}`,
      );
      setMessages(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load messages.");
    }
  }

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!active || !draft.trim()) return;

    const content = draft.trim();
    setDraft("");
    setError("");

    try {
      const message = await api<ChatMessage>(
        `/messages/conversations/${active.id}/messages`,
        { method: "POST", body: JSON.stringify({ content }) },
      );
      setMessages((previous) => [...previous, message]);
      await loadConversations();
    } catch (e) {
      setDraft(content);
      setError(e instanceof Error ? e.message : "Message could not be sent.");
    }
  }

  // Load conversations once when the page mounts.
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      let signedInUserId = "";

      try {
        const token = await getToken();
        if (token) {
          const payload = JSON.parse(atob(token.split(".")[1]));
          signedInUserId = String(payload.sub || "");
          if (!cancelled) setCurrentUserId(signedInUserId);
        }
      } catch {
        // The API remains responsible for authenticating requests.
      }

      if (cancelled) return;
      await loadConversations();

      // If opened from a community post, start a chat with its author.
      const params = new URLSearchParams(window.location.search);
      const targetUserId = params.get("userId");
      if (targetUserId && targetUserId !== signedInUserId && !cancelled) {
        const targetUser: ChatUser = {
          userId: targetUserId,
          fullName: params.get("name"),
          username: params.get("username"),
        };
        await openConversation(targetUser);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Connect"
        title="Personal Chat"
        description="Find registered RankForge learners and start a private one-to-one conversation."
        action={
          <button
            onClick={() => void loadConversations()}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        }
      />

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {notice && <p className="mb-4 text-sm text-muted-foreground">{notice}</p>}

      <div className="grid min-h-[560px] overflow-hidden rounded-2xl border bg-card md:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="border-b md:border-b-0 md:border-r">
          <div className="border-b p-4">
            <h2 className="mb-3 font-bold">Find learners</h2>
            <div className="flex items-center gap-2 rounded-xl border px-3">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => void searchUsers(event.target.value)}
                placeholder="Search name or username"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none"
                aria-label="Search registered users"
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Enter at least 2 characters.</p>
          </div>

          {users.length > 0 && (
            <div className="border-b p-2">
              <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Search results</p>
              {users.map((user) => (
                <button
                  key={user.userId}
                  onClick={() => void openConversation(user)}
                  className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-muted"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary"><UserRound className="h-4 w-4" /></span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{user.fullName || user.username || "RankForge learner"}</span>
                    <span className="block truncate text-xs text-muted-foreground">{user.username ? `@${user.username}` : user.branch || "Learner"}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="p-3">
            <h2 className="px-2 py-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Conversations</h2>
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => {
                  setActive(conversation);
                  void loadMessages(conversation.id);
                }}
                className={`mb-1 flex w-full items-start gap-3 rounded-xl p-3 text-left ${active?.id === conversation.id ? "bg-primary/10" : "hover:bg-muted"}`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted"><MessageCircle className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{conversation.otherUser?.fullName || conversation.otherUser?.username || "Learner"}</span>
                  <span className="block truncate text-xs text-muted-foreground">{conversation.lastMessage?.content || "Start your conversation"}</span>
                </span>
              </button>
            ))}
            {!conversations.length && !loading && (
              <p className="px-2 py-3 text-sm text-muted-foreground">No conversations yet. Search for a learner to begin.</p>
            )}
          </div>
        </aside>

        <section className="flex min-h-[420px] min-w-0 flex-col">
          {active ? (
            <>
              <div className="border-b p-4">
                <h2 className="font-bold">{active.otherUser?.fullName || active.otherUser?.username || "Conversation"}</h2>
                <p className="text-xs text-muted-foreground">Private one-to-one chat</p>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((message) => {
                  const mine = message.senderId === currentUserId;
                  return (
                    <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm ${mine ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                        {message.content}
                        <div className={`mt-1 text-[10px] ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                          {new Date(message.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {!messages.length && <p className="py-10 text-center text-sm text-muted-foreground">No messages yet. Say hello!</p>}
              </div>
              <form onSubmit={sendMessage} className="flex gap-2 border-t p-3">
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={4000}
                  placeholder="Write a message..."
                  className="min-w-0 flex-1 rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  aria-label="Message text"
                />
                <button type="submit" disabled={!draft.trim()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50">
                  <Send className="h-4 w-4" /><span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary"><MessageCircle className="h-8 w-8" /></div>
              <h2 className="text-lg font-bold">Your conversations, in one place</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">Search for a registered learner or select an existing conversation to start messaging.</p>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
