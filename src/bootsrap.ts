import 'dotenv/config';
// @ts-ignore
import {sleep} from './utils.ts'
import {Octokit} from "octokit";
import {Pool} from "pg";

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

async function bootsrapCommits() {

    for (const repo of REPOS) {

        await sleep(1000); // to avoid getting rate limited

        const response = await octokit.request(`GET /repos/${REPO_OWNER}/${repo}/commits`, {
            owner: REPO_OWNER,
            repo: repo,
            headers: {
                'X-GitHub-Api-Version': '2026-03-10',
                'accept': 'application/vnd.github+json'
            }
        });

        const values = response.data.map((c: any) => {

            const {sha, author, commit} = c;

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

        const columns = Object.keys(values[0]);

        // this is a coordinate-to-index conversion — a pattern that shows up constantly in programming whenever you map a 2D grid onto a flat array
        // builds: ($1, $2, $3), ($4, $5, $6), ($7, $8, $9)
        const placeholders = values.map((_: any, rowIndex: any) => {
            const rowArray = columns.map((_, colIndex) => `$${rowIndex * columns.length + colIndex + 1}`);
            const comaSeparatedRow = rowArray.join(', ');
            return `(${comaSeparatedRow})`;

        }).join(', ');

        const valuesFlat = values.flatMap((row: any) => columns.map(column => row[column]));

        const sql = `INSERT INTO commits (${columns.join(', ')}) VALUES ${placeholders} ON CONFLICT (sha) DO NOTHING`;

        await pool.query(sql, valuesFlat)
    }

    console.log('Database filled with commits.');
    process.exit(0);
}


bootsrapCommits().catch((e) => {
    console.error(e);
    process.exit(1);
});