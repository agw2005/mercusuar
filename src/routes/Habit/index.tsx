import Layout from "#/components/Layout.tsx";
import { useEffect } from "preact/hooks";
import { refetchAllHabits } from "#/libs/store/habits.ts";
import { refetchAllTrackers } from "#/libs/store/trackers.ts";
import Trackers from "./Trackers/Trackers.tsx";
import Habits from "./Habits/Habits.tsx";

const Habit = () => {
  useEffect(() => {
    refetchAllHabits();
    refetchAllTrackers();
  }, []);

  return (
    <Layout name={`Habit`}>
      <Trackers />
      <Habits />
    </Layout>
  );
};

export default Habit;
