import { computed, signal } from "@preact/signals";
import { dateToYearMonth } from "#/libs/dateToMonthYear.ts";
import { dateISORange } from "#/libs/dateISORange.ts";

export const selectedDate = signal(dateToYearMonth(new Date()));

export const selectedMonthRange = computed(() => {
  const [year, month] = selectedDate.value.split("-");
  return dateISORange(Number(month), Number(year));
});

export const isLastSevenDaysInSelectedMonth = computed(() => {
  const [startISO, endISO] = selectedMonthRange.value;
  const start = new Date(startISO).getTime();
  const end = new Date(endISO).getTime();

  const today = Date.now();
  const sevenDaysAgo = today - 7 * 24 * 60 * 60 * 1000;

  return sevenDaysAgo < end && today >= start;
});
