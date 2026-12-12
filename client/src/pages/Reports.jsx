import { useState, useEffect } from "react";

import {
    TrendingUp,
    TrendingDown,
    Activity,
    ClipboardList,
    CalendarDays,
    CalendarRange,
    BarChart3,
    LoaderCircle,
    RefreshCw
} from "lucide-react";

import {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport
} from "../api/reportApi";

import {
    getToday,
    formatDate,
    getErrorMessage
} from "../utils/constants";

import StatCard from "../components/StatCard";
import ReadingTable from "../components/ReadingTable";
import GlucoseChart from "../components/GlucoseChart";


const REPORT_TYPES = [
    {
        value: "daily",
        label: "Daily",
        description: "Readings recorded on the selected date.",
        fetchReport: getDailyReport
    },
    {
        value: "month-to-date",
        label: "Month-to-date",
        description: "Readings from the first day of the selected month to the selected date.",
        fetchReport: getMonthToDateReport
    },
    {
        value: "monthly",
        label: "Previous month",
        description: "All readings recorded during the previous calendar month.",
        fetchReport: getMonthlyReport
    }
];


const Reports = () => {

    const [reportType, setReportType] = useState("daily");
    const [date, setDate] = useState(getToday);

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [refreshKey, setRefreshKey] = useState(0);

    const selectedType = REPORT_TYPES.find(
        item => item.value === reportType
    );


    // Fetch report whenever type or date changes
    useEffect(() => {

        let active = true;

        const fetchReport = async () => {

            setLoading(true);
            setError("");
            setReport(null);

            try {

                const data = await selectedType.fetchReport(date);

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

    }, [selectedType, date, refreshKey]);


    const handleRefresh = () => {
        setRefreshKey(previous => previous + 1);
    };


    const stats = report?.statistics;
    const readings = report?.readings || [];


    return (
        <div className="space-y-6">

            {/* Page heading */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl md:text-3xl font-bold">
                        Glucose Reports
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Analyze your glucose measurements over time.
                    </p>

                </div>

                <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="flex items-center gap-2 border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />

                    Refresh
                </button>

            </div>


            {/* Report selection */}

            <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">

                <div className="flex items-center gap-2">

                    <BarChart3
                        size={20}
                        className="text-emerald-600"
                    />

                    <h2 className="font-semibold">
                        Report type
                    </h2>

                </div>


                <div
                    role="group"
                    aria-label="Select report type"
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-100 rounded-xl p-2"
                >

                    {REPORT_TYPES.map(item => (

                        <button
                            key={item.value}
                            type="button"
                            aria-pressed={reportType === item.value}
                            onClick={() => setReportType(item.value)}
                            className={`
                                rounded-lg px-4 py-3
                                text-sm font-medium transition-colors

                                ${reportType === item.value
                                    ? "bg-emerald-600 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-white"}
                            `}
                        >
                            {item.label}
                        </button>

                    ))}

                </div>


                <p className="text-sm text-slate-500">
                    {selectedType.description}
                </p>


                {/* Date selection */}

                <div className="flex flex-wrap items-end gap-4">

                    <div>

                        <label
                            htmlFor="report-date"
                            className="block text-sm font-medium mb-2"
                        >
                            Selected date
                        </label>

                        <input
                            id="report-date"
                            type="date"
                            value={date}
                            max={getToday()}
                            onChange={e =>
                                setDate(e.target.value || getToday())
                            }
                            className="border border-slate-300 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
                        />

                    </div>

                    <button
                        onClick={() => setDate(getToday())}
                        className="border border-slate-300 rounded-lg px-4 py-2 text-sm hover:bg-slate-50"
                    >
                        Today
                    </button>

                </div>

            </section>


            {/* Error state */}

            {error && (

                <div
                    role="alert"
                    className="bg-red-50 text-red-700 rounded-lg p-4 text-sm"
                >

                    <p>{error}</p>

                    <button
                        onClick={handleRefresh}
                        className="font-semibold underline mt-2"
                    >
                        Try again
                    </button>

                </div>

            )}


            {/* Loading state */}

            {loading ? (

                <div
                    role="status"
                    className="flex flex-col items-center justify-center py-20 gap-3"
                >

                    <LoaderCircle
                        size={32}
                        className="animate-spin text-emerald-600"
                    />

                    <p className="text-sm text-slate-500">
                        Generating report...
                    </p>

                </div>

            ) : report && (

                <>

                    {/* Report date range */}

                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-center gap-3">

                        <CalendarRange
                            size={22}
                            className="text-emerald-600 shrink-0"
                        />

                        <div>

                            <p className="text-xs font-medium text-emerald-700">
                                Report period
                            </p>

                            <p className="text-sm font-semibold text-emerald-900 mt-1">

                                {report.dateRange.startDate ===
                                    report.dateRange.endDate

                                    ? formatDate(
                                        report.dateRange.startDate
                                    )

                                    : `${formatDate(
                                        report.dateRange.startDate
                                    )} – ${formatDate(
                                        report.dateRange.endDate
                                    )}`}

                            </p>

                        </div>

                    </div>


                    {/* Statistics cards */}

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
                            value={stats.count}
                            unit="Recorded measurements"
                            icon={ClipboardList}
                            color="purple"
                        />

                    </div>


                    {/* Empty report */}

                    {report.isEmpty ? (

                        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">

                            <CalendarDays
                                size={48}
                                className="mx-auto text-slate-300 mb-4"
                            />

                            <h2 className="text-lg font-semibold">
                                No readings available
                            </h2>

                            <p className="text-sm text-slate-500 mt-2">
                                {report.message}
                            </p>

                            <p className="text-sm text-slate-500 mt-1">
                                Select another date or add glucose readings.
                            </p>

                        </div>

                    ) : report.type === "daily" ? (

                        <>

                            {/* Daily glucose chart */}

                            <GlucoseChart
                                readings={readings}
                            />


                            {/* Individual daily readings */}

                            <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                                <div className="p-5 border-b border-slate-100">

                                    <h2 className="text-lg font-semibold">
                                        Daily readings
                                    </h2>

                                    <p className="text-sm text-slate-500 mt-1">
                                        Individual glucose measurements by time slot.
                                    </p>

                                </div>

                                <ReadingTable
                                    readings={readings}
                                    showDate={false}
                                />

                            </section>

                        </>

                    ) : (

                        /* Monthly summary */

                        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                            <div className="flex items-center gap-3 mb-5">

                                <div className="bg-emerald-50 text-emerald-600 rounded-lg p-3">
                                    <BarChart3 size={24} />
                                </div>

                                <div>

                                    <h2 className="text-lg font-semibold">
                                        Period summary
                                    </h2>

                                    <p className="text-sm text-slate-500">
                                        Overview of recorded measurements.
                                    </p>

                                </div>

                            </div>

                            <div className="divide-y divide-slate-100">

                                <div className="flex justify-between gap-3 py-4 text-sm">

                                    <span className="text-slate-500">
                                        Report type
                                    </span>

                                    <span className="font-medium">
                                        {selectedType.label}
                                    </span>

                                </div>

                                <div className="flex justify-between gap-3 py-4 text-sm">

                                    <span className="text-slate-500">
                                        Start date
                                    </span>

                                    <span className="font-medium">
                                        {formatDate(report.dateRange.startDate)}
                                    </span>

                                </div>

                                <div className="flex justify-between gap-3 py-4 text-sm">

                                    <span className="text-slate-500">
                                        End date
                                    </span>

                                    <span className="font-medium">
                                        {formatDate(report.dateRange.endDate)}
                                    </span>

                                </div>

                                <div className="flex justify-between gap-3 py-4 text-sm">

                                    <span className="text-slate-500">
                                        Total readings
                                    </span>

                                    <span className="font-medium">
                                        {stats.count}
                                    </span>

                                </div>

                                <div className="flex justify-between gap-3 py-4 text-sm">

                                    <span className="text-slate-500">
                                        Average glucose
                                    </span>

                                    <span className="font-medium">
                                        {stats.average.toFixed(1)} mg/dl
                                    </span>

                                </div>

                            </div>

                        </section>

                    )}

                </>

            )}


            <p className="text-xs text-slate-400 text-center py-3">
                Sweety is a glucose tracking tool and does not provide medical diagnosis or treatment recommendations.
            </p>

        </div>
    );
};

export default Reports;