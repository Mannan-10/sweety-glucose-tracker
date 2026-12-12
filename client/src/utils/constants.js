export const TIME_SLOTS = [
    {
        value: "MORNING",
        label: "Morning (fasting)"
    },
    {
        value: "AFTER_BREAKFAST",
        label: "After breakfast"
    },
    {
        value: "AFTER_LUNCH",
        label: "After lunch"
    },
    {
        value: "AFTER_DINNER",
        label: "After dinner"
    }
];

export const SLOT_LABELS = Object.fromEntries(
    TIME_SLOTS.map(slot => [
        slot.value,
        slot.label
    ])
);

export const MIN_GLUCOSE = 40;
export const MAX_GLUCOSE = 600;

export const getToday = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const getPart = (type) =>
        parts.find(part => part.type === type).value;

    return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
};

export const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
};

export const getErrorMessage = (error) => {
    return error.response?.data?.message
        || "Something went wrong. Please try again.";
};