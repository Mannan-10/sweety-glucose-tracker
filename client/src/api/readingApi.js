import api from "./axios";

export const getReadings = async (date) => {
    const response = await api.get("/readings", {
        params: date ? { date } : {}
    });

    return response.data;
};

export const getReadingById = async (id) => {
    const response = await api.get(`/readings/${id}`);

    return response.data;
};

export const createReading = async (data) => {
    const response = await api.post(
        "/readings",
        data
    );

    return response.data;
};

export const updateReading = async (id, data) => {
    const response = await api.put(
        `/readings/${id}`,
        data
    );

    return response.data;
};

export const deleteReading = async (id) => {
    const response = await api.delete(
        `/readings/${id}`
    );

    return response.data;
};