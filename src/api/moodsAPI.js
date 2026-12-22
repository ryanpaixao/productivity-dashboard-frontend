import API from "./axiosAPI";

const MOODS_PATH = '/moods';

// The API identifies the user from the login token, so no userId is sent.
export const getMoods = () => API.get(MOODS_PATH);
export const getMoodsDateRange = (startDate, endDate) => API.get(`${MOODS_PATH}/date-range`, { params: { startDate, endDate } });
export const getPaginatedMoods = (page = 1, limit = 15) => API.get(`${MOODS_PATH}/paginated`, { params: { page, limit } });
export const getMoodTrends = (timeframe = 'daily') => API.get(`${MOODS_PATH}/trends/${timeframe}`);
export const createMood = (mood) => API.post(MOODS_PATH, mood);
export const updateMood = (id, mood) => API.put(`${MOODS_PATH}/${id}`, mood);
export const deleteMood = (id) => API.delete(`${MOODS_PATH}/${id}`);
