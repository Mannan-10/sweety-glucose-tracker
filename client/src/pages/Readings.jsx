import { useState, useEffect } from "react";

import {
    Plus,
    LoaderCircle,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import {
    getReadings,
    deleteReading
} from "../api/readingApi";

import {
    getToday,
    getErrorMessage
} from "../utils/constants";

import ReadingForm from "../components/ReadingForm";
import ReadingTable from "../components/ReadingTable";

const PAGE_SIZE = 10;

const Readings = () => {

    const [readings, setReadings] = useState([]);
    const [filterDate, setFilterDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [editingReading, setEditingReading] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const [page, setPage] = useState(1);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {

        let active = true;

        const fetchReadings = async () => {
            setLoading(true);
            setError("");
            setReadings([]);

            try {
                const data = await getReadings(filterDate);

                if (active) {
                    setReadings(data.readings);
                }

            } catch (error) {
                if (active) {
                    setError(getErrorMessage(error));
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchReadings();

        return () => {
            active = false;
        };

    }, [filterDate, refreshKey]);

    const refreshReadings = () => {
        setRefreshKey(previous => previous + 1);
    };

    const handleAdd = () => {
        setEditingReading(null);
        setSuccess("");
        setFormOpen(true);
    };

    const handleEdit = (reading) => {
        setEditingReading(reading);
        setSuccess("");
        setFormOpen(true);
    };

    const handleFormSuccess = (message, savedDate) => {
        setFormOpen(false);
        setEditingReading(null);
        setSuccess(message);
        setPage(1);

        if (filterDate) {
            setFilterDate(savedDate);
        }

        refreshReadings();
    };

    const handleDelete = async (reading) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this reading?"
        );

        if (!confirmed) return;

        setDeletingId(reading.id);
        setError("");
        setSuccess("");

        try {
            const data = await deleteReading(reading.id);

            setSuccess(data.message);
            refreshReadings();

        } catch (error) {
            setError(getErrorMessage(error));

        } finally {
            setDeletingId(null);
        }
    };

    // Pagination calculations
    const totalPages = Math.max(
        1,
        Math.ceil(readings.length / PAGE_SIZE)
    );

    const currentPage = Math.min(page, totalPages);

    const startIndex = (currentPage - 1) * PAGE_SIZE;

    const visibleReadings = readings.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-2xl md:text-3xl font-bold">
                        My Readings
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        View and manage your glucose reading history.
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-3 flex items-center gap-2 font-medium"
                >
                    <Plus size={20} />
                    Add reading
                </button>

            </div>

            {success && (
                <div
                    role="status"
                    className="bg-emerald-50 text-emerald-700 p-4 rounded-lg text-sm"
                >
                    {success}
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="bg-red-50 text-red-700 p-4 rounded-lg text-sm"
                >
                    {error}
                </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-end gap-4">

                <div>
                    <label
                        htmlFor="filter-date"
                        className="block text-sm font-medium mb-2"
                    >
                        Filter by date
                    </label>

                    <input
                        id="filter-date"
                        type="date"
                        value={filterDate}
                        max={getToday()}
                        onChange={e => {
                            setFilterDate(e.target.value);
                            setPage(1);
                            setSuccess("");
                        }}
                        className="border border-slate-300 rounded-lg px-4 py-2"
                    />
                </div>

                <button
                    onClick={() => {
                        setFilterDate("");
                        setPage(1);
                        setSuccess("");
                    }}
                    className="border border-slate-300 hover:bg-slate-50 rounded-lg px-4 py-2 text-sm"
                >
                    Clear filter
                </button>

            </div>

            {/* Readings table */}
            <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

                <div className="p-5 flex items-center justify-between">

                    <h2 className="font-semibold text-lg">
                        Reading history
                    </h2>

                    {!loading && (
                        <span className="text-sm text-slate-500">
                            {readings.length} readings
                        </span>
                    )}

                </div>

                {loading ? (

                    <div className="flex justify-center py-16">
                        <LoaderCircle
                            size={30}
                            className="animate-spin text-emerald-600"
                        />
                    </div>

                ) : (

                    <ReadingTable
                        readings={visibleReadings}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        deletingId={deletingId}
                    />

                )}

                {/* Pagination */}
                {!loading && readings.length > 0 && (

                    <div className="border-t border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">

                        <p className="text-sm text-slate-500">
                            Showing {startIndex + 1}–
                            {Math.min(
                                startIndex + PAGE_SIZE,
                                readings.length
                            )} of {readings.length}
                        </p>

                        <div className="flex items-center gap-3">

                            <button
                                disabled={currentPage === 1}
                                onClick={() => setPage(currentPage - 1)}
                                aria-label="Previous page"
                                className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <span className="text-sm">
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setPage(currentPage + 1)}
                                aria-label="Next page"
                                className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50"
                            >
                                <ChevronRight size={18} />
                            </button>

                        </div>

                    </div>

                )}

            </section>

            {formOpen && (
                <ReadingForm
                    reading={editingReading}
                    initialDate={filterDate || getToday()}
                    onClose={() => setFormOpen(false)}
                    onSuccess={handleFormSuccess}
                />
            )}

        </div>
    );
};

export default Readings;