import 'dotenv/config';
import { sleep } from './utils.js';
import { Octokit } from "octokit";
import { insertMany } from "./db.js";

const octokit = new Octokit({
    auth: process.env.GITHUB_ACCESS_TOKEN
});

const REPO_OWNER = 'nohabrafi';
const REPOS = ['portfolio-backend', 'portfolio-frontend'];

async function bootstrapCommits() {

    for (const repo of REPOS) {

        await sleep(1000); // to avoid rate limiting

        const response = await octokit.paginate(octokit.rest.repos.listCommits, {
            owner: REPO_OWNER,
            repo,
            per_page: 100,
            headers: {
                'X-GitHub-Api-Version': '2026-03-10',
                'accept': 'application/vnd.github+json'
            }
        });

        const values = response.map((c: any) => {

            const { sha, author, commit } = c;

            return {
                sha,
                message: commit.message ?? "",
                author_name: commit.author.name,
                commit_date: commit.author.date,
                url: c.html_url,
                avatar_url: author?.avatar_url ?? null,
                repo,
                username: author?.login ?? null
            }
        });

        const columns = ['sha', 'message', 'author_name', 'commit_date', 'url', 'avatar_url', 'repo', 'username'];

        await insertMany('commits', columns, values);
    }

    console.log('Database filled with commits.');
    process.exit(0);
}

bootstrapCommits().catch((e) => {
    console.error(e);
    process.exit(1);
});