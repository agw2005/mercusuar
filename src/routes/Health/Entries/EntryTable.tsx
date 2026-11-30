import { ISOToDateMonth } from "../../../libs/ISOToDateMonth";
import { entriesAtMonth } from "../../../libs/store/entries";
import { allExercises } from "../../../libs/store/exercises";

const EntryTable = () => {
    return (
        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Exercise</th>
                    <th>Kg</th>
                    <th>Bar</th>
                    <th>Reps</th>
                    <th>Seconds</th>
                    <th>Meters</th>
                    <th>RPE</th>
                </tr>
            </thead>
            <tbody>
                {entriesAtMonth.value?.map((e) => {
                    return (
                        <tr key={e.id}>
                            <td>{ISOToDateMonth(e.date)}</td>
                            <td>
                                {allExercises.value?.find((ex) =>
                                    ex.id === e.exercise_id
                                )?.name}
                            </td>
                            <td>{e.kilograms}</td>
                            <td>{e.abstract_load}</td>
                            <td>{e.repetitions}</td>
                            <td>{e.seconds}</td>
                            <td>{e.meters}</td>
                            <td>{e.rpe}</td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
};

export default EntryTable;
