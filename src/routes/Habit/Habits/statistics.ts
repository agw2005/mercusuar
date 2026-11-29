import type { Trackers } from "#/types.d.ts";

const habitQuantities = (trackers: Trackers[], habitId: number) =>
    trackers
        .filter((t) => t.habit_id === habitId)
        .map((t) => t.quantity ?? 1);

export const total = (
    trackers: Trackers[],
    habitId: number,
): number => {
    return habitQuantities(trackers, habitId)
        .reduce((sum, q) => sum + q, 0);
};

export const mean = (trackers: Trackers[], habitId: number) => {
    const quantities = habitQuantities(trackers, habitId);
    if (quantities.length === 0) return 0;

    const total = quantities.reduce((sum, q) => sum + q, 0);
    return total / quantities.length;
};

export const median = (trackers: Trackers[], habitId: number) => {
    const quantities = habitQuantities(trackers, habitId);
    if (quantities.length === 0) return 0;

    const sorted = [...quantities].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);

    return sorted.length % 2 !== 0
        ? sorted[mid]
        : (sorted[mid - 1] + sorted[mid]) / 2;
};
