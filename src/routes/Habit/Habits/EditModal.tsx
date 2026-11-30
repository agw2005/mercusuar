import { RefObject } from "preact";
import { closeModalOutsideBox } from "#/libs/closeModalOutsideBox.ts";
import { Signal } from "@preact/signals";
import type { Habits } from "#/types.d.ts";
import handleSubmit from "#view/Habit/handleSubmit.ts";
import { useRef } from "preact/hooks";

interface EditModalProps {
    modalRef: RefObject<HTMLDialogElement>;
    onClose?: () => void;
    habit: Signal<Habits | null>;
}

const EditModal = ({ modalRef, onClose, habit }: EditModalProps) => {
    const form = useRef<HTMLFormElement>(null);

    return (
        <dialog
            ref={modalRef}
            onClose={() => {
                habit.value = null;
                form.current?.reset();
                onClose ? onClose() : () => void 0;
            }}
            onClick={(e) => closeModalOutsideBox(e, modalRef)}
        >
            {habit.value && (
                <form
                    key={habit.value.id}
                    data-form-type="edit_habit"
                    onSubmit={async (...e) => {
                        await handleSubmit(...e);
                        modalRef.current?.close();
                    }}
                    ref={form}
                >
                    <input
                        type="hidden"
                        name="edit_habit_id"
                        value={habit.value.id}
                    />
                    <input
                        type="hidden"
                        name="edit_habit_initial_name"
                        value={habit.value.name}
                    />
                    <input
                        type="hidden"
                        name="edit_habit_initial_output"
                        value={habit.value.output}
                    />

                    <label htmlFor="edit_habit_new_name_element">
                        Name
                        <input
                            type="text"
                            name="edit_habit_new_name"
                            id="edit_habit_new_name_element"
                            defaultValue={habit.value.name}
                            placeholder={habit.value.name}
                            required
                        />
                    </label>

                    <label htmlFor="edit_habit_new_output_element">
                        Weight
                        <input
                            type="number"
                            step="any"
                            min={0.001}
                            name="edit_habit_new_output"
                            id="edit_habit_new_output_element"
                            defaultValue={habit.value.output}
                            placeholder={habit.value.output.toString()}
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
                        name="edit_habit_action"
                        value="save"
                    >
                        Save
                    </button>
                    <button
                        type="submit"
                        name="edit_habit_action"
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
