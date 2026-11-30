# portfolio-backend

API for my portfolio at [rafiscodeforge.dev](https://rafiscodeforge.dev).
It serves the live commit history of my projects.

## How it works

- `GET /commits` returns the commits of my repos from PostgreSQL, grouped by repository
  (short SHA, first line of the message, author, date, avatar, GitHub username).
  Responses are cached in memory for 5 minutes.
- The `commits` table is filled in two ways:
    - **Bootstrap script** (`src/bootstrap.ts`): a one-off import of the full history
      through the GitHub REST API (Octokit, paginated).
    - **[github-webhook-ingester](https://github.com/nohabrafi/github-webhook-ingester)**:
      a separate service that receives GitHub push webhooks and inserts new commits as they happen.

### Why a database instead of calling the GitHub API directly?

Fetching commits from the GitHub API on every page load would run into GitHub's
rate limits as soon as someone refreshes the page a few times. GitHub webhooks
exist for exactly this: GitHub pushes new commits to the
[ingester](https://github.com/nohabrafi/github-webhook-ingester) as they happen,
and this API only reads from PostgreSQL. No GitHub token on the request path,
and response time doesn't depend on GitHub.

## Tech stack

Node.js 22 · TypeScript · Fastify · PostgreSQL (`pg`) · Octokit · GitHub Actions · pm2

## Bootstrapping the commit history

```bash
npx tsx src/bootstrap.ts
```

Needs `DATABASE_URL` and `GITHUB_ACCESS_TOKEN`, a fine-grained personal access token
with read access to **Contents** on the imported repos. Existing commits are skipped
(`ON CONFLICT (sha) DO NOTHING`), so the script is safe to rerun.

## Deployment

Pushing a `v*` tag runs a GitHub Actions workflow that type-checks and builds the
project, rsyncs the build to my VPS, restarts it with pm2 and creates a GitHub release.

## License

[MIT](LICENSE)