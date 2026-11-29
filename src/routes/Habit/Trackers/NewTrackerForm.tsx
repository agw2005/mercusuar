import GenericForm from "#/components/GenericForm.tsx";
import handleSubmit from "#view/Habit/handleSubmit.ts";
import { ISOToDateTimeInput } from "#/libs/ISOToDateTimeInput.ts";
import { useSignal } from "@preact/signals";
import type { Habits } from "#/types.d.ts";
import { allHabits } from "#/libs/store/habits.ts";

const NewTrackerForm = () => {
    const trackerHabit = useSignal<Habits | null>(null);
    return (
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
    );
};

export default NewTrackerForm;
