import { RefObject } from "preact";
import { Exercises } from "../../../types";
import { Signal } from "@preact/signals";
import { useRef } from "preact/hooks";
import { closeModalOutsideBox } from "../../../libs/closeModalOutsideBox";
import handleSubmit from "../handleSubmit";

interface EditModalProps {
    modalRef: RefObject<HTMLDialogElement>;
    onClose?: (e: Event) => void;
    exercise: Signal<Exercises | null>;
}

const EditModal = ({ modalRef, onClose, exercise }: EditModalProps) => {
    const form = useRef<HTMLFormElement>(null);

    return (
        <dialog
            ref={modalRef}
            onClose={(e) => {
                exercise.value = null;
                form.current?.reset();
                onClose ? onClose(e) : () => void 0;
            }}
            onClick={(e) => closeModalOutsideBox(e, modalRef)}
        >
            {exercise.value && (
                <form
                    key={exercise.value.id}
                    data-form-type="edit_exercise"
                    onSubmit={async (...e) => {
                        await handleSubmit(...e);
                        modalRef.current?.close();
                    }}
                    ref={form}
                >
                    <input
                        type="hidden"
                        name="edit_exercise_id"
                        value={exercise.value.id}
                    />
                    <input
                        type="hidden"
                        name="edit_exercise_initial_name"
                        value={exercise.value.name}
                    />
                    <input
                        type="hidden"
                        name="edit_exercise_initial_color"
                        value={exercise.value.color}
                    />

                    <label htmlFor="edit_exercise_new_name_element">
                        Name
                        <input
                            type="text"
                            name="edit_exercise_new_name"
                            id="edit_exercise_new_name_element"
                            defaultValue={exercise.value.name}
                            placeholder={exercise.value.name}
                            required
                        />
                    </label>

                    <label htmlFor="edit_exercise_new_color_element">
                        Color
                        <input
                            type="color"
                            name="edit_exercise_new_color"
                            id="edit_exercise_new_color_element"
                            defaultValue={exercise.value.color}
                            required
                        />
                    </label>

                    <button
                        type="button"
                        onClick={() => modalRef.current?.close()}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        name="edit_exercise_action"
                        value="save"
                    >
                        Save
                    </button>
                    <button
                        type="submit"
                        name="edit_exercise_action"
                        value="delete"
                        formNoValidate
                    >
                        Delete
                    </button>
                </form>
            )}
        </dialog>
    );
};

export default EditModal;
