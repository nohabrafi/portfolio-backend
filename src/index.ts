import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import {envToLogger} from './utils.js'
import {queryOne, query, insertMany} from './db.js'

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


fastify.get('/commits', async (request: any, reply: any) => {

    // const commits = await listCommits(); ------> todo: not needed anymore because we get the info in webhooks. ACTUALLY make a bootstrap script out of this so that it can be run explicitly once to populate the db

    const commits = await query('select * from commits order by commit_date desc');

    fastify.log.info({
        [request.raw.rawHeaders[0]]: request.raw.rawHeaders[1],
        [request.raw.rawHeaders[6]]: request.raw.rawHeaders[7]
    });

    reply.send(commits);
});


async function start() {
    //     test DB connection first
    await queryOne('SELECT 1');
    fastify.log.info('DB connection verified');

    await fastify.register(cors, {
        origin: ['https://rafiscodeforge.dev', 'http://localhost:3000']
    });
    await fastify.listen({port: 3002});
}

start().catch((error) => {
    fastify.log.error(error)
    process.exit(1);
});