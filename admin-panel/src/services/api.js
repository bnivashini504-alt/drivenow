
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Get saved admin JWT token
export function getAdminToken() {
  return sessionStorage.getItem("drivenow_admin_token");
}

// Save admin JWT token
export function saveAdminToken(token) {
  sessionStorage.setItem("drivenow_admin_token", token);
}

// Remove admin JWT token
export function logoutAdmin() {
  sessionStorage.removeItem("drivenow_admin_token");
}

// Common API request function
export async function apiRequest(endpoint, options = {}) {
  const requestUrl = `${API_BASE_URL}${endpoint}`;

  const token = getAdminToken();

  const response = await fetch(requestUrl, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(
      `Server returned HTML or invalid JSON. Request URL: ${requestUrl}. Response: ${responseText.slice(0, 200)}`
    );
  }

  if (!response.ok) {
    throw new Error(data.message || "API request failed");
  }

  return data;
}

// Admin Login
export async function adminLogin(email, password) {
  const response = await apiRequest("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (response.success && response.token) {
    saveAdminToken(response.token);
  }

  return response;
}

// Verify Admin Session
export function verifyAdminSession() {
  return apiRequest("/admin/dashboard");
}

// Get all cars
export function getCars() {
  return apiRequest("/cars");
}

// Add a new vehicle
export function createCar(carData) {
  return apiRequest("/cars", {
    method: "POST",
    body: JSON.stringify(carData),
  });
}

// Update an existing vehicle
export function updateCar(id, carData) {
  return apiRequest(`/cars/${id}`, {
    method: "PUT",
    body: JSON.stringify(carData),
  });
}

// Delete an existing vehicle
export function deleteCar(id) {
  return apiRequest(`/cars/${id}`, {
    method: "DELETE",
  });
}

// Get all bookings
export function getBookings() {
  return apiRequest("/bookings/admin/all");
}

// Update booking status
export function updateBookingStatus(id, status) {
  return apiRequest(`/bookings/admin/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

// Get all customers
export function getCustomers() {
  return apiRequest("/auth");
}

// Get all payments
export function getPayments() {
  return apiRequest("/payments");
}
