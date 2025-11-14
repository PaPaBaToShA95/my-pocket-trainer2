import { put, get } from "@vercel/blob";

const TOKEN = process.env.BLOB_READ_WRITE_TOKEN;

export async function saveJson<T>(path: string, data: T) {
    if (!TOKEN) return;
    await put(path, JSON.stringify(data), {
        access: "private",
        token: TOKEN,
        contentType: "application/json",
    });
}

export async function loadJson<T>(path: string): Promise<T | null> {
    if (!TOKEN) return null;
    try {
        const res = await get(path, { token: TOKEN });
        const text = await res.blob.text();
        return JSON.parse(text) as T;
    } catch {
        return null;
    }
}
