import {
    Pencil,
    Trash2,
    ClipboardList
} from "lucide-react";

import {
    SLOT_LABELS,
    formatDate
} from "../utils/constants";

const ReadingTable = ({
    readings = [],
    onEdit,
    onDelete,
    showDate = true,
    deletingId = null
}) => {

    const showActions = Boolean(onEdit || onDelete);

    if (readings.length === 0) {
        return (
            <div className="text-center py-12 px-4">

                <ClipboardList
                    size={44}
                    className="mx-auto text-slate-300 mb-4"
                />

                <h3 className="font-semibold text-slate-700">
                    No readings found
                </h3>

                <p className="text-sm text-slate-500 mt-2">
                    Add a glucose reading to start tracking your progress.
                </p>

            </div>
        );
    }

    return (
        <div className="overflow-x-auto">

            <table className="w-full text-sm text-left whitespace-nowrap">

                <thead className="bg-slate-50 text-slate-500">

                    <tr>
                        {showDate && (
                            <th className="px-5 py-4 font-medium">
                                Date
                            </th>
                        )}

                        <th className="px-5 py-4 font-medium">
                            Time slot
                        </th>

                        <th className="px-5 py-4 font-medium">
                            Glucose value
                        </th>

                        {showActions && (
                            <th className="px-5 py-4 font-medium text-right">
                                Actions
                            </th>
                        )}
                    </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                    {readings.map(reading => (
                        <tr
                            key={reading.id}
                            className="hover:bg-slate-50"
                        >

                            {showDate && (
                                <td className="px-5 py-4">
                                    {formatDate(reading.date)}
                                </td>
                            )}

                            <td className="px-5 py-4">

                                <span className="bg-slate-100 text-slate-700 rounded-full px-3 py-1 text-xs font-medium">
                                    {SLOT_LABELS[reading.slot]}
                                </span>

                            </td>

                            <td className="px-5 py-4">

                                <span className="font-semibold text-slate-800">
                                    {reading.value}
                                </span>

                                <span className="text-xs text-slate-500 ml-1">
                                    mg/dl
                                </span>

                            </td>

                            {showActions && (
                                <td className="px-5 py-4">

                                    <div className="flex items-center justify-end gap-2">

                                        {onEdit && (
                                            <button
                                                onClick={() => onEdit(reading)}
                                                disabled={deletingId === reading.id}
                                                aria-label={`Edit ${SLOT_LABELS[reading.slot]} reading`}
                                                title="Edit reading"
                                                className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                                            >
                                                <Pencil size={17} />
                                            </button>
                                        )}

                                        {onDelete && (
                                            <button
                                                onClick={() => onDelete(reading)}
                                                disabled={deletingId === reading.id}
                                                aria-label={`Delete ${SLOT_LABELS[reading.slot]} reading`}
                                                title="Delete reading"
                                                className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        )}

                                    </div>

                                </td>
                            )}

                        </tr>
                    ))}

                </tbody>

            </table>

        </div>
    );
};

export default ReadingTable;