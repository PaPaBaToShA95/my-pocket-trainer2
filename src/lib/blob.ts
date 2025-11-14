import { put, list, get } from "@vercel/blob";

const TOKEN = process.env.BLOB_READ_WRITE_TOKEN;

export async function saveJson(path: string, data: any) {
    if (!TOKEN) return;
    await put(path, JSON.stringify(data), {
        access: "private",
        token: TOKEN,
        contentType: "application/json",
    });
}

export async function loadJson(path: string): Promise<any | null> {
    if (!TOKEN) return null;
    try {
        const res = await get(path, { token: TOKEN });
        const text = await res.blob.text();
        return JSON.parse(text);
    } catch {
        return null;
    }
}
