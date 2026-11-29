import { computed, signal } from "@preact/signals";
import { dateToYearMonth } from "#/libs/dateToMonthYear.ts";
import { dateISORange } from "#/libs/dateISORange.ts";

export const selectedDate = signal(dateToYearMonth(new Date()));
export const selectedMonthRange = computed(() => {
    const [year, month] = selectedDate.value.split("-");
    return dateISORange(Number(month), Number(year));
});
