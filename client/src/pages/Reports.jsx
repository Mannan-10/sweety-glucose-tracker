import { BarChart3 } from "lucide-react";

const Reports = () => {
    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-3xl font-bold">
                    Reports
                </h1>

                <p className="text-slate-500 mt-2">
                    Analyze your glucose reading history.
                </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">

                <BarChart3
                    size={48}
                    className="mx-auto text-emerald-600 mb-4"
                />

                <h2 className="text-xl font-semibold">
                    Reports
                </h2>

                <p className="text-slate-500 mt-2">
                    Daily and monthly reports will be available here.
                </p>

            </div>

        </div>
    );
};

export default Reports;