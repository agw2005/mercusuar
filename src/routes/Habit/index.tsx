import Layout from "#/components/Layout.tsx";
import { useEffect } from "preact/hooks";
import { refetchAllHabits } from "#/libs/store/habits.ts";
import {
  refetchTrackersAtMonth,
  refetchWeeklyHabitTotals,
} from "#/libs/store/trackers.ts";
import Trackers from "./Trackers/Trackers.tsx";
import Habits from "./Habits/Habits.tsx";
import { useSignalEffect } from "@preact/signals";
import { selectedMonthRange } from "#view/Habit/selectedDate.ts";

const Habit = () => {
  useEffect(() => {
    refetchAllHabits();
    refetchWeeklyHabitTotals();
  }, []);

  useSignalEffect(() => {
    const [start, end] = selectedMonthRange.value;
    refetchTrackersAtMonth(start, end);
  });

  return (
    <Layout name={`Habit`}>
      <Trackers />
      <Habits />
    </Layout>
  );
};

export default Habit;
