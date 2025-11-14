"use client";

import { useMemo, useState } from "react";
import { AppData, Gender, UserProfile } from "@/lib/types";
import { loadAppData, saveAppData } from "@/lib/storage";

type ProfileFormState = {
    name: string;
    gender: Gender;
    height: string;
    weight: string;
    goalWeight: string;
};

const EMPTY_FORM: ProfileFormState = {
    name: "",
    gender: "male",
    height: "",
    weight: "",
    goalWeight: "",
};

function profileToForm(profile: UserProfile): ProfileFormState {
    return {
        name: profile.name,
        gender: profile.gender,
        height: String(profile.height),
        weight: String(profile.weight),
        goalWeight: profile.goalWeight ? String(profile.goalWeight) : "",
    };
}

function createProfileId() {
    return `user-${crypto.randomUUID()}`;
}

export default function ProfilePage() {
    const initialData = useMemo(() => loadAppData(), []);
    const [data, setData] = useState<AppData>(initialData);
    const [form, setForm] = useState<ProfileFormState>(() =>
        initialData.profile ? profileToForm(initialData.profile) : { ...EMPTY_FORM }
    );

    function handleSave() {
        const { name, gender, height, weight, goalWeight } = form;
        if (!name || !height || !weight) return;

        const now = new Date().toISOString();
        let newProfile: UserProfile;

        if (data.profile) {
            newProfile = {
                ...data.profile,
                name,
                gender,
                height: Number(height),
                weight: Number(weight),
                goalWeight: goalWeight ? Number(goalWeight) : undefined,
                updatedAt: now,
            };
        } else {
            newProfile = {
                id: createProfileId(),
                name,
                gender,
                height: Number(height),
                weight: Number(weight),
                goalWeight: goalWeight ? Number(goalWeight) : undefined,
                createdAt: now,
                updatedAt: now,
            };
        }

        const newData: AppData = {
            ...data,
            profile: newProfile,
        };
        setData(newData);
        saveAppData(newData);
        setForm(profileToForm(newProfile));
    }

    return (
        <div className="space-y-5 max-w-lg">
            <div>
                <h1 className="text-2xl font-semibold mb-1">Профіль спортсмена</h1>
                <p className="text-sm text-neutral-400">
                    Оновлюй вагу, зріст та цільові параметри, щоб відстежувати прогрес.
                </p>
            </div>

            <div className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-5 space-y-3 text-sm">
                <div>
                    <label className="block mb-1 text-neutral-300">Ім&apos;я</label>
                    <input
                        className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                        value={form.name}
                        onChange={(e) =>
                            setForm((f) => ({
                                ...f,
                                name: e.target.value,
                            }))
                        }
                    />
                </div>

                <div>
                    <label className="block mb-1 text-neutral-300">Стать</label>
                    <select
                        className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                        value={form.gender}
                        onChange={(e) =>
                            setForm((f) => ({
                                ...f,
                                gender: e.target.value as Gender,
                            }))
                        }
                    >
                        <option value="male">Чоловіча</option>
                        <option value="female">Жіноча</option>
                        <option value="other">Інше</option>
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block mb-1 text-neutral-300">Вага (кг)</label>
                        <input
                            type="number"
                            className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                            value={form.weight}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    weight: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-neutral-300">Зріст (см)</label>
                        <input
                            type="number"
                            className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                            value={form.height}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    height: e.target.value,
                                }))
                            }
                        />
                    </div>
                </div>

                <div>
                    <label className="block mb-1 text-neutral-300">
                        Бажана вага (кг)
                    </label>
                    <input
                        type="number"
                        className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                        value={form.goalWeight}
                        onChange={(e) =>
                            setForm((f) => ({
                                ...f,
                                goalWeight: e.target.value,
                            }))
                        }
                    />
                </div>

                <button
                    onClick={handleSave}
                    className="mt-3 inline-flex items-center justify-center px-4 py-2 rounded-lg bg-yellow-500 text-black text-sm font-semibold hover:bg-yellow-400 transition-colors"
                >
                    Зберегти
                </button>

                {data.profile && (
                    <p className="mt-2 text-xs text-neutral-500">
                        Профіль створено:{" "}
                        {new Date(data.profile.createdAt).toLocaleDateString("uk-UA")} ·
                        оновлено:{" "}
                        {new Date(data.profile.updatedAt).toLocaleDateString("uk-UA")}
                    </p>
                )}
            </div>
        </div>
    );
}
