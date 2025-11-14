"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { workouts } from "@/data/workouts";
import { MuscleGroupId } from "@/lib/types";

const muscleGroups: { id: MuscleGroupId; name: string; description: string }[] =
    [
        { id: "back", name: "Спина", description: "Тяги, підтягування, розширення." },
        { id: "chest", name: "Груди", description: "Жими, розводки, ізоляція." },
        { id: "legs", name: "Ноги", description: "Присідання, жими ногами, випади." },
        { id: "arms", name: "Руки", description: "Біцепс, трицепс, передпліччя." },
        { id: "shoulders", name: "Плечі", description: "Жими, розведення, дельти." },
    ];

export default function WorkoutsPage() {
    const searchParams = useSearchParams();
    const selectedGroup = (searchParams.get("group") || "back") as MuscleGroupId;

    const groupWorkouts = useMemo(
        () => workouts.filter((w) => w.muscleGroup === selectedGroup),
        [selectedGroup]
    );

    const currentGroup = muscleGroups.find((g) => g.id === selectedGroup)!;

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-semibold mb-1">Вибір тренування</h1>
                <p className="text-sm text-neutral-400">
                    Спочатку обери групу м&apos;язів, потім — конкретну програму. Перед і
                    після вправ ми автоматично додамо бігову доріжку.
                </p>
            </div>

            {/* Групи м'язів */}
            <div className="flex flex-wrap gap-2">
                {muscleGroups.map((group) => (
                    <a
                        key={group.id}
                        href={`/workouts?group=${group.id}`}
                        className={`px-3 py-2 rounded-full text-xs border ${group.id === selectedGroup
                                ? "bg-yellow-500 text-black border-yellow-500"
                                : "border-neutral-700 text-neutral-300 hover:bg-neutral-800"
                            } transition-colors`}
                    >
                        {group.name}
                    </a>
                ))}
            </div>

            {/* Візуалізація групи */}
            <div className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-4 flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex-1">
                    <h2 className="text-lg font-semibold mb-1">{currentGroup.name}</h2>
                    <p className="text-sm text-neutral-400">{currentGroup.description}</p>
                    <p className="mt-2 text-xs text-neutral-500">
                        Візуалізація: тут можна підставити зображення з м&apos;язами{" "}
                        {currentGroup.name.toLowerCase()} (SVG або PNG у /public).
                    </p>
                </div>
                <div className="w-full md:w-48 h-32 bg-gradient-to-br from-neutral-900 to-neutral-800 flex items-center justify-center text-xs text-neutral-500 rounded-lg">
                    Зображення м&apos;язів
                </div>
            </div>

            {/* Список програм */}
            <div className="space-y-3">
                {groupWorkouts.length === 0 ? (
                    <p className="text-sm text-neutral-400">
                        Для цієї групи поки немає програм. Додай їх у <code>data/workouts.ts</code>.
                    </p>
                ) : (
                    groupWorkouts.map((w) => (
                        <div
                            key={w.id}
                            className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                        >
                            <div>
                                <h3 className="font-semibold mb-1">{w.title}</h3>
                                {w.description && (
                                    <p className="text-xs text-neutral-400 mb-1">
                                        {w.description}
                                    </p>
                                )}
                                <p className="text-xs text-neutral-500">
                                    Вправ: {w.exercises.length} · Бігова доріжка — розминка та
                                    заминка додаються автоматично.
                                </p>
                            </div>
                            <a
                                href={`/workout/${w.id}`}
                                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-yellow-500 text-black text-sm font-semibold hover:bg-yellow-400 transition-colors"
                            >
                                Почати тренування
                            </a>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
