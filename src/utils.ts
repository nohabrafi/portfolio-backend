export function sleep(ms: number){
    return new Promise(resolve => setTimeout(resolve, ms));
}

export const envToLogger: { [index: string]: any } = {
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