import { allHabits } from "#/libs/store/habits.ts";

const HabitsTable = () => {
    return (
        <table>
            <thead>
                <tr>
                    <th>Habit</th>
                    <th>Output</th>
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
