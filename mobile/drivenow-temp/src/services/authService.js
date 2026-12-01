import API_BASE_URL from "../config/api";

async function apiRequest(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch (error) {
    throw new Error(
      "Cannot connect to DriveNow server. Check your backend and API address."
    );
  }

  const data = await response.json();

  if (!response.ok || !data.success) {
    const error = new Error(
      data.message || "Something went wrong."
    );

    error.fieldErrors = data.errors || {};

    throw error;
  }

  return data;
}

// REGISTER
export function registerUser(values) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

// LOGIN
export function loginUser(values) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

// GET LOGGED-IN CUSTOMER
export async function getCurrentUser(token) {
  const data = await apiRequest("/auth/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return data.user;
}