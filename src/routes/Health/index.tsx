import GenericForm from "#/components/GenericForm.tsx";
import Layout from "#/components/Layout.tsx";
import Entries from "#view/Health/Entries/Entries.tsx";
import handleSubmit from "#view/Health/handleSubmit.ts";
import Exercises from "#view/Health/Exercises/Exercises.tsx";
import { useEffect } from "preact/hooks";
import { refetchAllExercises } from "../../libs/store/exercises";
import { useSignalEffect } from "@preact/signals";
import { selectedMonthRange } from "./selectedDate";
import { refetchEntriesAtMonth } from "../../libs/store/entries";

const Health = () => {
  useEffect(() => {
    refetchAllExercises();
  }, []);

  useSignalEffect(() => {
    const [start, end] = selectedMonthRange.value;
    refetchEntriesAtMonth(start, end);
  });

  return (
    <Layout name={`Health`}>
      <Entries />
      <section>
        <h2>Weights</h2>
        <GenericForm
          options={{ formName: `weight`, onSubmit: handleSubmit }}
        >
          <label htmlFor="weight_date_element">
            <input
              type="month"
              name="weight_date"
              id="weight_date_element"
            />
          </label>
          <label htmlFor="weight_value_element">
            <input
              type="number"
              step="any"
              name="weight_value"
              id="weight_value_element"
            />
          </label>
        </GenericForm>
      </section>
      <section>
        <h2>Sleeps</h2>
        <GenericForm
          options={{ formName: `sleep`, onSubmit: handleSubmit }}
        >
          <label htmlFor="sleep_start_element">
            <span title="Day before">Sleep</span>
            <input
              required
              type="datetime-local"
              step="1"
              name="sleep_start"
              id="sleep_start_element"
            />
          </label>
          <label htmlFor="sleep_end_element">
            <span title="Today">Wake</span>
            <input
              required
              type="datetime-local"
              step="1"
              name="sleep_end"
              id="sleep_end_element"
            />
          </label>
        </GenericForm>
      </section>
      <section>
        <h2>Targets</h2>
        <GenericForm
          options={{ formName: `target`, onSubmit: handleSubmit }}
        >
          <label htmlFor="target_weight_element">
            Weight
            <input
              required
              type="number"
              step="any"
              min={0}
              name="target_weight"
              id="target_weight_element"
            />
          </label>
          <label htmlFor="target_body_fat_element">
            Body Fat (%)
            <input
              required
              type="number"
              step="any"
              min={0}
              name="target_body_fat"
              id="target_body_fat_element"
            />
          </label>
        </GenericForm>
      </section>
      <section>
        <h2>Progress</h2>
        <GenericForm
          options={{
            formName: `progress`,
            onSubmit: handleSubmit,
          }}
        >
          <label htmlFor="progress_date_element">
            Date
            <input
              required
              type="date"
              name="progress_date"
              id="progress_date_element"
            />
          </label>
          <label htmlFor="progress_age_element">
            Age
            <input
              required
              type="number"
              min={0}
              name="progress_age"
              id="progress_age_element"
            />
          </label>
          <label htmlFor="progress_height_element">
            Height
            <input
              required
              type="number"
              step="any"
              min={0}
              name="progress_height"
              id="progress_height_element"
            />
          </label>
          <label htmlFor="progress_weight_element">
            Weight
            <input
              required
              type="number"
              step="any"
              min={0}
              name="progress_weight"
              id="progress_weight_element"
            />
          </label>
          <label htmlFor="progress_neck_element">
            Neck
            <input
              required
              type="number"
              step="any"
              min={0}
              name="progress_neck"
              id="progress_neck_element"
            />
          </label>
          <label htmlFor="progress_waist_element">
            Waist
            <input
              required
              type="number"
              step="any"
              min={0}
              name="progress_waist"
              id="progress_waist_element"
            />
          </label>
          <label htmlFor="progress_body_fat_element">
            Body Fat (%)
            <input
              required
              type="number"
              step="any"
              min={0}
              name="progress_body_fat"
              id="progress_body_fat_element"
            />
          </label>
        </GenericForm>
      </section>
      <Exercises />
    </Layout>
  );
};

export default Health;
