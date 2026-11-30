import GenericForm from "#/components/GenericForm.tsx";
import handleSubmit from "#view/Health/handleSubmit.ts";
import { allExercises } from "#/libs/store/exercises.ts";
import { flipActive } from "./flipActive";

const Exercises = () => {
    return (
        <section>
            <h2>Exercises</h2>

            {(allExercises.value && allExercises.value.length > 0)
                ? (
                    <table>
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Name</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allExercises.value
                                ?.filter((e) => !e.archived)
                                .map((e) => {
                                    return (
                                        <tr key={e.id}>
                                            <td>
                                                <button
                                                    type="submit"
                                                    onClick={() =>
                                                        flipActive(e.id)}
                                                >
                                                    {e.active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </button>
                                            </td>
                                            <td>{e.name}</td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                )
                : <h3>There is no exercise yet.</h3>}

            <GenericForm
                options={{
                    formName: `exercise`,
                    onSubmit: handleSubmit,
                }}
            >
                <label htmlFor="exercise_name_element">
                    Name
                    <input
                        required
                        type="text"
                        name="exercise_name"
                        id="exercise_name_element"
                    />
                </label>
            </GenericForm>
        </section>
    );
};

export default Exercises;
