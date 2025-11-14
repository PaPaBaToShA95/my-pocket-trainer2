"use client";

import { useEffect, useMemo, useState } from "react";
import { loadAppData, saveAppData } from "@/lib/storage";
import { AppData, UserProfile, WorkoutSession } from "@/lib/types";
import { workouts } from "@/data/workouts";
import { Plus, Play, TrendingUp, Clock, Dumbbell } from "lucide-react";

function createProfileId() {
  return `user-${crypto.randomUUID()}`;
}

export default function HomePage() {
  const [data, setData] = useState<AppData>({ sessions: [] });
  const [profileForm, setProfileForm] = useState({
    name: "",
    gender: "male",
    height: "",
    weight: "",
    goalWeight: "",
  });
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Завантаження з localStorage
  useEffect(() => {
    const loaded = loadAppData();
    setData(loaded);

    if (!loaded.profile) {
      setShowProfileModal(true);
    } else {
      // раз на 30 днів пропонуємо оновити
      const lastUpdate = new Date(loaded.profile.updatedAt).getTime();
      const diffDays = (Date.now() - lastUpdate) / (1000 * 60 * 60 * 24);
      if (diffDays > 30) {
        setShowProfileModal(true);
        setProfileForm({
          name: loaded.profile.name,
          gender: loaded.profile.gender,
          height: String(loaded.profile.height),
          weight: String(loaded.profile.weight),
          goalWeight: loaded.profile.goalWeight
            ? String(loaded.profile.goalWeight)
            : "",
        });
      }
    }
  }, []);

  const sessions = data.sessions || [];

  const stats = useMemo(() => {
    if (sessions.length === 0) {
      return {
        totalSessions: 0,
        totalHours: 0,
        favoriteExercises: [] as string[],
      };
    }

    const totalSec = sessions.reduce((acc, s) => acc + s.durationSec, 0);
    const totalHours = totalSec / 3600;

    const exerciseCount: Record<string, number> = {};
    sessions.forEach((s) =>
      s.logs.forEach((log) => {
        exerciseCount[log.exerciseName] =
          (exerciseCount[log.exerciseName] || 0) + 1;
      })
    );

    const favoriteExercises = Object.entries(exerciseCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);

    return {
      totalSessions: sessions.length,
      totalHours: Number(totalHours.toFixed(1)),
      favoriteExercises,
    };
  }, [sessions]);

  function handleSaveProfile() {
    const { name, gender, height, weight, goalWeight } = profileForm;
    if (!name || !height || !weight) return;

    const now = new Date().toISOString();
    let newProfile: UserProfile;

    if (data.profile) {
      newProfile = {
        ...data.profile,
        name,
        gender: gender as any,
        height: Number(height),
        weight: Number(weight),
        goalWeight: goalWeight ? Number(goalWeight) : undefined,
        updatedAt: now,
      };
    } else {
      newProfile = {
        id: createProfileId(),
        name,
        gender: gender as any,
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
    setShowProfileModal(false);
  }

  const lastSession: WorkoutSession | undefined =
    sessions.length > 0 ? sessions[sessions.length - 1] : undefined;

  return (
    <div className="space-y-6">
      {/* Профіль/привітання */}
      <section className="grid md:grid-cols-[2fr,1fr] gap-6 items-start">
        <div className="border border-neutral-800 rounded-xl bg-neutral-900/40 p-5">
          <h1 className="text-2xl font-semibold mb-2">
            {data.profile
              ? `Привіт, ${data.profile.name}!`
              : "Привіт! Давай налаштуємо твій профіль 💪"}
          </h1>
          <p className="text-sm text-neutral-400">
            “Мій карманний тренер” допоможе тобі контролювати вагу, частоту
            тренувань, улюблені вправи та прогрес у силі.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="/workouts"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500 text-black text-sm font-semibold hover:bg-yellow-400 transition-colors"
            >
              <Play className="w-4 h-4" />
              Почати тренування
            </a>

            <a
              href="/stats"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-neutral-700 text-sm hover:bg-neutral-800 transition-colors"
            >
              <TrendingUp className="w-4 h-4" />
              Переглянути статистику
            </a>

            <button
              onClick={() => setShowProfileModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-neutral-700 text-sm hover:bg-neutral-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Оновити профіль
            </button>
          </div>

          {lastSession && (
            <div className="mt-6 border-t border-neutral-800 pt-4 text-sm">
              <p className="text-neutral-400 mb-1">Останнє тренування:</p>
              <p className="font-medium">
                {lastSession.workoutTitle} ·{" "}
                {(lastSession.durationSec / 60).toFixed(0)} хв ·{" "}
                {new Date(lastSession.startedAt).toLocaleDateString("uk-UA")}
              </p>
            </div>
          )}
        </div>

        {/* Коротка статистика */}
        <div className="grid gap-3">
          <div className="border border-neutral-800 rounded-xl bg-neutral-900/50 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-neutral-500">
                Сесій тренувань
              </p>
              <p className="text-xl font-semibold">
                {stats.totalSessions || 0}
              </p>
            </div>
            <Dumbbell className="w-8 h-8 text-yellow-400" />
          </div>
          <div className="border border-neutral-800 rounded-xl bg-neutral-900/50 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-neutral-500">
                Загальний час
              </p>
              <p className="text-xl font-semibold">{stats.totalHours} год</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-400" />
          </div>
          <div className="border border-neutral-800 rounded-xl bg-neutral-900/50 p-4">
            <p className="text-xs uppercase text-neutral-500">
              Улюблені вправи
            </p>
            {stats.favoriteExercises.length === 0 ? (
              <p className="text-sm text-neutral-400 mt-1">
                Почни тренування, щоб ми могли визначити твої фаворити.
              </p>
            ) : (
              <ul className="mt-2 text-sm list-disc list-inside text-neutral-200">
                {stats.favoriteExercises.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* (опційно) блок із м'язовими групами-тизерами */}
      <section>
        <h2 className="text-lg font-semibold mb-3">
          Обери групу м&apos;язів для тренування
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          <MuscleCard
            href="/workouts?group=back"
            title="Спина"
            description="Тяги, підтягування, розширення спини."
            imageLabel="Візуалізація м'язів спини"
          />
          <MuscleCard
            href="/workouts?group=chest"
            title="Груди"
            description="Жими, розводки, ізоляція грудних."
            imageLabel="Візуалізація грудних м'язів"
          />
          <MuscleCard
            href="/workouts?group=legs"
            title="Ноги"
            description="Присідання, жими ногами, випади."
            imageLabel="Візуалізація м'язів ніг"
          />
        </div>
      </section>

      {/* Модалка профілю */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="w-full max-w-md bg-neutral-900 border border-neutral-700 rounded-xl p-5">
            <h2 className="text-lg font-semibold mb-2">Профіль спортсмена</h2>
            <p className="text-xs text-neutral-400 mb-4">
              Заповни базові дані, щоб додаток міг коректно вести статистику
              та прогрес.
            </p>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block mb-1 text-neutral-300">Ім&apos;я</label>
                <input
                  className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                  value={profileForm.name}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="block mb-1 text-neutral-300">Стать</label>
                <select
                  className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                  value={profileForm.gender}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, gender: e.target.value }))
                  }
                >
                  <option value="male">Чоловіча</option>
                  <option value="female">Жіноча</option>
                  <option value="other">Інше</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-neutral-300">
                    Вага (кг)
                  </label>
                  <input
                    type="number"
                    className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                    value={profileForm.weight}
                    onChange={(e) =>
                      setProfileForm((f) => ({
                        ...f,
                        weight: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="block mb-1 text-neutral-300">
                    Зріст (см)
                  </label>
                  <input
                    type="number"
                    className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                    value={profileForm.height}
                    onChange={(e) =>
                      setProfileForm((f) => ({
                        ...f,
                        height: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 text-neutral-300">
                  Бажана вага (кг, опціонально)
                </label>
                <input
                  type="number"
                  className="w-full rounded-md bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                  value={profileForm.goalWeight}
                  onChange={(e) =>
                    setProfileForm((f) => ({
                      ...f,
                      goalWeight: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setShowProfileModal(false)}
                className="px-3 py-2 rounded-md border border-neutral-700 text-sm hover:bg-neutral-800"
              >
                Пізніше
              </button>
              <button
                onClick={handleSaveProfile}
                className="px-4 py-2 rounded-md bg-yellow-500 text-black text-sm font-semibold hover:bg-yellow-400"
              >
                Зберегти
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MuscleCard({
  href,
  title,
  description,
  imageLabel,
}: {
  href: string;
  title: string;
  description: string;
  imageLabel: string;
}) {
  return (
    <a
      href={href}
      className="group border border-neutral-800 rounded-xl bg-neutral-900/40 overflow-hidden hover:border-yellow-500/60 transition-colors"
    >
      <div className="h-28 bg-gradient-to-tr from-neutral-900 to-neutral-800 flex items-center justify-center text-xs text-neutral-400">
        {/* Тут ти можеш підставити реальні SVG/зображення м'язів */}
        {imageLabel}
      </div>
      <div className="p-4">
        <h3 className="font-semibold mb-1 group-hover:text-yellow-300 transition-colors">
          {title}
        </h3>
        <p className="text-xs text-neutral-400">{description}</p>
      </div>
    </a>
  );
}
