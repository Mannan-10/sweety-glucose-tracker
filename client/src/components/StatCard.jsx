const StatCard = ({
    title,
    value,
    unit,
    icon: Icon,
    color = "emerald"
}) => {

    const colors = {
        emerald: "bg-emerald-50 text-emerald-600",
        orange: "bg-orange-50 text-orange-600",
        blue: "bg-blue-50 text-blue-600",
        purple: "bg-purple-50 text-purple-600"
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

            <div className="flex items-center justify-between mb-4">

                <p className="text-sm font-medium text-slate-500">
                    {title}
                </p>

                {Icon && (
                    <div className={`p-2 rounded-lg ${colors[color]}`}>
                        <Icon size={20} />
                    </div>
                )}

            </div>

            <h2 className="text-3xl font-bold text-slate-800">
                {value ?? "—"}
            </h2>

            <p className="text-xs text-slate-400 mt-2">
                {unit}
            </p>

        </div>
    );
};

export default StatCard;