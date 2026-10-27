import { useEffect, useState } from 'react';
import { Link, useRoute, useLocation } from 'wouter';
import {
  GraduationCap, BriefcaseBusiness, Code2, Target,
  ArrowLeft, UserRound, MessageCircle, UserPlus, UserCheck
} from 'lucide-react';
import { useAuth } from '@clerk/react';
import { AppShell, PageHeader } from '@/components/AppShell';

type Profile = {
  userId?: string;
  fullName?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
  college?: string | null;
  course?: string | null;
  branch?: string | null;
  year?: string | number | null;
  graduationYear?: string | number | null;
  skills?: string[] | null;
  programmingLanguages?: string[] | null;
  interests?: string[] | null;
  careerGoal?: string | null;
  preferredJobRole?: string | null;
  learningGoals?: string | null;
  skillLevel?: string | null;
  targetCompanies?: string[] | null;
  isFollowing?: boolean;
  isOwnProfile?: boolean;
  followersCount?: number;
  followingCount?: number;
};

function Section({ title, icon, children }: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 font-bold">
        <span className="text-primary">{icon}</span>{title}
      </h2>
      {children}
    </section>
  );
}

function Tags({ items }: { items?: string[] | null }) {
  if (!items?.length) {
    return <p className="text-sm text-muted-foreground">Not provided</p>;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span key={`${item}-${i}`} className="rounded-lg border border-border bg-muted px-3 py-1.5 text-sm">
          {item}
        </span>
      ))}
    </div>
  );
}

export default function PublicProfilePage() {
  const [, params] = useRoute('/profile/:username');
  const username = params?.username ?? '';
  const { getToken } = useAuth();
  const [, setLocation] = useLocation();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [followLoading, setFollowLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      setProfile(null);

      try {
        const token = await getToken();
        if (!token) throw new Error('Please sign in again.');

        const response = await fetch(
          `/api/people/profile/${encodeURIComponent(username)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(body.error || 'Could not load this profile.');
        }
        if (!cancelled) setProfile(body);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load this profile.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (username) void load();
    else {
      setLoading(false);
      setError('Username is missing.');
    }

    return () => { cancelled = true; };
  }, [username, getToken]);

  async function toggleFollow() {
    if (!profile || followLoading) return;

    setFollowLoading(true);
    setActionError('');

    try {
      const token = await getToken();
      if (!token) throw new Error('Please sign in again.');

      const following = Boolean(profile.isFollowing);
      const response = await fetch(
        `/api/people/profile/${encodeURIComponent(username)}/follow`,
        {
          method: following ? 'DELETE' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(body.error || 'Could not update follow status. Please check that the follow API is installed.');
      }

      setProfile(current => current ? {
        ...current,
        isFollowing: !following,
        followersCount: Math.max(
          0,
          (current.followersCount ?? 0) + (following ? -1 : 1)
        ),
      } : current);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Follow action failed.');
    } finally {
      setFollowLoading(false);
    }
  }

  function openMessage() {
    if (!profile?.userId) {
      setActionError('Message unavailable: profile API must return userId.');
      return;
    }

    const query = new URLSearchParams({
      userId: profile.userId,
      name: profile.fullName || 'Learner',
      username: profile.username || username,
    });
    setLocation(`/messages?${query.toString()}`);
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Learner profile"
        title={loading ? 'Loading profile…' : profile?.fullName || 'Learner profile'}
        description={
          profile?.username
            ? `@${profile.username.replace(/^@/, '')}`
            : 'View this learner’s shared information.'
        }
        action={
          <Link
            href="/people"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-bold hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" /> Back to people
          </Link>
        }
      />

      {loading && <div className="h-40 animate-pulse rounded-2xl bg-muted" />}

      {error && !loading && (
        <div role="alert" className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6">
          <p className="font-semibold text-destructive">{error}</p>
          <Link href="/people" className="mt-3 inline-block text-sm underline">
            Return to people search
          </Link>
        </div>
      )}

      {profile && !loading && (
        <div className="max-w-5xl space-y-5">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-2xl font-bold">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.fullName || profile.username || "Learner"} profile photo`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (profile.fullName || profile.username || "U").charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-bold">{profile.fullName || profile.username || "Learner"}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {profile.username ? `@${profile.username.replace(/^@/, "")}` : "Learner"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {[profile.college, profile.branch].filter(Boolean).join(" • ") || "Student"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {!profile.isOwnProfile && (
                <>
                  <button
                    type="button"
                    onClick={() => void toggleFollow()}
                    disabled={followLoading}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
                  >
                    {profile.isFollowing
                      ? <UserCheck className="h-4 w-4" />
                      : <UserPlus className="h-4 w-4" />}
                    {followLoading
                      ? 'Please wait…'
                      : profile.isFollowing ? 'Following' : 'Follow'}
                  </button>

                  <button
                    type="button"
                    onClick={openMessage}
                    className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-bold hover:bg-muted"
                  >
                    <MessageCircle className="h-4 w-4" /> Message
                  </button>
                </>
              )}

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span><strong className="text-foreground">{profile.followersCount ?? 0}</strong> Followers</span>
                <span><strong className="text-foreground">{profile.followingCount ?? 0}</strong> Following</span>
              </div>
            </div>

            {actionError && (
              <p role="alert" className="mt-3 text-sm text-destructive">{actionError}</p>
            )}
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <Section title="Education" icon={<GraduationCap className="h-5 w-5" />}>
              <dl className="space-y-3 text-sm">
                <div><dt className="text-muted-foreground">College</dt><dd className="mt-1 font-semibold">{profile.college || 'Not provided'}</dd></div>
                <div><dt className="text-muted-foreground">Course</dt><dd className="mt-1 font-semibold">{profile.course || 'Not provided'}</dd></div>
                <div><dt className="text-muted-foreground">Branch</dt><dd className="mt-1 font-semibold">{profile.branch || 'Not provided'}</dd></div>
                <div><dt className="text-muted-foreground">Current year</dt><dd className="mt-1 font-semibold">{profile.year ?? 'Not provided'}</dd></div>
                <div><dt className="text-muted-foreground">Graduation year</dt><dd className="mt-1 font-semibold">{profile.graduationYear ?? 'Not provided'}</dd></div>
              </dl>
            </Section>

            <Section title="About" icon={<UserRound className="h-5 w-5" />}>
              <dl className="space-y-3 text-sm">
                <div><dt className="text-muted-foreground">Skill level</dt><dd className="mt-1 font-semibold">{profile.skillLevel || 'Not provided'}</dd></div>
                <div><dt className="text-muted-foreground">Career goal</dt><dd className="mt-1 font-semibold">{profile.careerGoal || 'Not provided'}</dd></div>
                <div><dt className="text-muted-foreground">Preferred job role</dt><dd className="mt-1 font-semibold">{profile.preferredJobRole || 'Not provided'}</dd></div>
                <div><dt className="text-muted-foreground">Learning goals</dt><dd className="mt-1 whitespace-pre-wrap font-semibold">{profile.learningGoals || 'Not provided'}</dd></div>
              </dl>
            </Section>

            <Section title="Skills" icon={<Code2 className="h-5 w-5" />}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Technical skills</h3>
              <Tags items={profile.skills} />
              <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Programming languages</h3>
              <Tags items={profile.programmingLanguages} />
            </Section>

            <Section title="Interests & targets" icon={<Target className="h-5 w-5" />}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Interests</h3>
              <Tags items={profile.interests} />
              <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Target companies</h3>
              <Tags items={profile.targetCompanies} />
            </Section>

            <Section title="Career direction" icon={<BriefcaseBusiness className="h-5 w-5" />}>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {profile.preferredJobRole || profile.careerGoal
                  ? `Interested in ${[profile.preferredJobRole, profile.careerGoal].filter(Boolean).join(' — ')}.`
                  : 'No career direction has been shared yet.'}
              </p>
            </Section>
          </div>
        </div>
      )}
    </AppShell>
  );
}
