import 'dotenv/config';
// @ts-ignore
import { placeholderBuilder, sleep } from './utils.ts'
import { Octokit } from "octokit";
import { Pool } from "pg";


const octokit = new Octokit({
    auth: process.env.GITHUB_ACCESS_TOKEN
});

const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
    connectionString
});

pool.on('error', (error) => {
    console.error('Unexpected DB pool error', error);
    process.exit(1);
});

const REPO_OWNER = 'nohabrafi';
const REPOS = ['rafi_backend', 'portfolio'];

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
                username: author?.username ?? null
            }

        });

        const columns = ['sha', 'message', 'author_name', 'commit_date', 'url', 'avatar_url', 'repo', 'username'];

        const placeholders = placeholderBuilder({ rows: values, columns });

        const valuesFlat = values.flatMap((row: any) => columns.map(column => row[column]));

        const sql = `INSERT INTO commits (${columns.join(', ')}) VALUES ${placeholders} ON CONFLICT (sha) DO NOTHING`;

        await pool.query(sql, valuesFlat)
    }

    console.log('Database filled with commits.');
    process.exit(0);
}


bootstrapCommits().catch((e) => {
    console.error(e);
    process.exit(1);
});