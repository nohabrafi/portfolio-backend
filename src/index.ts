import Fastify from 'fastify';
import cors from '@fastify/cors';

const fastify = Fastify({
    logger: true
});

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO = 'yourusername/your-portfolio-repo';


// simple in-memory cache — avoids hammering GitHub on every page load
let cache: { data: unknown; fetchedAt: number } | null = null;
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes

fastify.get('/', async (request, reply) => {
    return {hello: 'world'}
});

fastify.get('/api/commits', async (request, reply) => {
    // if (cache && Date.now() - cache.fetchedAt < CACHE_TTL) {
    //     return reply.send(cache.data);
    // }
    //
    // const res = await fetch(`https://api.github.com/repos/${REPO}/commits?per_page=5`, {
    //     headers: {
    //         Authorization: `Bearer ${GITHUB_TOKEN}`,
    //         Accept: 'application/vnd.github+json',
    //     },
    // });
    //
    // if (!res.ok) {
    //     return reply.status(502).send({ error: 'GitHub API error' });
    // }
    //
    // const commits = await res.json();
    //
    // const simplified = commits.map((c: any) => ({
    //     sha: c.sha.slice(0, 7),
    //     message: c.commit.message.split('\n')[0], // first line only
    //     author: c.commit.author.name,
    //     date: c.commit.author.date,
    //     url: c.html_url,
    // }));
    //
    // cache = { data: simplified, fetchedAt: Date.now() };
    // reply.send(simplified);

    return {seems: 'to be working yay :D'}
});


const start = async ()=> {
    try {
        await fastify.register(cors, {
            origin: 'https://rafiscodeforge.dev', // only your frontend, not the whole internet
        });


        await fastify.listen({port: 3002});
    } catch (e) {
        fastify.log.error(e)
        process.exit(1);
    }
}

start();