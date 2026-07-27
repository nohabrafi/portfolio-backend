import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import {envToLogger} from './utils.js'
import {queryOne, query, insertMany} from './db.js'
import {listCommits} from "./github_api.js";

const NODE_ENV: string = process.env.NODE_ENV ?? 'development';

const fastify = Fastify({
    logger: envToLogger[NODE_ENV] ?? true
});

fastify.setErrorHandler((error, request, reply) => {
    // todo: so later maybe add custom error handlers here

    // pg errors have a 'code' property with the Postgres error code
    // if (error.code === '23505') { // unique violation
    //     return reply.status(409).send({ error: 'Conflict' });
    // }
    // if (error.code === '23503') { // foreign key violation
    //     return reply.status(400).send({ error: 'Invalid reference' });
    // }

    // log unexpected errors
    fastify.log.error(error);
    reply.status(500).send({error: 'Internal server error'});
});

const CACHE_TTL = 1000 * 60 * 5; // 5 minutes
let cache: { data: Record<string, unknown[]>, fetchedAt: number } | null = null;

fastify.get('/commits', async (request: any, reply: any) => {

    // const commits = await listCommits(); // ------> todo: not needed anymore because we get the info in webhooks. ACTUALLY make a bootstrap script out of this so that it can be run explicitly once to populate the db

    if (cache && Date.now() - cache.fetchedAt < CACHE_TTL) {
        return cache.data;
    }

    const rows = await query('select * from commits order by commit_date, repo desc');

    const grouped = rows.reduce<Record<string, unknown[]>>((acc, row) => {

        const {repo, ...commit} = row;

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
            username: commit.username ?? null // todo: add this to the db entry
        });

        return acc;
    }, {});


    cache = {data: grouped, fetchedAt: Date.now()};

    fastify.log.info({
        [request.raw.rawHeaders[0]]: request.raw.rawHeaders[1],
        [request.raw.rawHeaders[6]]: request.raw.rawHeaders[7]
    });

    reply.send(grouped);
});


async function start() {
    //     test DB connection first
    await queryOne('SELECT 1');
    fastify.log.info('DB connection verified');

    await fastify.register(cors, {
        origin: ['https://rafiscodeforge.dev', 'http://localhost:3002', 'http://localhost:3000']
    });
    await fastify.listen({port: 3002});
}

start().catch((error) => {
    fastify.log.error(error)
    process.exit(1);
});