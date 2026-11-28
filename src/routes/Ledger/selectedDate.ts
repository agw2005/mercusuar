import { computed, signal } from "@preact/signals";
import { dateToYearMonth } from "#/libs/dateToMonthYear.ts";
import { ISOToDateMonth } from "#/libs/ISOToDateMonth.ts";

export const selectedDate = signal(dateToYearMonth(new Date()));

export const startingDayLabel = computed(() =>
  ISOToDateMonth(new Date(selectedDate.value).toISOString())
);
