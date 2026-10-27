import { useCallback, useState } from 'react';
import { Link } from 'wouter';
import { Search, Users, GraduationCap } from 'lucide-react';
import { useAuth } from '@clerk/react';
import { AppShell, PageHeader } from '@/components/AppShell';

type Person = {
  userId: string;
  fullName?: string | null;
  username?: string | null;
  college?: string | null;
  branch?: string | null;
};

export default function PeoplePage() {
  const { getToken } = useAuth();
  const [term, setTerm] = useState('');
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const search = useCallback(async () => {
    if (!term.trim()) {
      setPeople([]);
      setSearched(false);
      setError('');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = await getToken();
      if (!token) throw new Error('Please sign in again.');

      const response = await fetch(
        `/api/messages/users?q=${encodeURIComponent(term.trim())}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || 'Search failed.');

      setPeople(Array.isArray(body) ? body : body.users ?? []);
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not search users.');
      setPeople([]);
    } finally {
      setLoading(false);
    }
  }, [term, getToken]);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Community directory"
        title="Find people."
        description="Search RankForge learners by name or username and open their profiles."
      />

      <section className="max-w-3xl rounded-2xl border border-border bg-card p-5 sm:p-7">
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => { event.preventDefault(); void search(); }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
            <input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              maxLength={60}
              placeholder="Enter a name or username"
              aria-label="Search people"
              className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !term.trim()}
            className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>

        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}

        <div className="mt-6 space-y-3">
          {people.map((person, index) => (
            <article
              key={person.username || person.userId || index}
              className="flex items-center gap-3 rounded-xl border border-border p-4"
            >
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                <Users className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{person.fullName || person.username || 'RankForge learner'}</p>
                {person.username && <p className="truncate text-sm text-muted-foreground">@{person.username.replace(/^@/, '')}</p>}
                {(person.college || person.branch) && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <GraduationCap className="h-3.5 w-3.5" />
                    {[person.branch, person.college].filter(Boolean).join(' · ')}
                  </p>
                )}
              </div>
              {person.username ? (
                <Link
                  href={`/profile/${encodeURIComponent(person.username.replace(/^@/, ''))}`}
                  className="shrink-0 rounded-lg border border-border px-3 py-2 text-xs font-bold hover:bg-muted"
                >
                  View profile
                </Link>
              ) : (
                <span className="text-xs text-muted-foreground">No username</span>
              )}
            </article>
          ))}

          {searched && people.length === 0 && !error && (
            <p className="py-8 text-center text-sm text-muted-foreground">No matching users found.</p>
          )}

          {!searched && !loading && (
            <p className="py-8 text-center text-sm text-muted-foreground">Search for a learner to get started.</p>
          )}
        </div>
      </section>
    </AppShell>
  );
}
