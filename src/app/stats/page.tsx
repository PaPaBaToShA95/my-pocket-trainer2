"use client";

import { useEffect, useMemo, useState } from "react";
import { loadAppData } from "@/lib/storage";
import { AppData } from "@/lib/types";

export default function StatsPage() {
    const [data, setData] = useState<AppData>({ sessions: [] });

    useEffect(() => {
        setData(loadAppData());
    }, []);

    const sessions = data.sessions || [];

    const summary = useMemo(() => {
        if (sessions.length === 0) {
            return {
                totalSessions: 0,
                totalHours: 0,
                byMuscle: {} as Record<string, number>,
            };
        }

        const totalSec = sessions.reduce((acc, s) => acc + s.durationSec, 0);
        const byMuscle: Record<string, number> = {};
        sessions.forEach((s) => {
            byMuscle[s.muscleGroup] = (byMuscle[s.muscleGroup] || 0) + 1;
        });

        return {
            totalSessions: sessions.length,
            totalHours: Number((totalSec / 3600).toFixed(1)),
            byMuscle,
        };
    }, [sessions]);

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-semibold mb-1">Статистика тренувань</h1>
                <p className="text-sm text-neutral-400">
                    Тут відображається частота відвідування залу, розподіл по групах
                    м&apos;язів та час у тренуваннях.
                </p>
            </div>

            {sessions.length === 0 ? (
                <p className="text-sm text-neutral-400">
                    Поки що немає жодного тренування. Почни з розділу{" "}
                    <a href="/workouts" className="text-yellow-400 underline">
                        Тренування
                    </a>
                    .
                </p>
            ) : (
                <>
                    <div className="grid md:grid-cols-3 gap-4">
                        <StatCard
                            label="Кількість тренувань"
                            value={summary.totalSessions.toString()}
                        />
                        <StatCard
                            label="Загальний час у залі"
                            value={`${summary.totalHours} год`}
                        />
                        <StatCard
                            label="Середня тривалість сесії"
                            value={`${(
                                summary.totalHours / (summary.totalSessions || 1)
                            ).toFixed(1)} год`}
                        />
                    </div>

                    <section className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-4">
                        <h2 className="text-sm font-semibold mb-2">По групах м&apos;язів</h2>
                        <div className="flex flex-wrap gap-3 text-xs">
                            {Object.entries(summary.byMuscle).map(([group, count]) => (
                                <div
                                    key={group}
                                    className="px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700"
                                >
                                    <p className="font-semibold capitalize">{group}</p>
                                    <p className="text-neutral-400">
                                        Сесій: <span className="text-neutral-200">{count}</span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-4">
                        <h2 className="text-sm font-semibold mb-2">
                            Історія останніх тренувань
                        </h2>
                        <div className="space-y-2 text-xs">
                            {sessions
                                .slice()
                                .reverse()
                                .slice(0, 10)
                                .map((s) => (
                                    <div
                                        key={s.id}
                                        className="border border-neutral-800 rounded-lg bg-neutral-900/60 px-3 py-2 flex items-center justify-between gap-3"
                                    >
                                        <div>
                                            <p className="font-medium">{s.workoutTitle}</p>
                                            <p className="text-neutral-400">
                                                {new Date(s.startedAt).toLocaleString("uk-UA")}
                                            </p>
                                        </div>
                                        <p className="text-neutral-300">
                                            {(s.durationSec / 60).toFixed(0)} хв
                                        </p>
                                    </div>
                                ))}
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-4">
            <p className="text-xs text-neutral-500 mb-1 uppercase">{label}</p>
            <p className="text-xl font-semibold">{value}</p>
        </div>
    );
}
