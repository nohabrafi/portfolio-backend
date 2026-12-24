import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { envToLogger } from './utils.js'
import { queryOne, query } from './db.js'

const NODE_ENV: string = process.env.NODE_ENV ?? 'development';

const fastify = Fastify({
    logger: envToLogger[NODE_ENV] ?? true
});

// don't leak internal error messages to clients
fastify.setErrorHandler((error, request, reply) => {
    if (error instanceof Error && 'statusCode' in error && typeof error.statusCode === 'number' && error.statusCode < 500) {
        return reply.status(error.statusCode).send({ error: error.message });
    }
    fastify.log.error(error);
    return reply.status(500).send({ error: 'Internal server error' });
});

const CACHE_TTL = 1000 * 60 * 5; // 5 minutes
let cache: { data: Record<string, unknown[]>, fetchedAt: number } | null = null;

fastify.get('/commits', async (request, reply) => {

    if (cache && Date.now() - cache.fetchedAt < CACHE_TTL) {
        return reply.send(cache.data);
    }

    const rows = await query('select * from commits order by commit_date desc');

    const grouped = rows.reduce<Record<string, unknown[]>>((acc, row) => {

        const { repo, ...commit } = row;

        if (!acc[repo]) {
            acc[repo] = [];
        }

        acc[repo].push({
            sha: commit.sha.slice(0, 7),
            message: commit.message.split('\n')[0], // first line only
            author: commit.author_name,
            date: commit.commit_date,
            url: commit.url,
            avatarUrl: commit.avatar_url ?? null,
            username: commit.username ?? null
        });

        return acc;
    }, {});

    cache = { data: grouped, fetchedAt: Date.now() };

    return reply.send(grouped);
});

fastify.get('/health/live', async (_req, reply) => {
    reply.header('Cache-Control', 'no-store');
    return { status: 'ok' };
})


async function start() {
    // test DB connection first
    await queryOne('SELECT 1');
    fastify.log.info('DB connection verified');

    await fastify.register(cors, {
        origin: ['https://rafiscodeforge.dev', 'http://localhost:3002', 'http://localhost:3000']
    });
    await fastify.listen({ port: 3002 });
}

start().catch((error) => {
    fastify.log.error(error)
    process.exit(1);
});