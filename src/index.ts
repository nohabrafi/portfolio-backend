import Fastify from 'fastify';

const fastify = Fastify({
    logger: true
});

fastify.get('/', async (request, reply) => {
    return {hello: 'world2'}
});

const start = async ()=> {
    try {
        await fastify.listen({port: 3000});
    } catch (e) {
        fastify.log.error(e)
        process.exit(1);
    }
}

start();