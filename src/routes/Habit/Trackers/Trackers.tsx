import { useComputed, useSignal } from "@preact/signals";
import DatePicker from "#/components/DatePicker.tsx";
import GenericForm from "#/components/GenericForm.tsx";
import { ISOToDateMonth } from "#/libs/ISOToDateMonth.ts";
import { allHabits } from "#/libs/store/habits.ts";
import handleSubmit from "#view/Habit/handleSubmit.ts";
import { selectedDate, selectedMonthRange } from "#view/Habit/selectedDate.ts";
import { trackersAtMonth } from "#/libs/store/trackers.ts";
import type { Habits } from "#/types.d.ts";
import { ISOToDateTimeInput } from "#/libs/ISOToDateTimeInput.ts";

const STARTING_CREDIT = 25;

const Trackers = () => {
    const trackerHabit = useSignal<Habits | null>(null);

    const trackerRows = useComputed(() => {
        const habitMap = new Map<number, Habits>(
            allHabits.value.map((h) => [h.id, h]),
        );

        let runningCredit = STARTING_CREDIT;

        return trackersAtMonth.value.map((t) => {
            const habit = habitMap.get(t.habit_id);

            const rowYield = habit
                ? habit.stackable
                    ? ((t.quantity ?? 0) / (habit.quantity ?? 1)) * habit.output
                    : habit.output
                : 0;

            runningCredit += rowYield;

            const action = habit
                ? `${
                    habit.stackable
                        ? `(${habit.quantity} ${habit.metric}) `
                        : ""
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

    return (
        <section>
            <h2>Trackers</h2>
            <DatePicker signal={selectedDate} />

            {trackerRows.value.length > 0
                ? (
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
                                <td>
                                    {ISOToDateMonth(
                                        selectedMonthRange.value[0],
                                    )}
                                </td>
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
                )
                : <h3>No logged habits for this month.</h3>}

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
                                        {h.stackable
                                            ? `(${h.quantity} ${h.metric}) `
                                            : ``}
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

                <label htmlFor="tracker_date_element">
                    Date
                    <input
                        type="datetime-local"
                        name="tracker_date"
                        id="tracker_date_element"
                        required
                        defaultValue={ISOToDateTimeInput(new Date())}
                    />
                </label>
            </GenericForm>
        </section>
    );
};

export default Trackers;
