import { signal } from "@preact/signals";
import { Exercises } from "../../types";
import { invoke } from "@tauri-apps/api/core";

export const allExercises = signal<Exercises[] | null>(null);

export const refetchAllExercises = async () => {
    try {
        allExercises.value = await exercisesQuery.get.all();
    } catch (error) {
        console.error("Failed to fetch all exercises:", error);
    }
};

export const exercisesQuery = {
    get: {
        all: () => invoke<Exercises[]>("get_all_exercises"),
    },
    patch: {
        flip_active: (id: number) => invoke<number>("flip_active", { id }),
        info: (data: Partial<Pick<Exercises, "id" | "name" | "color">>) =>
            invoke<number>("modify_exercise", { data }),
    },
    post: (name: string) => invoke<number>("create_exercise", { name }),
    delete: (id: number) => invoke<number>("delete_exercise", { id }),
};
