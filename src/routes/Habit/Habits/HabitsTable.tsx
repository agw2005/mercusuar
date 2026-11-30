import { allHabits } from "#/libs/store/habits.ts";
import { trackersAtMonth, weeklyHabitTotals } from "#/libs/store/trackers.ts";
import { mean, median, total } from "#view/Habit/Habits/statistics.ts";
import { maxDecimal } from "#/libs/maxDecimal.ts";
import { trackerRows } from "#view/Habit/Trackers/TrackerRows.ts";
import { useRef } from "preact/hooks";
import type { Habits } from "#/types.d.ts";
import { useSignal } from "@preact/signals";
import EditModal from "#view/Habit/Habits/EditModal.tsx";
import { isLastSevenDaysInSelectedMonth } from "../selectedDate";

const HabitsTable = () => {
  const modal = useRef<HTMLDialogElement>(null);
  const modalHabit = useSignal<Habits | null>(null);

  return (
    <>
      <table>
        <thead>
          <tr>
            <th rowSpan={2}>Habit</th>
            <th rowSpan={2}>Output</th>
            {trackerRows.value.length > 0 && (
              <>
                <th colSpan={3}>This month</th>
                {isLastSevenDaysInSelectedMonth.value && (
                  <th rowSpan={2}>Last 7-days Total</th>
                )}
              </>
            )}
          </tr>
          {trackerRows.value.length > 0 && (
            <tr>
              <th>Total</th>
              <th>Mean</th>
              <th>Median</th>
            </tr>
          )}
        </thead>
        <tbody>
          {allHabits.value
            .filter((h) => !h.archived)
            .sort((a, b) => {
              return (
                Number(b.positive) - Number(a.positive) ||
                Number(a.stackable) - Number(b.stackable) ||
                b.output - a.output
              );
            })
            .map((h) => {
              return (
                <tr key={h.id}>
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        modalHabit.value = h;
                        modal.current?.showModal();
                      }}
                    >
                      &#9998;
                    </button>
                    {h.stackable ? `(${h.quantity} ${h.metric})` : ``} {h.name}
                  </td>
                  <td>{h.output * (h.positive ? 1 : -1)}</td>
                  {trackerRows.value.length > 0 && (
                    <>
                      <td>
                        {maxDecimal(
                          total(
                            trackersAtMonth.value,
                            h.id,
                          ),
                          2,
                        )}
                      </td>
                      <td>
                        {maxDecimal(
                          mean(
                            trackersAtMonth.value,
                            h.id,
                          ),
                          2,
                        )}
                      </td>
                      <td>
                        {maxDecimal(
                          median(
                            trackersAtMonth.value,
                            h.id,
                          ),
                          2,
                        )}
                      </td>
                      {isLastSevenDaysInSelectedMonth.value && (
                        <td>
                          {maxDecimal(
                            weeklyHabitTotals.value[h.id] ??
                              0,
                            2,
                          )}
                        </td>
                      )}
                    </>
                  )}
                </tr>
              );
            })}
        </tbody>
      </table>
      <EditModal modalRef={modal} habit={modalHabit} />
    </>
  );
};

export default HabitsTable;
