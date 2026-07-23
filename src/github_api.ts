import {Octokit} from "octokit";

const GITHUB_TOKEN = process.env.GITHUB_ACCESS_TOKEN;

const REPOS = {
    owner: 'nohabrafi',
    rafi_backend: 'rafi_backend',
    portfolio: 'portfolio'
}

const octokit = new Octokit({
    auth: GITHUB_TOKEN
});

// simple in-memory cache — avoids hammering GitHub on every page load
let cache: { data: unknown; fetchedAt: number } | null = null;
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes

export async function listCommits() {

    if (cache && Date.now() - cache.fetchedAt < CACHE_TTL) {
        return cache.data;
    }

    const response = await octokit.request(`GET /repos/${REPOS.owner}/${REPOS.portfolio}/commits`, {
        owner: REPOS.owner,
        repo: REPOS.portfolio,
        headers: {
            'X-GitHub-Api-Version': '2026-03-10',
            'accept': 'application/vnd.github+json'
        }
    });

    const commits = await response.data;

    const simplified = commits.map((c: any) => ({
        sha: c.sha.slice(0, 7),
        message: c.commit.message.split('\n')[0], // first line only
        author: c.commit.author.name,
        date: c.commit.author.date,
        url: c.html_url,
    }));

    cache = {data: simplified, fetchedAt: Date.now()};

    return simplified;
}


