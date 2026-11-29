import { signal } from "@preact/signals";
import type { Trackers } from "#/types.d.ts";
import { invoke } from "@tauri-apps/api/core";

export const trackersAtMonth = signal<Trackers[]>([]);

export const refetchTrackersAtMonth = async (start: string, end: string) => {
    try {
        trackersAtMonth.value = await trackersQuery.get.at_month(start, end);
    } catch (error) {
        console.error("Failed to fetch all trackers:", error);
    }
};

export const trackersQuery = {
    get: {
        at_month: (start: string, end: string) =>
            invoke<Trackers[]>("get_trackers_at_month", { start, end }),
    },
    post: (data: {
        habitId: number;
        quantity: number | null;
        description: string | null;
        date: string;
    }) => invoke<number>("create_tracker", { data }),
};
