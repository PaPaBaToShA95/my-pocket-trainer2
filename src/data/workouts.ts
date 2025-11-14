import { Workout } from "@/lib/types";

export const workouts: Workout[] = [
    {
        id: "back-1",
        muscleGroup: "back",
        title: "Спина — тренування №1",
        description: "Базове тренування спини з акцентом на тяги.",
        exercises: [
            {
                id: "deadlift",
                name: "Станова тяга",
                type: "strength",
                tips: "Спина пряма, штангу тримай ближче до тіла, не округлюй поперек."
            },
            {
                id: "pullups",
                name: "Підтягування",
                type: "strength",
                tips: "Підборіддя вище перекладини, не розгойдуйся, контрольована амплітуда."
            },
            {
                id: "hammer-row",
                name: "Хаммер",
                type: "strength",
                tips: "Рухай ручки тренажера рівномірно, не відривай груди від спинки."
            },
            {
                id: "pullover",
                name: "Пулловер",
                type: "strength",
                tips: "Не перегинай лікті, контролюй розтяг м'язів спини та грудей."
            },
            {
                id: "horizontal-row",
                name: "Горизонтальна тяга",
                type: "strength",
                tips: "Тягни до низу живота, не сутулься, лопатки — разом у кінці руху."
            },
            {
                id: "shrugs",
                name: "Шраги",
                type: "strength",
                tips: "Піднімай плечі прямо вгору, не крути ними, пауза у верхній точці."
            }
        ]
    },

    // Далі ти додаєш свої:
    // { id: "back-2", muscleGroup: "back", title: "...", exercises: [...] },
    // { id: "chest-1", muscleGroup: "chest", ... },
    // { id: "legs-1", muscleGroup: "legs", ... } і т.д.
];
