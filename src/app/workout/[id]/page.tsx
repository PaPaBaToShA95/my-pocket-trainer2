"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { workouts } from "@/data/workouts";
import {
    AppData,
    Exercise,
    ExerciseLogEntry,
    WorkoutSession,
} from "@/lib/types";
import { loadAppData, saveAppData } from "@/lib/storage";
import { Clock, PlayCircle, StopCircle } from "lucide-react";

function withTreadmill(exercises: Exercise[]): Exercise[] {
    const warmup: Exercise = {
        id: "treadmill-warmup",
        name: "Бігова доріжка (розминка)",
        type: "treadmill",
        tips: "Легка швидкість 5–10 хвилин, акцент на розігрів.",
    };
    const cooldown: Exercise = {
        id: "treadmill-cooldown",
        name: "Бігова доріжка (заминка)",
        type: "treadmill",
        tips: "Легка хода 5–10 хвилин для відновлення.",
    };
    return [warmup, ...exercises, cooldown];
}

export default function WorkoutSessionPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const workoutId = params.id;

    const workout = workouts.find((w) => w.id === workoutId);
    const [appData, setAppData] = useState<AppData>({ sessions: [] });

    const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
    const [sessionEndedAt, setSessionEndedAt] = useState<number | null>(null);
    const [currentExerciseId, setCurrentExerciseId] = useState<string | null>(
        null
    );
    const [currentExerciseStart, setCurrentExerciseStart] =
        useState<number | null>(null);

    const [form, setForm] = useState({
        sets: "",
        repsPerSet: "",
        weightKg: "",
        treadmillSpeedKmH: "",
        treadmillMinutes: "",
    });

    const [logs, setLogs] = useState<ExerciseLogEntry[]>([]);

    useEffect(() => {
        setAppData(loadAppData());
        setSessionStartedAt(Date.now());
    }, []);

    useEffect(() => {
        if (!workout) {
            // якщо тренування не знайдено - можна редірект
        }
    }, [workout]);

    const exercisesWithTreadmill = useMemo(() => {
        if (!workout) return [];
        return withTreadmill(workout.exercises);
    }, [workout]);

    if (!workout) {
        return (
            <div>
                <p className="text-sm text-red-400">
                    Тренування не знайдено. Перевір <code>data/workouts.ts</code>.
                </p>
            </div>
        );
    }

    function handleStartExercise(exId: string) {
        setCurrentExerciseId(exId);
        setCurrentExerciseStart(Date.now());
        setForm({
            sets: "",
            repsPerSet: "",
            weightKg: "",
            treadmillSpeedKmH: "",
            treadmillMinutes: "",
        });
    }

    function handleFinishExercise() {
        if (!currentExerciseId || !currentExerciseStart) return;

        const exercise = exercisesWithTreadmill.find(
            (e) => e.id === currentExerciseId
        );
        if (!exercise) return;

        const end = Date.now();
        const durationSec = Math.round((end - currentExerciseStart) / 1000);

        const log: ExerciseLogEntry = {
            exerciseId: exercise.id,
            exerciseName: exercise.name,
            type: exercise.type,
            startedAt: new Date(currentExerciseStart).toISOString(),
            finishedAt: new Date(end).toISOString(),
            durationSec,
            sets: form.sets ? Number(form.sets) : undefined,
            repsPerSet: form.repsPerSet ? Number(form.repsPerSet) : undefined,
            weightKg: form.weightKg ? Number(form.weightKg) : undefined,
            treadmillSpeedKmH: form.treadmillSpeedKmH
                ? Number(form.treadmillSpeedKmH)
                : undefined,
            treadmillMinutes: form.treadmillMinutes
                ? Number(form.treadmillMinutes)
                : undefined,
        };

        setLogs((prev) => [...prev, log]);
        setCurrentExerciseId(null);
        setCurrentExerciseStart(null);
    }

    function handleFinishSession() {
        if (!sessionStartedAt) return;
        const finishedAt = Date.now();
        setSessionEndedAt(finishedAt);

        const durationSec = Math.round((finishedAt - sessionStartedAt) / 1000);
        const session: WorkoutSession = {
            id: `session-${finishedAt}`,
            workoutId: workout.id,
            workoutTitle: workout.title,
            muscleGroup: workout.muscleGroup,
            startedAt: new Date(sessionStartedAt).toISOString(),
            finishedAt: new Date(finishedAt).toISOString(),
            durationSec,
            logs,
        };

        const newData: AppData = {
            ...appData,
            sessions: [...(appData.sessions || []), session],
        };

        setAppData(newData);
        saveAppData(newData);

        // Після збереження можна повернути на дашборд або статистику
        router.push("/stats");
    }

    const totalDurationSec =
        sessionStartedAt && !sessionEndedAt
            ? Math.round((Date.now() - sessionStartedAt) / 1000)
            : sessionStartedAt && sessionEndedAt
                ? Math.round((sessionEndedAt - sessionStartedAt) / 1000)
                : 0;

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <h1 className="text-2xl font-semibold mb-1">{workout.title}</h1>
                    <p className="text-sm text-neutral-400">
                        Бігова доріжка перед та після набору вправ. Фіксуємо вагу, підходи,
                        час та швидкість.
                    </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-300">
                    <Clock className="w-4 h-4" />
                    <span>{Math.floor(totalDurationSec / 60)} хв</span>
                </div>
            </div>

            <div className="grid md:grid-cols-[2fr,1.2fr] gap-5">
                {/* Список вправ */}
                <div className="space-y-3">
                    {exercisesWithTreadmill.map((ex) => {
                        const isCurrent = currentExerciseId === ex.id;
                        const isTreadmill = ex.type === "treadmill";

                        const exLogs = logs.filter((l) => l.exerciseId === ex.id);
                        const totalSets = exLogs.reduce(
                            (acc, l) => acc + (l.sets || 0),
                            0
                        );

                        return (
                            <div
                                key={ex.id}
                                className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-4 flex flex-col gap-2"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h3 className="font-semibold text-sm">{ex.name}</h3>
                                        <p className="text-xs text-neutral-400">
                                            Тип:{" "}
                                            {isTreadmill
                                                ? "Бігова доріжка (кардіо)"
                                                : "Силова вправа"}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() =>
                                            isCurrent
                                                ? handleFinishExercise()
                                                : handleStartExercise(ex.id)
                                        }
                                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${isCurrent
                                                ? "bg-red-500 text-white hover:bg-red-400"
                                                : "bg-yellow-500 text-black hover:bg-yellow-400"
                                            }`}
                                    >
                                        {isCurrent ? (
                                            <>
                                                <StopCircle className="w-4 h-4" />
                                                Завершити вправу
                                            </>
                                        ) : (
                                            <>
                                                <PlayCircle className="w-4 h-4" />
                                                Почати вправу
                                            </>
                                        )}
                                    </button>
                                </div>

                                {ex.tips && (
                                    <p className="text-xs text-neutral-400">
                                        <span className="text-neutral-300 font-medium">
                                            Як виконувати:
                                        </span>{" "}
                                        {ex.tips}
                                    </p>
                                )}

                                {exLogs.length > 0 && (
                                    <p className="text-xs text-neutral-400">
                                        Виконано записів: {exLogs.length} · Підходів загалом:{" "}
                                        {totalSets}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Панель поточної вправи / введення даних */}
                <div className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-4 space-y-3">
                    <h2 className="text-sm font-semibold mb-1">Поточна вправа</h2>

                    {!currentExerciseId ? (
                        <p className="text-xs text-neutral-400">
                            Обери вправу зі списку ліворуч, щоб задати вагу, підходи та час.
                        </p>
                    ) : (
                        <>
                            {(() => {
                                const ex = exercisesWithTreadmill.find(
                                    (e) => e.id === currentExerciseId
                                );
                                if (!ex) return null;
                                const isTreadmill = ex.type === "treadmill";

                                return (
                                    <div className="space-y-3 text-xs">
                                        <p className="font-semibold">{ex.name}</p>
                                        <p className="text-neutral-400 mb-1">
                                            Вкажи параметри для цієї вправи:
                                        </p>

                                        {!isTreadmill && (
                                            <>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block mb-1 text-neutral-300">
                                                            Підходів
                                                        </label>
                                                        <input
                                                            type="number"
                                                            className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-2 py-1 text-xs"
                                                            value={form.sets}
                                                            onChange={(e) =>
                                                                setForm((f) => ({
                                                                    ...f,
                                                                    sets: e.target.value,
                                                                }))
                                                            }
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block mb-1 text-neutral-300">
                                                            Повторень у підході
                                                        </label>
                                                        <input
                                                            type="number"
                                                            className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-2 py-1 text-xs"
                                                            value={form.repsPerSet}
                                                            onChange={(e) =>
                                                                setForm((f) => ({
                                                                    ...f,
                                                                    repsPerSet: e.target.value,
                                                                }))
                                                            }
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block mb-1 text-neutral-300">
                                                        Вага (кг)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-2 py-1 text-xs"
                                                        value={form.weightKg}
                                                        onChange={(e) =>
                                                            setForm((f) => ({
                                                                ...f,
                                                                weightKg: e.target.value,
                                                            }))
                                                        }
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {isTreadmill && (
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="block mb-1 text-neutral-300">
                                                        Швидкість (км/год)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-2 py-1 text-xs"
                                                        value={form.treadmillSpeedKmH}
                                                        onChange={(e) =>
                                                            setForm((f) => ({
                                                                ...f,
                                                                treadmillSpeedKmH: e.target.value,
                                                            }))
                                                        }
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block mb-1 text-neutral-300">
                                                        Час (хв)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-2 py-1 text-xs"
                                                        value={form.treadmillMinutes}
                                                        onChange={(e) =>
                                                            setForm((f) => ({
                                                                ...f,
                                                                treadmillMinutes: e.target.value,
                                                            }))
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <p className="text-neutral-500 mt-2">
                                            Час виконання рахується від натискання кнопки
                                            &quot;Почати&quot; до &quot;Завершити вправу&quot;.
                                        </p>
                                    </div>
                                );
                            })()}
                        </>
                    )}

                    <button
                        onClick={handleFinishSession}
                        className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 text-black text-sm font-semibold hover:bg-emerald-400 transition-colors"
                    >
                        Завершити тренування та зберегти
                    </button>
                </div>
            </div>
        </div>
    );
}
