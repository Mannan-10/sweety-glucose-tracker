export const notFound = (req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found.",
    });
};

export const errorHandler = (err, req, res, next) => {
    console.error(err);

    const statusCode = res.statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500 ? "Internal server error." : err.message
    });
};