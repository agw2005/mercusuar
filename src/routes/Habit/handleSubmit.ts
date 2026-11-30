import {
  allHabits,
  habitsQuery,
  refetchAllHabits,
} from "#/libs/store/habits.ts";
import {
  refetchTrackersAtMonth,
  refetchWeeklyHabitTotals,
  trackersQuery,
} from "#/libs/store/trackers.ts";
import { selectedMonthRange } from "#view/Habit/selectedDate.ts";

const handleSubmit = async (e: SubmitEvent) => {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  const formData = new FormData(form, e.submitter);
  const formType = form.dataset.formType;

  switch (formType) {
    case "habit":
      {
        const name = String(formData.get("habit_name") ?? "").trim();
        const positive = Boolean(formData.get("habit_positive"));
        const stackable = Boolean(formData.get("habit_stackable"));
        const rawQuantity = Number(formData.get("habit_quantity"));
        const rawMetric = String(formData.get("habit_metric") ?? "").trim();
        const output = Number(formData.get("habit_output"));

        const metric = !stackable ? null : rawMetric;
        const quantity = !stackable ? null : rawQuantity;

        const data = {
          name,
          positive,
          stackable,
          metric,
          quantity,
          output,
        };

        await habitsQuery.post(data);
        await refetchAllHabits();
      }
      return;
    case "tracker":
      {
        const habitId = Number(formData.get("tracker_habit"));
        const rawQuantity = formData.get("tracker_quantity");
        const rawDescription = formData.get("tracker_description");
        const rawDate = formData.get("tracker_date");

        const quantity = !rawQuantity ? null : Number(rawQuantity);
        const description = !rawDescription ? null : rawDescription
          .toString()
          .trim();
        const date = !rawDate ? new Date().toISOString() : String(rawDate);

        const data = {
          habitId,
          quantity,
          description,
          date,
        };

        const [start, end] = selectedMonthRange.value;
        await trackersQuery.post(data);
        await refetchTrackersAtMonth(start, end);
        await refetchWeeklyHabitTotals();
      }
      return;
    case "edit_tracker":
      {
        const trackerId = Number(formData.get("edit_tracker_id"));
        const action = formData.get("edit_tracker_action");

        if (action === "delete") {
          await trackersQuery.delete(trackerId);

          const [start, end] = selectedMonthRange.value;
          await refetchTrackersAtMonth(start, end);
          await refetchWeeklyHabitTotals();

          form.closest("dialog")?.close();
          break;
        }

        if (action !== "save") {
          form.closest("dialog")?.close();
          break;
        }

        const rawOldDescription = formData.get(
          "edit_tracker_initial_description",
        );
        const oldHabitId = Number(
          formData.get("edit_tracker_initial_habit_id"),
        );
        const rawOldQuantity = formData.get("edit_tracker_initial_quantity");

        const oldDescription = !rawOldDescription ? null : rawOldDescription
          .toString()
          .trim() || null;
        const oldHabitIsStackable = allHabits.value
          .find((h) => h.id === oldHabitId)
          ?.stackable ?? false;
        const oldQuantity = !oldHabitIsStackable
          ? null
          : Number(rawOldQuantity);

        const rawNewDescription = formData.get("edit_tracker_description");
        const newHabitId = Number(formData.get("edit_tracker_habit_id"));
        const rawNewQuantity = formData.get("edit_tracker_quantity");

        const newDescription = !rawNewDescription ? null : rawNewDescription
          .toString()
          .trim() || null;
        const newHabitIsStackable = allHabits.value
          .find((h) => h.id === newHabitId)
          ?.stackable ?? false;
        const newQuantity = !newHabitIsStackable
          ? null
          : Number(rawNewQuantity);

        const hasChanges = newDescription !== oldDescription ||
          newHabitId !== oldHabitId ||
          newQuantity !== oldQuantity;

        if (hasChanges) {
          const data = {
            id: trackerId,
            habitId: newHabitId,
            quantity: newQuantity,
            description: newDescription,
          };

          await trackersQuery.patch(data);

          const [start, end] = selectedMonthRange.value;
          await refetchTrackersAtMonth(start, end);
          await refetchWeeklyHabitTotals();
        }
      }
      form.closest("dialog")?.close();
      break;
    case "edit_habit":
      {
        const id = Number(formData.get("edit_habit_id"));
        const action = String(formData.get("edit_habit_action"));

        if (action === "delete") {
          await habitsQuery.delete(id);
          await refetchAllHabits();
          form.closest("dialog")?.close();
          break;
        }

        if (action !== "save") {
          form.closest("dialog")?.close();
          break;
        }

        const oldName = String(formData.get("edit_habit_initial_name")).trim();
        const oldWeight = Number(formData.get("edit_habit_initial_output"));
        const newName = String(formData.get("edit_habit_new_name") ?? "")
          .trim();
        const newWeight = Number(formData.get("edit_habit_new_output"));

        const hasChanges = newName !== oldName ||
          newWeight !== oldWeight;

        if (hasChanges) {
          await habitsQuery.patch({
            id,
            name: newName,
            output: newWeight,
          });

          await refetchAllHabits();
        }
      }
      form.closest("dialog")?.close();
      break;
    default:
      console.error("No form of that name exists.");
  }

  form.reset();
};

export default handleSubmit;
