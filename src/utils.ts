export function sleep(ms: number) {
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

export function placeholderBuilder({ rows, columns }: { rows: any[], columns: any[] }): string {
    return rows.map((_, rowIndex) => {
        const rowArray = columns.map((_, colIndex) => `$${rowIndex * columns.length + colIndex + 1}`);
        const comaSeparatedRow = rowArray.join(', ');
        return `(${comaSeparatedRow})`;

    }).join(', ');
}

