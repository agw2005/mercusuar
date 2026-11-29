import { ISOToDateMonth } from "#/libs/ISOToDateMonth.ts";
import { selectedMonthRange } from "#view/Habit/selectedDate.ts";
import { trackerRows } from "#view/Habit/Trackers/TrackerRows.ts";

const STARTING_CREDIT = 25;

const TrackersTable = () => {
    return (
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
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

export default TrackersTable;
