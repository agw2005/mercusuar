import GenericForm from "#/components/GenericForm.tsx";
import handleSubmit from "#view/Habit/handleSubmit.ts";
import { useComputed, useSignal, useSignalEffect } from "@preact/signals";
import type { Habits } from "#/types.d.ts";
import { allHabits } from "#/libs/store/habits.ts";
import { ISOToDateTimeInput } from "#/libs/ISOToDateTimeInput.ts";

const NewTrackerForm = () => {
  const trackerHabit = useSignal<Habits | null>(null);
  const trackerDate = useSignal<Date>(new Date());
  const isDateFrozen = useSignal<boolean>(false);

  const formattedDate = useComputed(() =>
    ISOToDateTimeInput(trackerDate.value)
  );

  useSignalEffect(() => {
    if (isDateFrozen.value) return;

    const intervalId = setInterval(() => {
      trackerDate.value = new Date(trackerDate.value.getTime() + 1000);
    }, 1000);

    return () => clearInterval(intervalId);
  });

  return (
    <GenericForm
      options={{
        formName: "tracker",
        onSubmit: async (...args) => {
          await handleSubmit(...args);
          trackerHabit.value = null;
          isDateFrozen.value = false;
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
          step="1"
          value={formattedDate}
          onInput={(e) => {
            isDateFrozen.value = true;
            const raw = e.currentTarget.value;
            if (raw) {
              trackerDate.value = new Date(`${raw}Z`);
            }
          }}
        />
      </label>
    </GenericForm>
  );
};

export default NewTrackerForm;
