import api, { API_URL, DEMO_MODE } from "./client";

const enc = encodeURIComponent;

// ---- accounts
export const register = (data) => api.post("/api/users/register", data).then((r) => r.data);
export const login = (name, password) => api.post("/api/users/login", { name, password }).then((r) => r.data);
export const getUsers = () => api.get("/api/users/all").then((r) => r.data);
export const deleteUser = (id) => api.delete(`/api/users/${id}`).then((r) => r.data);

// ---- profile
export const getProfile = (userId) => api.get(`/api/personalInfo/${userId}`).then((r) => r.data);
export const saveProfile = (userId, data) => api.post(`/api/personalInfo/${userId}`, data).then((r) => r.data);
export const uploadPicture = (userId, file) => {
  const form = new FormData();
  form.append("file", file);
  return api.post(`/api/personalInfo/${userId}/picture`, form).then((r) => r.data);
};
/** Returns an <img> src for the user's picture, or null. */
export async function getPictureSrc(userId, hasPicture) {
  if (!hasPicture) return null;
  if (DEMO_MODE) {
    try {
      return (await api.get(`/api/personalInfo/${userId}/picture`)).data;
    } catch (e) {
      return null;
    }
  }
  return `${API_URL}/api/personalInfo/${userId}/picture?t=${Date.now()}`;
}

// ---- venues
export const getVenues = () => api.get("/api/venues/all").then((r) => r.data);
export const getVenue = (id) => api.get(`/api/venues/${id}`).then((r) => r.data);
export const getPlaces = () => api.get("/api/venues/places").then((r) => r.data);
export const getVenuesByPlace = (place) => api.get(`/api/venues/all/${enc(place)}`).then((r) => r.data);
export const createVenue = (payload) => api.post("/api/venues/events", payload).then((r) => r.data);
export const updateVenue = (id, payload) => api.post(`/api/venues/events/${id}`, payload).then((r) => r.data);
export const deleteVenue = (id) => api.delete(`/api/venues/del/${id}`).then((r) => r.data);

// ---- bookings
export const createBooking = (payload) => api.post("/api/venues/bookings", payload).then((r) => r.data);
export const getUserBookings = (userId) => api.get(`/api/venues/bookings/user/${userId}`).then((r) => r.data);
export const getVenueBookings = (venueId) => api.get(`/api/venues/bookings/venue/${venueId}`).then((r) => r.data);
export const setBookingStatus = (id, status) => api.put(`/api/venues/booking/${id}`, { status }).then((r) => r.data);

/** All bookings of the given venues, newest first. */
export async function getBookingsForVenues(venues) {
  const lists = await Promise.all(venues.map((v) => getVenueBookings(v.id)));
  return lists.flat().sort((a, b) => String(b.startDate).localeCompare(String(a.startDate)));
}
