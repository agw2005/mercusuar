import GenericForm from "#/components/GenericForm.tsx";
import handleSubmit from "#view/Health/handleSubmit.ts";
import DatePicker from "#/components/DatePicker.tsx";
import { selectedDate } from "#view/Health/selectedDate.ts";
import EntryTable from "./EntryTable";
import { ISOToDateTimeInput } from "../../../libs/ISOToDateTimeInput";
import { entriesAtMonth } from "../../../libs/store/entries";
import { allExercises } from "../../../libs/store/exercises";

const Entries = () => {
    return (
        <section>
            <h2>Entries</h2>
            <DatePicker signal={selectedDate} />
            {(entriesAtMonth.value && entriesAtMonth.value.length > 0)
                ? <EntryTable />
                : <h3>No entries at this time.</h3>}
            <GenericForm
                options={{
                    formName: `entry`,
                    onSubmit: handleSubmit,
                }}
            >
                <label htmlFor="entry_date_element">
                    Date
                    <input
                        required
                        step="1"
                        type="datetime-local"
                        name="entry_date"
                        id="entry_date_element"
                        defaultValue={ISOToDateTimeInput(new Date())}
                    />
                </label>

                <label htmlFor="entry_exercise_element">
                    Exercise
                    <select
                        name="entry_exercise"
                        id="entry_exercise_element"
                        required
                    >
                        {allExercises.value?.map((ex) => (
                            <option key={ex.id} value={ex.id}>
                                {ex.name}
                            </option>
                        ))}
                    </select>
                </label>

                <fieldset>
                    <legend>Resistance</legend>

                    <label htmlFor="entry_kilogram_element">
                        Kg
                        <input
                            type="number"
                            step="any"
                            min={0.001}
                            name="entry_kilogram"
                            id="entry_kilogram_element"
                        />
                    </label>
                    <label htmlFor="entry_bar_element">
                        Bar
                        <input
                            type="number"
                            step="any"
                            min={0.001}
                            name="entry_bar"
                            id="entry_bar_element"
                        />
                    </label>
                </fieldset>

                <fieldset>
                    <legend>Volume</legend>
                    <label htmlFor="entry_reps_element">
                        Reps
                        <input
                            type="number"
                            min={1}
                            name="entry_reps"
                            id="entry_reps_element"
                        />
                    </label>
                    <label htmlFor="entry_seconds_element">
                        Seconds
                        <input
                            type="number"
                            min={1}
                            name="entry_seconds"
                            id="entry_seconds_element"
                        />
                    </label>
                    <label htmlFor="entry_meters_element">
                        Meters
                        <input
                            type="number"
                            step="any"
                            min={0.001}
                            name="entry_meters"
                            id="entry_meters_element"
                        />
                    </label>
                </fieldset>

                <label htmlFor="entry_rpe_element">
                    RPE
                    <input
                        required
                        type="number"
                        step={0.1}
                        min={0.1}
                        max={10.0}
                        name="entry_rpe"
                        id="entry_rpe_element"
                    />
                </label>
            </GenericForm>
        </section>
    );
};

export default Entries;
