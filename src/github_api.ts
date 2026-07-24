import {Octokit} from "octokit";
import {sleep} from './utils.js'


const octokit = new Octokit({
    auth: process.env.GITHUB_ACCESS_TOKEN
});

const REPO_OWNER = 'nohabrafi';
const REPOS = ['rafi_backend', 'portfolio'];
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes

type Cache = {
    fetchedAt: number
    data: {
        [key: string]: Object[]
    }
}


// const cacche = {
//     fetchedAt: 'asd',
//     data: {
//         portfolio: [
//             {
//                 commit: 1
//             },
//             {
//                 commit: 2
//             }
//         ],
//         rafi_backend: [
//             {
//                 commit: 1
//             },
//             {
//                 commit: 2
//             }
//         ]
//     }
// }
//

// simple in-memory cache — avoids hammering GitHub on every page load
let cache: Cache = {data: {}, fetchedAt: 0};

export async function listCommits() {

    if (cache && Date.now() - cache.fetchedAt < CACHE_TTL) {
        return cache.data;
    }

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

        const simplified = response.data.map((c: any) => ({
            sha: c.sha.slice(0, 7),
            message: c.commit.message.split('\n')[0], // first line only
            author: c.commit.author.name,
            date: c.commit.author.date,
            url: c.html_url,
            avatarUrl: c.author?.avatar_url ?? null,
            username: c.author?.login ?? null
        }));

        cache.data[repo] = simplified;

    }

    cache.fetchedAt = Date.now();

    return cache?.data ?? [];
}


