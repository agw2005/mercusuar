import { signal } from "@preact/signals";
import type { Habits } from "#/types.d.ts";
import { invoke } from "@tauri-apps/api/core";

export const allHabits = signal<Habits[]>([]);

export const refetchAllHabits = async () => {
  try {
    allHabits.value = await habitsQuery.get.all();
  } catch (error) {
    console.error("Failed to fetch all habits:", error);
  }
};

export const habitsQuery = {
  get: {
    all: () => invoke<Habits[]>("get_all_habits"),
  },
  post: (data: {
    name: string;
    positive: boolean;
    stackable: boolean;
    metric: string | null;
    quantity: number | null;
    output: number;
  }) => invoke<number>("create_habit", { data }),
  patch: (data: {
    id: number;
    name: string;
    output: number;
  }) => invoke<void>("update_habit", { data }),
  delete: (id: number) => invoke<void>("delete_habit", { id }),
};
