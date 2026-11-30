import GenericForm from "#/components/GenericForm.tsx";
import handleSubmit from "#view/Health/handleSubmit.ts";
import { allExercises } from "#/libs/store/exercises.ts";
import { flipActive } from "./flipActive";
import { useRef } from "preact/hooks";
import { useSignal } from "@preact/signals";
import type { Exercises } from "../../../types";
import EditModal from "./EditModal";

const Exercises = () => {
    const modal = useRef<HTMLDialogElement>(null);
    const modalExercise = useSignal<Exercises | null>(null);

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
                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        modalExercise.value = e;
                                                        modal.current
                                                            ?.showModal();
                                                    }}
                                                >
                                                    &#9998;
                                                </button>
                                                {e.name}
                                            </td>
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

            <EditModal modalRef={modal} exercise={modalExercise} />
        </section>
    );
};

export default Exercises;
