import { useState, useEffect } from "react";
import { X, LoaderCircle } from "lucide-react";

import {
    TIME_SLOTS,
    getToday,
    getErrorMessage
} from "../utils/constants";

import {
    createReading,
    updateReading
} from "../api/readingApi";

const ReadingForm = ({
    reading = null,
    initialDate = getToday(),
    onClose,
    onSuccess
}) => {

    const [form, setForm] = useState({
        date: reading?.date?.slice(0, 10) || initialDate,
        slot: reading?.slot || "MORNING",
        value: reading?.value?.toString() || ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const isEditing = Boolean(reading);

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape" && !loading) {
                onClose();
            }
        };

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, [onClose, loading]);

    const handleChange = (e) => {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.date) {
            setError("Please select a date.");
            return;
        }

        if (form.date > getToday()) {
            setError("Date cannot be in the future.");
            return;
        }

        if (form.value.trim() === "") {
            setError("Please enter a glucose value.");
            return;
        }

        const glucoseValue = Number(form.value);

        if (
            !Number.isFinite(glucoseValue) ||
            glucoseValue < 40 ||
            glucoseValue > 600
        ) {
            setError("Value must be between 40 and 600 mg/dl.");
            return;
        }

        if (!Number.isInteger(glucoseValue)) {
            setError("Glucose value must be a whole number.");
            return;
        }

        const payload = {
            date: form.date,
            slot: form.slot,
            value: glucoseValue
        };

        setLoading(true);

        try {
            const response = isEditing
                ? await updateReading(reading.id, payload)
                : await createReading(payload);

            onSuccess(response.message, payload.date);

        } catch (error) {
            setError(getErrorMessage(error));

        } finally {
            setLoading(false);
        }
    };

    const inputClass = `
        w-full border border-slate-300 rounded-lg
        p-3 outline-none focus:ring-2 focus:ring-emerald-500
    `;

    return (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="reading-form-title"
                className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
            >

                <div className="flex justify-between items-center mb-2">

                    <h2
                        id="reading-form-title"
                        className="text-xl font-bold"
                    >
                        {isEditing
                            ? "Edit glucose reading"
                            : "Add glucose reading"}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close reading form"
                        className="text-slate-500 hover:text-slate-800"
                    >
                        <X size={22} />
                    </button>

                </div>

                <p className="text-sm text-slate-500 mb-6">
                    Record your blood glucose measurement.
                </p>

                {error && (
                    <div
                        role="alert"
                        className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-4"
                    >
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                    noValidate
                >

                    <div>
                        <label
                            htmlFor="reading-date"
                            className="block text-sm font-medium mb-2"
                        >
                            Date
                        </label>

                        <input
                            id="reading-date"
                            type="date"
                            name="date"
                            value={form.date}
                            max={getToday()}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="reading-slot"
                            className="block text-sm font-medium mb-2"
                        >
                            Time slot
                        </label>

                        <select
                            id="reading-slot"
                            name="slot"
                            value={form.slot}
                            onChange={handleChange}
                            className={inputClass}
                        >
                            {TIME_SLOTS.map(slot => (
                                <option
                                    key={slot.value}
                                    value={slot.value}
                                >
                                    {slot.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="reading-value"
                            className="block text-sm font-medium mb-2"
                        >
                            Glucose value (mg/dl)
                        </label>

                        <input
                            id="reading-value"
                            type="number"
                            name="value"
                            value={form.value}
                            onChange={handleChange}
                            placeholder="Enter glucose value"
                            min={40}
                            max={600}
                            step={1}
                            className={inputClass}
                            required
                        />

                        <p className="text-xs text-slate-500 mt-2">
                            Enter a whole number between 40 and 600 mg/dl.
                        </p>
                    </div>

                    <div className="flex gap-3 pt-2">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1 border border-slate-300 rounded-lg p-3 font-medium hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg p-3 font-medium flex items-center justify-center gap-2"
                        >
                            {loading && (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            )}

                            {loading
                                ? "Saving..."
                                : isEditing
                                    ? "Update reading"
                                    : "Save reading"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default ReadingForm;