# RankForge — Engineering Community Upgrade (Replit Agent Task)

## Context
This is an existing pnpm monorepo application, not a greenfield project.
- React + Vite frontend: `artifacts/rankforge-exam-arena/src`
- Express API: `artifacts/api-server/src`
- PostgreSQL + Drizzle schema: `lib/db/src/schema`
- OpenAPI source of truth: `lib/api-spec/openapi.yaml`
- Generated React Query hooks/schemas: `lib/api-client-react/src/generated`
- Auth: Clerk. Keep all user-owned data scoped to the authenticated Clerk user ID.
- Existing pages already include dashboard, practice, contests, leaderboard, engineering, coding, coding problem, settings, feedback, interview, and likely jobs. Reuse/extend existing features; do not create duplicate versions.

## Goal
Evolve RankForge into an engineering-focused platform combining:
1. LinkedIn-like student/professional community
2. B.Tech engineering study and question practice
3. LeetCode-like coding practice
4. Projects, skills, and career preparation

Implement in small, tested increments. First inspect the actual repository files and current DB/API implementation. Do not assume a feature is missing just because it is not obvious in the UI. Avoid rewriting working features.

## Non-negotiable safety rules
- Before edits, inspect `git status --short`. Do not overwrite or discard the user's uncommitted work.
- Create a backup branch named `backup/before-connect-upgrade-<timestamp>` only if the current branch/worktree state permits it. If uncommitted changes exist, leave them untouched and explain.
- Do not print or commit `.env`, API keys, Clerk secrets, database URLs, tokens, or personal data.
- Never use fake users or bot profiles in the community or leaderboard.
- Do not expose private emails/phone numbers in public profile endpoints.
- Every post/comment/project mutation must require authentication, validate input with the project's existing Zod conventions, and enforce ownership on edits/deletes.
- Add pagination and reasonable text length limits. Add rate limiting or the project's equivalent if already available.
- Add report/block/moderation hooks before public community launch; if moderation isn't fully implemented, label the feature as MVP and do not claim reports are actively reviewed.
- Do not implement arbitrary code execution in the API process. Coding submissions must use an isolated sandbox/provider with CPU, memory, time, filesystem, and network restrictions. If no sandbox exists, keep execution disabled and clearly label it.
- Never hardcode production data or credentials.

## Phase 0 — Audit before coding
1. Inspect current navigation/sidebar, layout, page patterns, API router, schema exports, migrations/push workflow, generated API client, tests, and scripts.
2. Identify existing social/community/project functionality, if any.
3. Produce a concise file-by-file plan and report possible conflicts.
4. Run baseline checks/build before changing code, and record any pre-existing failures.
5. Do not continue with a destructive refactor if the baseline is already failing; isolate the cause.

## Phase 1 — Community MVP ("Connect")
Implement a new `/connect` page that matches the existing visual design and responsive behavior. Add a navigation item using the existing navigation component rather than replacing the shell.

### Feed UI
- A post composer for text-only posts, with clear character limit and submit/loading/error states.
- Feed cards with author name, branch, college (only if intended to be public), created date, content, optional project link, and like/comment counts.
- Feed filters: Latest and Following (Following may show a useful empty state until follows exist).
- Pagination or "Load more".
- Empty, loading, error, and signed-out states.
- Use accessible labels, keyboard navigation, and mobile-friendly layout.
- Do not show invented engagement counts or fake profiles.

### Backend/database
First inspect existing schemas and helpers. If equivalents already exist, extend them instead of adding duplicate tables. Otherwise add Drizzle schema for:
- `community_posts`: id, author_user_id (FK to existing learner profile if compatible), content, optional project_url, created_at, updated_at, status/moderation state.
- `community_post_likes`: post_id, user_id, created_at; unique(post_id, user_id).
- `community_comments`: id, post_id, author_user_id, content, created_at, updated_at.
- `learner_follows`: follower_user_id, followed_user_id, created_at; unique pair; prevent self-follow.
- `community_reports`: id, reporter_user_id, target_type, target_id, reason, status, created_at. Do not expose report details publicly.
Use the repository's existing naming, migration/schema export, database and validation patterns. Avoid raw SQL unless the project already uses it for this purpose.

### API contract
Add OpenAPI definitions first in `lib/api-spec/openapi.yaml`, then regenerate clients with the repository's documented codegen command.
Provide endpoints consistent with existing conventions:
- `GET /connect/feed?cursor=...&filter=latest|following`
- `POST /connect/posts`
- `DELETE /connect/posts/:id` (author only; admin moderation only if a real admin system exists)
- `POST /connect/posts/:id/like` and `DELETE /connect/posts/:id/like`
- `GET /connect/posts/:id/comments`
- `POST /connect/posts/:id/comments`
- `POST /connect/reports`
- `POST /connect/follow/:userId` and `DELETE /connect/follow/:userId`
Use consistent status codes, pagination, Zod validation, ownership checks, and safe error messages. Confirm the API's existing auth middleware behavior before implementing.

### Frontend/API integration
- Use generated hooks/client patterns already used in the project.
- Invalidate React Query caches after mutations.
- Do not create mock success responses. If the database/API is unavailable, show a useful error.
- Add a profile link only if there is a real profile detail route; otherwise use an appropriate existing profile/settings route.

## Phase 2 — Engineering portfolio / projects
After Phase 1 builds and works, add an engineering project portfolio:
- Create/list/edit/delete a user's projects (ownership enforced).
- Fields: title, short description, branch/tech stack tags, project URL, repository URL, demo URL, collaborators optional, visibility.
- Validate URL schemes and length. Do not allow unsafe javascript: URLs.
- Show projects on the Connect feed only when explicitly attached to a post.
- Add useful empty states and project cards.
- Reuse existing learner profile skills and project structures if present.

## Phase 3 — Connect study and coding to profile
- Add real stats derived from persisted data: practice attempted/solved, accuracy, coding problems solved, projects, skills.
- Do not inflate ratings or solved counts. Define the metric and calculate it from real submissions.
- Add bookmarks and study-plan features only after inspecting existing functionality and schemas.
- Branch/semester filters should use existing engineering material categories where possible.

## Phase 4 — Placement / trust features
- Extend existing jobs/interview pages rather than duplicating them.
- Clearly label verified vs unverified listings; never claim a listing is verified without an actual verification process.
- Add scam/report workflow and an admin-only moderation queue only if there is a real server-enforced admin role. Do not rely on a client-side hidden button for admin security.
- Add notification infrastructure only after choosing and documenting a real persistence/delivery strategy.

## Verification required before completion
1. Run the documented DB schema push against the development database only (never production without explicit approval).
2. Run API codegen after OpenAPI edits.
3. Run TypeScript/lint/tests available in the repo.
4. Run `pnpm run build`.
5. Test sign-up/sign-in, `/connect`, creating a post, feed refresh, liking/unliking, comments, deleting own post, and permission denial for another user's post.
6. Test no-auth access and malformed/oversized inputs.
7. Report exact files changed, commands run, any failing checks, required Replit Secrets, and features that are still placeholders.
8. Do not claim a test passed unless it was actually run and passed.

## Execution style
Work in small steps. Start with Phase 0 audit, then implement only Phase 1. Stop and summarize after Phase 1 verification; do not try to implement every phase in one enormous patch. Keep the existing dashboard/practice/coding/engineering pages working.
