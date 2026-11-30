import { ISOToDateMonth } from "#/libs/ISOToDateMonth.ts";
import { selectedMonthRange } from "#view/Habit/selectedDate.ts";
import { trackerRows } from "#view/Habit/Trackers/TrackerRows.ts";
import { useRef } from "preact/hooks";
import EditModal from "#view/Habit/Trackers/EditModal.tsx";
import { useSignal } from "@preact/signals";

const STARTING_CREDIT = 25;

const TrackersTable = () => {
  const modal = useRef<HTMLDialogElement>(null);
  const modalTrackerId = useSignal<number | null>(null);

  return (
    <>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Action</th>
            <th>Quantity</th>
            <th>Yield</th>
            <th>Credit</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              {ISOToDateMonth(
                selectedMonthRange.value[0],
              )}
            </td>
            <td>Starting Credit</td>
            <td></td>
            <td>{STARTING_CREDIT}</td>
            <td>{STARTING_CREDIT}</td>
            <td></td>
          </tr>
          {trackerRows.value.map((row) => (
            <tr key={row.id}>
              <td>{row.date}</td>
              <td>{row.action}</td>
              <td>{row.quantity ?? ""}</td>
              <td>{row.rowYield}</td>
              <td>{row.credit}</td>
              <td>{row.description ?? ""}</td>
              <td>
                <button
                  type="button"
                  onClick={() => {
                    modalTrackerId.value = row.id;
                    modal.current?.showModal();
                  }}
                >
                  &#9998;
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <EditModal
        modalRef={modal}
        onClose={() => void 0}
        trackerId={modalTrackerId}
      />
    </>
  );
};

export default TrackersTable;
