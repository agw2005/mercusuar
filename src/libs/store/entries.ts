import { signal } from "@preact/signals";
import { Entries } from "../../types";
import { invoke } from "@tauri-apps/api/core";

export const entriesAtMonth = signal<Entries[] | null>(null);

export const refetchEntriesAtMonth = async (start: string, end: string) => {
    try {
        entriesAtMonth.value = await entriesQuery.get.at_month(start, end);
    } catch (error) {
        console.error("Failed to fetch all exercises:", error);
    }
};

export const entriesQuery = {
    get: {
        at_month: (start: string, end: string) =>
            invoke<Entries[]>("get_entries_at_month", { start, end }),
    },
    // patch: {
    //     flip_active: (id: number) => invoke<number>("flip_active", { id }),
    //     info: (data: Partial<Pick<Exercises, "id" | "name" | "color">>) =>
    //         invoke<number>("modify_exercise", { data }),
    // },
    post: (data: Omit<Entries, "id">) =>
        invoke<number>("create_entry", { data }),
    // delete: (id: number) => invoke<number>("delete_exercise", { id }),
};
