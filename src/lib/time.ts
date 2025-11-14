export function getUnixTimeMs(): number {
    return Date.now();
}

export function getIsoString(timestamp: number): string {
    return new Date(timestamp).toISOString();
}
