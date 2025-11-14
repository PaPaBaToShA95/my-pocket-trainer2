import { AppData } from "./types";

const STORAGE_KEY = "mpt_app_data_v1";

export function loadAppData(): AppData {
    if (typeof window === "undefined") return { sessions: [] };
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return { sessions: [] };
        return JSON.parse(raw) as AppData;
    } catch {
        return { sessions: [] };
    }
}

export function saveAppData(data: AppData) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

