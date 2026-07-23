import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';

import {listCommits} from './github_api.js'

const envToLogger: { [index: string]: any } = {
    development: {
        transport: {
            target: 'pino-pretty',
            options: {
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname',
                colorize: true
            },
        },
    },
    production: true,
    test: false,
}

const NODE_ENV: string = process.env.NODE_ENV ?? 'development';

const fastify = Fastify({
    logger: envToLogger[NODE_ENV] ?? true
});


fastify.get('/', async (request, reply) => {
    return {hello: 'world'}
});

fastify.get('/api/commits', async (request, reply) => {

    const commits = await listCommits();

    reply.send(commits);
});


const start = async () => {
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