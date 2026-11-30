import { computed } from "@preact/signals";
import type { Habits, TrackerRow } from "#/types.d.ts";
import { allHabits } from "#/libs/store/habits.ts";
import { trackersAtMonth } from "#/libs/store/trackers.ts";
import { ISOToDateMonth } from "#/libs/ISOToDateMonth.ts";

const STARTING_CREDIT = 25;

export const trackerRows = computed<TrackerRow[]>(() => {
  const habitMap = new Map<number, Habits>(
    allHabits.value.map((h) => [h.id, h]),
  );

  let runningCredit = STARTING_CREDIT;

  return trackersAtMonth.value.map((t) => {
    const habit = habitMap.get(t.habit_id);

    const sign = habit?.positive ? 1 : -1;
    const magnitude = habit
      ? habit.stackable
        ? ((t.quantity ?? 0) / (habit.quantity ?? 1)) * habit.output
        : habit.output
      : 0;
    const rowYield = magnitude * sign;

    runningCredit += rowYield;

    const action = habit
      ? `${
        habit.stackable ? `(${habit.quantity} ${habit.metric}) ` : ""
      }${habit.name}`
      : "Unknown Habit";

    return {
      id: t.id,
      date: ISOToDateMonth(t.date),
      action,
      quantity: t.quantity,
      rowYield: Number(rowYield.toFixed(2)),
      credit: Number(runningCredit.toFixed(2)),
      description: t.description,
    };
  });
});
