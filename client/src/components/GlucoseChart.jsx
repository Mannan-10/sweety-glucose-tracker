import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

import { TIME_SLOTS } from "../utils/constants";

const GlucoseChart = ({ readings = [] }) => {

    const shortLabels = {
        MORNING: "Morning",
        AFTER_BREAKFAST: "Breakfast",
        AFTER_LUNCH: "Lunch",
        AFTER_DINNER: "Dinner"
    };

    const chartData = TIME_SLOTS.map(slot => {
        const reading = readings.find(
            item => item.slot === slot.value
        );

        return {
            slot: shortLabels[slot.value],
            value: reading?.value ?? null
        };
    });

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

            <h2 className="text-lg font-semibold mb-1">
                Daily glucose trend
            </h2>

            <p className="text-sm text-slate-500 mb-6">
                Glucose measurements across daily time slots
            </p>

            {readings.length === 0 ? (

                <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                    No readings available to display.
                </div>

            ) : (

                <div className="h-64 w-full min-w-0">

                    <ResponsiveContainer width="100%" height="100%">

                        <LineChart
                            data={chartData}
                            margin={{
                                top: 10,
                                right: 15,
                                left: 0,
                                bottom: 5
                            }}
                        >

                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#e2e8f0"
                            />

                            <XAxis
                                dataKey="slot"
                                tick={{ fontSize: 12 }}
                            />

                            <YAxis
                                domain={[0, "auto"]}
                                tick={{ fontSize: 12 }}
                            />

                            <Tooltip
                                formatter={(value) => [
                                    `${value} mg/dl`,
                                    "Glucose"
                                ]}
                            />

                            <Line
                                type="linear"
                                dataKey="value"
                                stroke="#059669"
                                strokeWidth={3}
                                dot={{ r: 5, fill: "#059669" }}
                                activeDot={{ r: 7 }}
                                connectNulls={false}
                            />

                        </LineChart>

                    </ResponsiveContainer>

                </div>

            )}

        </div>
    );
};

export default GlucoseChart;