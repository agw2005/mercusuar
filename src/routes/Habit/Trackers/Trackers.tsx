import DatePicker from "#/components/DatePicker.tsx";
import { selectedDate } from "#view/Habit/selectedDate.ts";
import { trackerRows } from "#view/Habit/Trackers/TrackerRows.ts";
import NewTrackerForm from "#view/Habit/Trackers/NewTrackerForm.tsx";
import TrackersTable from "#view/Habit/Trackers/TrackersTable.tsx";

const Trackers = () => {
    return (
        <section>
            <h2>Trackers</h2>
            <DatePicker signal={selectedDate} />
            {trackerRows.value.length > 0
                ? <TrackersTable />
                : <h3>No logged habits for this month.</h3>}
            <NewTrackerForm />
        </section>
    );
};

export default Trackers;
