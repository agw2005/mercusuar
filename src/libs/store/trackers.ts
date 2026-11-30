import { signal } from "@preact/signals";
import type { Trackers } from "#/types.d.ts";
import { invoke } from "@tauri-apps/api/core";
import { lastSevenDaysISORange } from "#/libs/lastSevenDaysISORange.ts";

export const trackersAtMonth = signal<Trackers[]>([]);
export const weeklyHabitTotals = signal<Record<number, number>>({});

export const refetchTrackersAtMonth = async (start: string, end: string) => {
  try {
    trackersAtMonth.value = await trackersQuery.get.at_month(start, end);
  } catch (error) {
    console.error("Failed to fetch all trackers:", error);
  }
};

export const refetchWeeklyHabitTotals = async () => {
  try {
    const [start, end] = lastSevenDaysISORange();
    weeklyHabitTotals.value = await trackersQuery.get.weekly_totals(
      start,
      end,
    );
  } catch (error) {
    console.error("Failed to fetch weekly habit totals:", error);
  }
};

export const trackersQuery = {
  get: {
    at_month: (start: string, end: string) =>
      invoke<Trackers[]>("get_trackers_at_month", { start, end }),
    weekly_totals: (start: string, end: string) =>
      invoke<Record<number, number>>("get_weekly_habit_totals", {
        start,
        end,
      }),
  },
  post: (data: {
    habitId: number;
    quantity: number | null;
    description: string | null;
    date: string;
  }) => invoke<number>("create_tracker", { data }),
  patch: (data: {
    id: number;
    habitId: number;
    quantity: number | null;
    description: string | null;
  }) => invoke<void>("update_tracker", { data }),
  delete: (id: number) => invoke<void>("delete_tracker", { id }),
};
