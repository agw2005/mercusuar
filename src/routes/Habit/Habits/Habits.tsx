import NewHabitForm from "./NewHabitForm.tsx";
import HabitsTable from "./HabitsTable.tsx";

const Habits = () => {
    return (
        <section>
            <h2>Habits</h2>
            <HabitsTable />
            <NewHabitForm />
        </section>
    );
};

export default Habits;
