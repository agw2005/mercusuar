import GenericForm from "#/components/GenericForm.tsx";
import { placeholder } from "#/libs/placeholder.ts";
import handleSubmit from "#view/Habit/handleSubmit.ts";
import Layout from "#/components/Layout.tsx";
import { useSignal } from "@preact/signals";
import { useRef } from "preact/hooks";

const Habit = () => {
  const stackable = useSignal(false);
  const goodHabit = useSignal(true);
  const outputRef = useRef<HTMLInputElement>(null);

  return (
    <Layout name={`Habit`}>
      <section>
        <h2>Habits</h2>
        <GenericForm
          options={{ formName: "habit", onSubmit: handleSubmit }}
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
        <GenericForm
          options={{
            formName: "tracker",
            onSubmit: handleSubmit,
          }}
        >
          <label htmlFor="tracker_habit_element">
            Habit
            <select
              name="tracker_habit"
              id="tracker_habit_element"
            >
              {placeholder.habits.map((habit, i) => {
                return (
                  <option key={i} value={i}>
                    {habit.stackable
                      ? `(${habit.quantity} ${habit.metric}) `
                      : ``}
                    {habit.name}
                  </option>
                );
              })}
            </select>
          </label>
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
