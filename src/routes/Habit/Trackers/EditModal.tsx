import { RefObject } from "preact";
import { closeModalOutsideBox } from "#/libs/closeModalOutsideBox.ts";
import { Signal, useComputed, useSignal } from "@preact/signals";
import { trackersAtMonth } from "#/libs/store/trackers.ts";
import type { Habits, Trackers } from "#/types.d.ts";
import { allHabits } from "#/libs/store/habits.ts";
import handleSubmit from "#view/Habit/handleSubmit.ts";
import { useRef } from "preact/hooks";

interface EditModalProps {
  modalRef: RefObject<HTMLDialogElement>;
  onClose?: () => void;
  trackerId: Signal<number | null>;
}

const EditModal = ({ modalRef, onClose, trackerId }: EditModalProps) => {
  const form = useRef<HTMLFormElement>(null);

  const newHabit = useSignal<Habits | null>(null);

  const tracker = useComputed<Trackers | null>(() =>
    trackersAtMonth.value.find((t) => t.id === trackerId.value) ?? null
  );

  const initialHabit = useComputed<Habits | null>(() =>
    allHabits.value.find((h) => h.id === tracker.value?.habit_id) ?? null
  );

  const activeHabit = useComputed<Habits | null>(() =>
    newHabit.value ?? initialHabit.value
  );

  return (
    <dialog
      ref={modalRef}
      onClose={() => {
        trackerId.value = null;
        newHabit.value = null;
        form.current?.reset();
        onClose ? onClose() : () => void 0;
      }}
      onClick={(e) => closeModalOutsideBox(e, modalRef)}
    >
      {tracker.value && activeHabit.value && (
        <form
          key={tracker.value.id}
          data-form-type="edit_tracker"
          onSubmit={async (...e) => {
            await handleSubmit(...e);
            modalRef.current?.close();
          }}
          ref={form}
        >
          <input
            type="hidden"
            name="edit_tracker_initial_description"
            value={tracker.value.description ?? ""}
          />
          <input
            type="hidden"
            name="edit_tracker_initial_habit_id"
            value={initialHabit.value?.id}
          />
          <input
            type="hidden"
            name="edit_tracker_initial_quantity"
            value={tracker.value.quantity ?? ""}
          />

          <label htmlFor="edit_tracker_id_element">
            ID
            <input
              type="number"
              name="edit_tracker_id"
              id="edit_tracker_id_element"
              value={tracker.value.id}
              readOnly
            />
          </label>

          <label htmlFor="edit_tracker_description_element">
            Description
            <textarea
              name="edit_tracker_description"
              id="edit_tracker_description_element"
              defaultValue={tracker.value.description ?? ""}
              placeholder={tracker.value.description ?? ""}
            />
          </label>

          <label htmlFor="edit_tracker_habit_id_element">
            Action
            <select
              name="edit_tracker_habit_id"
              id="edit_tracker_habit_id_element"
              value={activeHabit.value.id}
              onChange={(e) => {
                const habitId = Number(e.currentTarget.value);
                newHabit.value = allHabits.value.find((h) =>
                  h.id === habitId
                ) ??
                  null;
              }}
              required
            >
              {allHabits.value
                .filter((h) => !h.archived)
                .map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.stackable ? `(${h.quantity} ${h.metric}) ` : ""}
                    {h.name}
                  </option>
                ))}
            </select>
          </label>

          {activeHabit.value.stackable && (
            <label htmlFor="edit_tracker_quantity_element">
              Quantity
              <input
                type="number"
                name="edit_tracker_quantity"
                id="edit_tracker_quantity_element"
                defaultValue={Number(tracker.value.quantity) ||
                  0}
                min={0.001}
                step="any"
                required
              />
            </label>
          )}

          <button
            type="button"
            onClick={() => modalRef.current?.close()}
          >
            Cancel
          </button>
          <button
            type="submit"
            name="edit_tracker_action"
            value="save"
          >
            Save
          </button>
          <button
            type="submit"
            name="edit_tracker_action"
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
