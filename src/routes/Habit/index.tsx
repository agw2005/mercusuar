import GenericForm from "#/components/GenericForm.tsx";
import handleSubmit from "#view/Habit/handleSubmit.ts";
import Layout from "#/components/Layout.tsx";
import { useComputed, useSignal } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";
import { allHabits, refetchAllHabits } from "#/libs/store/habits.ts";
import type { Habits } from "#/types.d.ts";
import { allTrackers, refetchAllTrackers } from "#/libs/store/trackers.ts";
import DatePicker from "#/components/DatePicker.tsx";
import { selectedDate, selectedMonthRange } from "#view/Habit/selectedDate.ts";
import { ISOToDateMonth } from "#/libs/ISOToDateMonth.ts";

const STARTING_CREDIT = 25;

const Habit = () => {
  const stackable = useSignal(false);
  const goodHabit = useSignal(true);
  const outputRef = useRef<HTMLInputElement>(null);

  const trackerHabit = useSignal<Habits | null>(null);

  const trackerRows = useComputed(() => {
    const [start, end] = selectedMonthRange.value;
    const habitMap = new Map<number, Habits>(
      allHabits.value.map((h) => [h.id, h]),
    );

    let runningCredit = STARTING_CREDIT;

    const filtered = allTrackers.value
      .filter((t) => t.date >= start && t.date < end)
      .sort((a, b) => a.date.localeCompare(b.date));

    return filtered.map((t) => {
      const habit = habitMap.get(t.habit_id);

      const rowYield = habit
        ? habit.stackable
          ? ((t.quantity ?? 0) / (habit.quantity ?? 1)) * habit.output
          : habit.output
        : 0;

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

  useEffect(() => {
    refetchAllHabits();
    refetchAllTrackers();
  }, []);

  return (
    <Layout name={`Habit`}>
      <section>
        <h2>Habits</h2>

        <table>
          <thead>
            <tr>
              <th>Habit</th>
              <th>Output</th>
            </tr>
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
                  <tr>
                    <td>
                      {h.stackable ? `(${h.metric} ${h.quantity})` : ``}{" "}
                      {h.name}
                    </td>
                    <td>{h.output}</td>
                  </tr>
                );
              })}
          </tbody>
        </table>

        <GenericForm
          options={{
            formName: "habit",
            onSubmit: async (...args) => {
              await handleSubmit(...args);
              stackable.value = false;
              goodHabit.value = true;
            },
          }}
        >
          <label htmlFor="habit_name_element">
            Name
            <input
              type="text"
              name="habit_name"
              id="habit_name_element"
              required
            />
          </label>

          <label htmlFor="habit_positive_element">
            Good Habit
            <select
              name="habit_positive"
              id="habit_positive_element"
              onChange={(e) => {
                if (outputRef.current) {
                  outputRef.current.value = "";
                }
                goodHabit.value = Boolean(e.currentTarget.value);
              }}
            >
              <option value="a" selected={goodHabit.value}>Yes</option>
              <option value="" selected={!goodHabit.value}>No</option>
            </select>
          </label>

          <label htmlFor="habit_stackable_element">
            Stackable
            <select
              name="habit_stackable"
              id="habit_stackable_element"
              onChange={(e) => stackable.value = Boolean(e.currentTarget.value)}
            >
              <option value="" selected={!stackable.value}>No</option>
              <option value="a" selected={stackable.value}>Yes</option>
            </select>
          </label>

          {stackable.value && (
            <fieldset>
              <legend>Unit</legend>

              <label htmlFor="habit_quantity_element">
                Quantity
                <input
                  type="number"
                  step="any"
                  min={0.001}
                  name="habit_quantity"
                  id="habit_quantity_element"
                  required
                />
              </label>

              <label htmlFor="habit_metric_element">
                Metric
                <input
                  type="text"
                  name="habit_metric"
                  id="habit_metric_element"
                  placeholder="Ex: minute"
                  required
                />
              </label>
            </fieldset>
          )}

          <label htmlFor="habit_output_element">
            Output
            <input
              ref={outputRef}
              type="number"
              step="any"
              min={goodHabit.value ? 0.001 : Number.MIN_SAFE_INTEGER}
              max={goodHabit.value ? Number.MAX_SAFE_INTEGER : -0.001}
              name="habit_output"
              id="habit_output_element"
              required
            />
          </label>
        </GenericForm>
      </section>

      <section>
        <h2>Trackers</h2>
        <DatePicker signal={selectedDate} />

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Action</th>
              <th>Quantity</th>
              <th>Yield</th>
              <th>Credit</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{ISOToDateMonth(selectedMonthRange.value[0])}</td>
              <td>Starting Credit</td>
              <td></td>
              <td>{STARTING_CREDIT}</td>
              <td>{STARTING_CREDIT}</td>
              <td></td>
            </tr>
            {trackerRows.value.map((row) => (
              <tr key={row.id}>
                <td>{row.date}</td>
                <td>{row.action}</td>
                <td>{row.quantity ?? ""}</td>
                <td>{row.rowYield}</td>
                <td>{row.credit}</td>
                <td>{row.description ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <GenericForm
          options={{
            formName: "tracker",
            onSubmit: async (...args) => {
              await handleSubmit(...args);
              trackerHabit.value = null;
            },
          }}
        >
          <label htmlFor="tracker_habit_element">
            Habit
            <select
              name="tracker_habit"
              id="tracker_habit_element"
              onChange={(e) => {
                const habitId = Number(e.currentTarget.value);
                trackerHabit.value = allHabits.value
                  .find((h) => h.id === habitId) ??
                  null;
              }}
            >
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
                    <option key={h.id} value={h.id}>
                      {h.stackable ? `(${h.quantity} ${h.metric}) ` : ``}
                      {h.name}
                    </option>
                  );
                })}
            </select>
          </label>

          {trackerHabit.value && trackerHabit.value.stackable && (
            <label htmlFor="tracker_quantity_element">
              Quantity
              <input
                type="number"
                name="tracker_quantity"
                id="tracker_quantity_element"
                required
                step="any"
                min={0.001}
                max={Number.MAX_SAFE_INTEGER}
              />
            </label>
          )}

          <label htmlFor="tracker_description_element">
            Description
            <textarea
              name="tracker_description"
              id="tracker_description_element"
            />
          </label>
        </GenericForm>
      </section>
    </Layout>
  );
};

export default Habit;
