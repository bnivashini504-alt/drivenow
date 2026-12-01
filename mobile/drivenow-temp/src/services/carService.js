
import API_BASE_URL from "../config/api";

export const getAllCars = async () => {
    const response = await fetch(`${API_BASE_URL}/cars`);

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load cars");
    }

    return data.cars || [];
};
