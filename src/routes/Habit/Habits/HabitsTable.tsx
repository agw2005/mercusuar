import { allHabits } from "#/libs/store/habits.ts";
import { trackersAtMonth, weeklyHabitTotals } from "#/libs/store/trackers.ts";
import { mean, median, total } from "#view/Habit/Habits/statistics.ts";

const HabitsTable = () => {
    return (
        <table>
            <thead>
                <tr>
                    <th rowSpan={2}>Habit</th>
                    <th rowSpan={2}>Output</th>
                    <th colSpan={3}>This month</th>
                    <th rowSpan={2}>This week total</th>
                </tr>
                <tr>
                    <th>Total</th>
                    <th>Mean</th>
                    <th>Median</th>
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
                            <tr key={h.id}>
                                <td>
                                    {h.stackable
                                        ? `(${h.metric} ${h.quantity})`
                                        : ``} {h.name}
                                </td>
                                <td>{h.output}</td>
                                <td>{total(trackersAtMonth.value, h.id)}</td>
                                <td>{mean(trackersAtMonth.value, h.id)}</td>
                                <td>{median(trackersAtMonth.value, h.id)}</td>
                                <td>{weeklyHabitTotals.value[h.id] ?? 0}</td>
                            </tr>
                        );
                    })}
            </tbody>
        </table>
    );
};

export default HabitsTable;
