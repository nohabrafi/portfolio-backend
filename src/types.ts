export type Commit = {
    id: string,
    message: string,
    timestamp: string,
    url: string,
    author: {
        name: string,
        email: string,
        date: string,
        username: string
    },
    added: string[],
    removed: string[],
    modified: string[]
}