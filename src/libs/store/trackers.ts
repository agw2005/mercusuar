import { signal } from "@preact/signals";
import type { Trackers } from "#/types.d.ts";
import { invoke } from "@tauri-apps/api/core";

export const allTrackers = signal<Trackers[]>([]);

export const refetchAllTrackers = async () => {
    try {
        allTrackers.value = await trackersQuery.get.all();
    } catch (error) {
        console.error("Failed to fetch all trackers:", error);
    }
};

export const trackersQuery = {
    get: {
        all: () => invoke<Trackers[]>("get_all_trackers"),
    },
    post: (data: {
        habitId: number;
        quantity: number | null;
        description: string | null;
        date: string;
    }) => invoke<number>("create_tracker", { data }),
};
