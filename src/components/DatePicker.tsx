import { offsetMonthYear } from "#/libs/offsetMonthYear.ts";
import type { Signal } from "@preact/signals";

interface DatePickerProps {
    signal: Signal<string>;
}

const DatePicker = ({ signal }: DatePickerProps) => {
    return (
        <>
            <button
                type="button"
                onClick={() => {
                    signal.value = offsetMonthYear.decrement(
                        signal.value,
                    );
                }}
            >
                &#8592;
            </button>
            <input
                type="month"
                name="month-picker"
                id="month-picker-element"
                value={signal.value}
                onChange={(e) => {
                    signal.value = e.currentTarget.value;
                }}
            />
            <button
                type="button"
                onClick={() => {
                    signal.value = offsetMonthYear.increment(
                        signal.value,
                    );
                }}
            >
                &#8594;
            </button>
        </>
    );
};

export default DatePicker;
