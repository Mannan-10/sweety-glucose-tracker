import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
    Plus,
    TrendingUp,
    TrendingDown,
    Activity,
    ClipboardList,
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getDailyReport } from "../api/reportApi";
import { deleteReading } from "../api/readingApi";

import {
    getToday,
    getErrorMessage
} from "../utils/constants";

import StatCard from "../components/StatCard";
import ReadingForm from "../components/ReadingForm";
import ReadingTable from "../components/ReadingTable";
import GlucoseChart from "../components/GlucoseChart";

const Dashboard = () => {

    const { user } = useAuth();

    const [date, setDate] = useState(getToday);
    const [report, setReport] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [editingReading, setEditingReading] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;

        const fetchReport = async () => {
            setLoading(true);
            setError("");
            setReport(null);

            try {
                const data = await getDailyReport(date);

                if (active) {
                    setReport(data.report);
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

        fetchReport();

        return () => {
            active = false;
        };

    }, [date, refreshKey]);

    const refreshDashboard = () => {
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
        setDate(savedDate);
        refreshDashboard();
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
            refreshDashboard();

        } catch (error) {
            setError(getErrorMessage(error));

        } finally {
            setDeletingId(null);
        }
    };

    const stats = report?.statistics;
    const readings = report?.readings || [];

    return (
        <div className="space-y-6">

            {/* Page heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-2xl md:text-3xl font-bold">
                        Welcome, {user?.name?.split(" ")[0]}
                    </h1>

                    <p className="text-slate-500 text-sm mt-2">
                        Monitor and manage your glucose readings.
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-lg flex items-center gap-2 font-medium"
                >
                    <Plus size={20} />
                    Add reading
                </button>

            </div>

            {/* Feedback messages */}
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

            {/* Date filter */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <h2 className="text-lg font-semibold">
                    Daily overview
                </h2>

                <input
                    type="date"
                    aria-label="Select dashboard date"
                    value={date}
                    max={getToday()}
                    onChange={e => {
                        setDate(e.target.value || getToday());
                        setSuccess("");
                    }}
                    className="bg-white border border-slate-300 rounded-lg px-4 py-2"
                />

            </div>

            {loading ? (

                <div className="flex justify-center py-20">
                    <LoaderCircle
                        size={32}
                        className="animate-spin text-emerald-600"
                    />
                </div>

            ) : report ? (

                <>
                    {/* Statistics */}
                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

                        <StatCard
                            title="Highest reading"
                            value={stats.highest}
                            unit="mg/dl"
                            icon={TrendingUp}
                            color="orange"
                        />

                        <StatCard
                            title="Lowest reading"
                            value={stats.lowest}
                            unit="mg/dl"
                            icon={TrendingDown}
                            color="blue"
                        />

                        <StatCard
                            title="Average reading"
                            value={stats.average?.toFixed(1)}
                            unit="mg/dl"
                            icon={Activity}
                            color="emerald"
                        />

                        <StatCard
                            title="Total readings"
                            value={`${stats.count}/4`}
                            unit="Daily readings"
                            icon={ClipboardList}
                            color="purple"
                        />

                    </div>

                    {/* Chart */}
                    <GlucoseChart readings={readings} />

                    {/* Daily readings */}
                    <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

                        <div className="p-5 flex items-center justify-between">

                            <h2 className="text-lg font-semibold">
                                Daily readings
                            </h2>

                            <Link
                                to="/readings"
                                className="text-sm text-emerald-600 font-medium hover:underline"
                            >
                                View all
                            </Link>

                        </div>

                        <ReadingTable
                            readings={readings}
                            showDate={false}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            deletingId={deletingId}
                        />

                    </section>

                </>

            ) : (

                <button
                    onClick={refreshDashboard}
                    className="text-emerald-700 font-medium underline"
                >
                    Retry loading dashboard
                </button>

            )}

            {formOpen && (
                <ReadingForm
                    reading={editingReading}
                    initialDate={date}
                    onClose={() => setFormOpen(false)}
                    onSuccess={handleFormSuccess}
                />
            )}

        </div>
    );
};

export default Dashboard;