
import API_BASE_URL from "../config/api";
import { getToken } from "./tokenStorage";

const getAuthToken = async () => {
  const token = await getToken();

  if (!token) {
    throw new Error("Please login to continue.");
  }

  return token;
};

const bookingRequest = async (
  endpoint,
  method = "GET",
  body = null
) => {
  const token = await getAuthToken();

  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  };

  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      options
    );
  } catch (error) {
    throw new Error(
      "Cannot connect to DriveNow server. Check that your backend is running on port 5000."
    );
  }

  let data;

  try {
    data = await response.json();
  } catch (error) {
    throw new Error("Invalid server response.");
  }

  if (!response.ok || data.success !== true) {
    throw new Error(
      data.message || "Unable to process booking request."
    );
  }

  return data;
};

export const createBooking = async (bookingDetails) => {
  if (!bookingDetails) {
    throw new Error("Booking details are required.");
  }

  const data = await bookingRequest(
    "/bookings",
    "POST",
    bookingDetails
  );

  const booking =
    data.booking ||
    data.data?.booking ||
    data.data;

  if (!booking || !booking.id) {
    throw new Error("Saved booking ID is missing.");
  }

  return booking;
};


export const getMyBookings = async () => {
  const data = await bookingRequest("/bookings");

  const bookings = Array.isArray(data.bookings)
    ? data.bookings
    : [];

  return bookings;
};


export const getBookingById = async (bookingId) => {
  if (!bookingId) {
    throw new Error("Booking ID is required.");
  }

  const data = await bookingRequest(
    `/bookings/${encodeURIComponent(bookingId)}`
  );

  const booking =
    data.booking ||
    data.data?.booking ||
    data.data;

  if (!booking) {
    throw new Error("Booking details were not found.");
  }

  return booking;
};

// ADD THIS NEW FUNCTION BELOW THE EXISTING FUNCTION

export const simulateBookingPayment = async (
  bookingId,
  paymentMethod
) => {
  if (!bookingId) {
    throw new Error("Booking ID is required.");
  }

  const allowedMethods = ["UPI", "CARD", "NET_BANKING"];

  if (!allowedMethods.includes(paymentMethod)) {
    throw new Error("Please select a valid payment method.");
  }

  const data = await bookingRequest(
    "/payments/simulate",
    "POST",
    {
      booking_id: Number(bookingId),
      payment_method: paymentMethod,
    }
  );

  return data;
};