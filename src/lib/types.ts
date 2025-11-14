export type Gender = "male" | "female" | "other";

export interface UserProfile {
    id: string;
    name: string;
    gender: Gender;
    height: number;      // см
    weight: number;      // кг
    goalWeight?: number; // кг
    createdAt: string;
    updatedAt: string;
}

export type MuscleGroupId = "back" | "chest" | "legs" | "arms" | "shoulders";

export interface Exercise {
    id: string;
    name: string;
    type: "strength" | "treadmill";
    tips?: string;          // Як правильно виконувати
}

export interface Workout {
    id: string;             // напр. "back-1"
    muscleGroup: MuscleGroupId;
    title: string;
    description?: string;
    exercises: Exercise[];  // без доріжки — ми додамо її автоматично до/після
}

export interface ExerciseLogEntry {
    exerciseId: string;
    exerciseName: string;
    type: "strength" | "treadmill";
    startedAt: string;
    finishedAt: string;
    durationSec: number;
    sets?: number;
    repsPerSet?: number;
    weightKg?: number;
    treadmillSpeedKmH?: number;
    treadmillMinutes?: number;
}

export interface WorkoutSession {
    id: string;
    workoutId: string;
    workoutTitle: string;
    muscleGroup: MuscleGroupId;
    startedAt: string;
    finishedAt: string;
    durationSec: number;
    logs: ExerciseLogEntry[];
}

export interface AppData {
    profile?: UserProfile;
    sessions: WorkoutSession[];
}
