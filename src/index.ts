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


fastify.get('/commits', async (request: any, reply: any) => {

    const commits = await listCommits();

    fastify.log.info({
        [request.raw.rawHeaders[0]]: request.raw.rawHeaders[1],
        [request.raw.rawHeaders[6]]: request.raw.rawHeaders[7]
    });

    reply.send(commits);
});


const start = async () => {
    try {
        await fastify.register(cors, {
            origin: ['https://rafiscodeforge.dev', 'http://localhost:3000']
        });
        await fastify.listen({port: 3002});
    } catch (e) {
        fastify.log.error(e)
        process.exit(1);
    }
}

start();