import { allHabits } from "#/libs/store/habits.ts";
import { selectedDate } from "../selectedDate";

const HabitsTable = () => {
    return (
        <table>
            <thead>
                <tr>
                    <th rowSpan={2}>Habit</th>
                    <th rowSpan={2}>Output</th>
                    <th colSpan={4}>In {selectedDate}</th>
                </tr>
                <tr>
                    <th>Total</th>
                    <th>Mean</th>
                    <th>Median</th>
                    <th>This week total</th>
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
                            </tr>
                        );
                    })}
            </tbody>
        </table>
    );
};

export default HabitsTable;
