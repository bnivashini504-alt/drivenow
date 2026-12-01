
import { useState, useEffect } from "react";
import {
  LayoutDashboard, CarFront, CalendarDays, Users, CreditCard,
  MapPin, Star, FileText, TicketPercent, ChartNoAxesCombined,
  Settings, Search, Bell, ChevronDown, Plus, ArrowUpRight,
  ArrowDownRight, MoreHorizontal, Fuel, Gauge, Menu, X,
  CircleCheck, Clock3, ArrowRight, Download
} from "lucide-react";

import {
  getCars,
  createCar,
  updateCar,
  deleteCar,
  getBookings,
  updateBookingStatus,
  adminLogin,
  getAdminToken,
  logoutAdmin,
  verifyAdminSession,
} from "./services/api";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Vehicles", icon: CarFront },
  { label: "Bookings", icon: CalendarDays },
  { label: "Customers", icon: Users },
  { label: "Payments", icon: CreditCard },
  { label: "Locations", icon: MapPin },
  { label: "Reviews", icon: Star },
  { label: "Documents", icon: FileText },
  { label: "Coupons", icon: TicketPercent },
  { label: "Reports", icon: ChartNoAxesCombined },
];

const bookings = [
  { id: "DN-2048", customer: "Arjun Sharma", initials: "AS", car: "Toyota Innova Crysta", date: "16 Nov 2026", amount: "₹6,000", status: "Confirmed" },
  { id: "DN-2047", customer: "Priya Menon", initials: "PM", car: "Mahindra XUV700", date: "16 Nov 2026", amount: "₹7,000", status: "Pending" },
  { id: "DN-2046", customer: "Rahul Verma", initials: "RV", car: "Hyundai Creta", date: "15 Nov 2026", amount: "₹4,500", status: "Completed" },
  { id: "DN-2045", customer: "Sneha Reddy", initials: "SR", car: "Maruti Baleno", date: "15 Nov 2026", amount: "₹2,800", status: "Cancelled" },
];

const vehicles = [
  { name: "Toyota Innova Crysta", type: "MUV · Diesel", plate: "TN 09 AB 2048", status: "Rented", icon: "🚙" },
  { name: "Mahindra XUV700", type: "SUV · Petrol", plate: "TN 10 CD 7812", status: "Available", icon: "🚘" },
  { name: "Hyundai Creta", type: "SUV · Diesel", plate: "TN 07 EF 3491", status: "Available", icon: "🚗" },
];

const chartValues = [34, 48, 40, 65, 52, 72, 58, 82, 66, 91, 74, 100];
const chartLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function SectionPage({ activePage }) {
  const sectionDetails = {
    Vehicles: {
      subtitle: "Manage your rental fleet, vehicle details and availability.",
      stats: ["104", "86", "12", "6"],
      labels: ["Total vehicles", "Available", "Currently rented", "Under service"],
      columns: ["VEHICLE", "CATEGORY", "REGISTRATION", "STATUS"],
      rows: [
        ["Toyota Innova Crysta", "MUV", "TN 09 AB 2048", "Available"],
        ["Mahindra XUV700", "SUV", "TN 10 CD 7812", "Rented"],
        ["Hyundai Creta", "SUV", "TN 07 EF 3491", "Available"],
      ],
    },
    Bookings: {
      subtitle: "View and manage customer reservations and rental schedules.",
      stats: ["248", "156", "42", "12"],
      labels: ["Total bookings", "Confirmed", "Pending", "Cancelled"],
      columns: ["BOOKING ID", "CUSTOMER", "VEHICLE", "AMOUNT", "STATUS"],
      rows: [
        ["DN-2048", "Arjun Sharma", "Innova Crysta", "₹6,000", "Confirmed"],
        ["DN-2047", "Priya Menon", "XUV700", "₹7,000", "Pending"],
        ["DN-2046", "Rahul Verma", "Hyundai Creta", "₹4,500", "Completed"],
      ],
    },
    Customers: {
      subtitle: "Manage registered customers and their account information.",
      stats: ["3,642", "128", "3,210", "304"],
      labels: ["Total customers", "New this month", "Active", "Inactive"],
      columns: ["CUSTOMER", "EMAIL", "PHONE", "ACCOUNT"],
      rows: [
        ["Arjun Sharma", "arjun@example.com", "9876543210", "Active"],
        ["Priya Menon", "priya@example.com", "9876543211", "Active"],
        ["Rahul Verma", "rahul@example.com", "9876543212", "Active"],
      ],
    },
    Payments: {
      subtitle: "Track payment transactions, payment methods and refunds.",
      stats: ["₹8,42,500", "₹7,92,000", "₹32,500", "₹18,000"],
      labels: ["Total collected", "Successful", "Pending", "Refunded"],
      columns: ["PAYMENT ID", "BOOKING", "METHOD", "AMOUNT", "STATUS"],
      rows: [
        ["PAY-1001", "DN-2048", "UPI", "₹6,000", "Successful"],
        ["PAY-1002", "DN-2047", "Card", "₹7,000", "Pending"],
        ["PAY-1003", "DN-2046", "Net Banking", "₹4,500", "Successful"],
      ],
    },
    Locations: {
      subtitle: "Manage pickup and return locations for your rental service.",
      stats: ["12", "9", "3", "5"],
      labels: ["Total locations", "Active", "Inactive", "Cities served"],
      columns: ["LOCATION", "CITY", "VEHICLES", "STATUS"],
      rows: [
        ["DriveNow Central", "Chennai", "24", "Active"],
        ["DriveNow Airport", "Chennai", "18", "Active"],
        ["DriveNow Central", "Bengaluru", "16", "Active"],
      ],
    },
    Reviews: {
      subtitle: "Monitor customer feedback and service ratings.",
      stats: ["4.8", "526", "482", "44"],
      labels: ["Average rating", "Total reviews", "Positive", "Needs attention"],
      columns: ["CUSTOMER", "RATING", "REVIEW", "DATE"],
      rows: [
        ["Arjun Sharma", "★★★★★", "Excellent rental experience", "16 Nov 2026"],
        ["Priya Menon", "★★★★☆", "Good vehicle and service", "15 Nov 2026"],
        ["Rahul Verma", "★★★★★", "Smooth pickup process", "14 Nov 2026"],
      ],
    },
    Documents: {
      subtitle: "Review and manage customer driving licences and documents.",
      stats: ["342", "286", "38", "18"],
      labels: ["Total documents", "Verified", "Pending review", "Rejected"],
      columns: ["CUSTOMER", "DOCUMENT", "SUBMITTED", "STATUS"],
      rows: [
        ["Arjun Sharma", "Driving licence", "16 Nov 2026", "Verified"],
        ["Priya Menon", "Identity proof", "16 Nov 2026", "Pending"],
        ["Rahul Verma", "Driving licence", "15 Nov 2026", "Verified"],
      ],
    },
    Coupons: {
      subtitle: "Create and manage promotional codes and customer discounts.",
      stats: ["18", "12", "4", "2"],
      labels: ["Total coupons", "Active", "Scheduled", "Expired"],
      columns: ["COUPON", "DISCOUNT", "VALID UNTIL", "STATUS"],
      rows: [
        ["DRIVE10", "10%", "30 Nov 2026", "Active"],
        ["WELCOME500", "₹500", "25 Nov 2026", "Active"],
        ["WEEKEND15", "15%", "20 Nov 2026", "Expired"],
      ],
    },
    Reports: {
      subtitle: "Review business performance, rental activity and revenue.",
      stats: ["₹8.42L", "1,284", "82.7%", "4.8"],
      labels: ["Revenue", "Bookings", "Fleet utilization", "Customer rating"],
      columns: ["REPORT", "PERIOD", "DESCRIPTION", "STATUS"],
      rows: [
        ["Revenue report", "November 2026", "Monthly income summary", "Ready"],
        ["Booking report", "November 2026", "Rental activity summary", "Ready"],
        ["Fleet report", "November 2026", "Vehicle utilization summary", "Ready"],
      ],
    },
    Settings: {
      subtitle: "Configure your DriveNow admin dashboard and business preferences.",
      stats: ["Admin", "India", "INR", "Active"],
      labels: ["Account type", "Service region", "Currency", "System status"],
      columns: ["SETTING", "CURRENT VALUE", "DESCRIPTION"],
      rows: [
        ["Business name", "DriveNow", "Rental service name"],
        ["Default currency", "INR (₹)", "Payment display currency"],
        ["Service region", "India", "Business operating region"],
      ],
    },
  };

  const data = sectionDetails[activePage];
  const navItem = navigation.find((item) => item.label === activePage);
  const SectionIcon = navItem?.icon || LayoutDashboard;

  if (!data) return null;

  return (
    <section className="dn-section-page">
      <div className="dn-section-banner">
        <div className="dn-section-banner-icon"><SectionIcon size={25} /></div>
        <div>
          <span className="dn-section-kicker">DRIVENOW MANAGEMENT</span>
          <h2>{activePage} Management</h2>
          <p>{data.subtitle}</p>
        </div>
      </div>

      <div className="dn-section-stats">
        {data.stats.map((value, index) => (
          <article className="dn-section-stat" key={data.labels[index]}>
            <span>{data.labels[index]}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>

      <article className="dn-panel dn-section-table-panel">
        <div className="dn-panel-heading dn-table-heading">
          <div>
            <span className="dn-section-kicker">MANAGEMENT</span>
            <h2>{activePage} list</h2>
            <p>Review and manage your {activePage.toLowerCase()}.</p>
          </div>
        </div>

        <div className="dn-table-wrap">
          <table className="dn-table">
            <thead>
              <tr>
                {data.columns.map((column) => <th key={column}>{column}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, index) => (
                <tr key={index}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="dn-section-note">
          <Clock3 size={16} />
          <span>Sample display data. This section will be connected to your backend APIs in the next development stage.</span>
        </div>
      </article>
    </section>
  );
}




function VehiclesPage() {
  const emptyForm = {
    name: "",
    brand: "",
    model_year: "",
    category: "",
    fuel_type: "",
    transmission: "",
    seats: "",
    registration_number: "",
    price_per_day: "",
  };

  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [editingCar, setEditingCar] = useState(null);

  async function loadCars() {
    try {
      setLoading(true);
      setError("");

      const response = await getCars();

      if (response.success) {
        setCars(response.cars || []);
      } else {
        setError(response.message || "Unable to load vehicles.");
      }
    } catch (err) {
      setError(err.message || "Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCars();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function prepareCarData() {
    return {
      ...form,
      model_year: form.model_year ? Number(form.model_year) : null,
      seats: Number(form.seats),
      price_per_day: Number(form.price_per_day),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const carData = prepareCarData();
      let response;

      if (editingCar) {
        response = await updateCar(editingCar.id, carData);
      } else {
        response = await createCar(carData);
      }

      if (response.success) {
        setSuccess(
          editingCar
            ? "Vehicle updated successfully!"
            : "Vehicle added successfully!"
        );

        setForm(emptyForm);
        setEditingCar(null);

        await loadCars();
      } else {
        setError(response.message || "Unable to save vehicle.");
      }
    } catch (err) {
      setError(err.message || "Failed to save vehicle.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(car) {
    setEditingCar(car);

    setForm({
      name: car.name || "",
      brand: car.brand || "",
      model_year: car.model_year || "",
      category: car.category || "",
      fuel_type: car.fuel_type || "",
      transmission: car.transmission || "",
      seats: car.seats || "",
      registration_number: car.registration_number || "",
      price_per_day: car.price_per_day || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEdit() {
    setEditingCar(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
  }

  async function handleDelete(car) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${car.brand} ${car.name}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await deleteCar(car.id);

      if (response.success) {
        setSuccess("Vehicle deleted successfully!");

        if (editingCar && editingCar.id === car.id) {
          cancelEdit();
        }

        await loadCars();
      } else {
        setError(response.message || "Unable to delete vehicle.");
      }
    } catch (err) {
      setError(
        err.message ||
        "Failed to delete vehicle. It may be linked to an existing booking."
      );
    }
  }

  const fieldStyle = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #dce2e9",
    borderRadius: "7px",
    fontSize: "14px",
    boxSizing: "border-box",
    marginTop: "7px",
  };

  const labelStyle = {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    color: "#344054",
  };

  return (
    <section className="dn-section-page">

      {/* PAGE BANNER */}
      <div className="dn-section-banner">
        <div className="dn-section-banner-icon">
          <CarFront size={25} />
        </div>

        <div>
          <span className="dn-section-kicker">
            DRIVENOW MANAGEMENT
          </span>

          <h2>Vehicles Management</h2>

          <p>
            Manage your rental fleet and vehicle availability.
          </p>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      <article className="dn-panel dn-section-table-panel">

        <div className="dn-panel-heading">
          <div>
            <span className="dn-section-kicker">
              FLEET MANAGEMENT
            </span>

            <h2>
              {editingCar ? "Edit Vehicle" : "Add New Vehicle"}
            </h2>

            <p>
              {editingCar
                ? `Updating ${editingCar.brand} ${editingCar.name}`
                : "Enter the vehicle details below."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: "20px" }}>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "18px",
            }}
          >

            <label style={labelStyle}>
              Vehicle Name *
              <input
                style={fieldStyle}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Innova Crysta"
                required
              />
            </label>

            <label style={labelStyle}>
              Brand *
              <input
                style={fieldStyle}
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder="Example: Toyota"
                required
              />
            </label>

            <label style={labelStyle}>
              Model Year
              <input
                style={fieldStyle}
                type="number"
                name="model_year"
                value={form.model_year}
                onChange={handleChange}
                placeholder="Example: 2025"
              />
            </label>

            <label style={labelStyle}>
              Category *
              <input
                style={fieldStyle}
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Example: SUV"
                required
              />
            </label>

            <label style={labelStyle}>
              Fuel Type *
              <input
                style={fieldStyle}
                name="fuel_type"
                value={form.fuel_type}
                onChange={handleChange}
                placeholder="Example: Diesel"
                required
              />
            </label>

            <label style={labelStyle}>
              Transmission *
              <input
                style={fieldStyle}
                name="transmission"
                value={form.transmission}
                onChange={handleChange}
                placeholder="Example: Automatic"
                required
              />
            </label>

            <label style={labelStyle}>
              Number of Seats *
              <input
                style={fieldStyle}
                type="number"
                min="1"
                name="seats"
                value={form.seats}
                onChange={handleChange}
                placeholder="Example: 7"
                required
              />
            </label>

            <label style={labelStyle}>
              Registration Number *
              <input
                style={fieldStyle}
                name="registration_number"
                value={form.registration_number}
                onChange={handleChange}
                placeholder="Example: TN 09 AB 2048"
                required
              />
            </label>

            <label style={labelStyle}>
              Price Per Day (₹) *
              <input
                style={fieldStyle}
                type="number"
                min="1"
                step="0.01"
                name="price_per_day"
                value={form.price_per_day}
                onChange={handleChange}
                placeholder="Example: 3000"
                required
              />
            </label>

          </div>

          {error && (
            <p style={{ color: "#b42318", marginTop: "18px" }}>
              {error}
            </p>
          )}

          {success && (
            <p style={{ color: "#16803c", marginTop: "18px" }}>
              {success}
            </p>
          )}

          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "22px",
            }}
          >

            <button
              type="submit"
              disabled={saving}
              className="dn-primary-btn"
              style={{ padding: "12px 22px" }}
            >
              {saving
                ? "Saving..."
                : editingCar
                  ? "Save Changes"
                  : "Add Vehicle"}
            </button>

            {editingCar && (
              <button
                type="button"
                onClick={cancelEdit}
                className="dn-text-btn"
              >
                Cancel Edit
              </button>
            )}

          </div>
        </form>
      </article>

      {/* VEHICLE LIST */}
      <article className="dn-panel dn-section-table-panel">

        <div className="dn-panel-heading dn-table-heading">

          <div>
            <span className="dn-section-kicker">
              YOUR FLEET
            </span>

            <h2>Vehicle List</h2>

            <p>Total vehicles: {cars.length}</p>
          </div>

          <button
            type="button"
            className="dn-text-btn"
            onClick={loadCars}
          >
            Refresh Vehicles
          </button>

        </div>

        {loading && (
          <p style={{ padding: "25px" }}>
            Loading vehicles...
          </p>
        )}

        {!loading && (
          <div className="dn-table-wrap">

            <table className="dn-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>VEHICLE</th>
                  <th>CATEGORY</th>
                  <th>FUEL</th>
                  <th>TRANSMISSION</th>
                  <th>SEATS</th>
                  <th>REGISTRATION</th>
                  <th>PRICE / DAY</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {cars.map((car) => (
                  <tr key={car.id}>

                    <td>{car.id}</td>

                    <td>
                      <strong>
                        {car.brand} {car.name}
                      </strong>

                      {car.model_year && (
                        <div>{car.model_year}</div>
                      )}
                    </td>

                    <td>{car.category || "-"}</td>
                    <td>{car.fuel_type || "-"}</td>
                    <td>{car.transmission || "-"}</td>
                    <td>{car.seats ?? "-"}</td>
                    <td>{car.registration_number || "-"}</td>

                    <td>
                      ₹
                      {Number(
                        car.price_per_day || 0
                      ).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >

                        <button
                          type="button"
                          onClick={() => handleEdit(car)}
                          style={{
                            padding: "7px 12px",
                            border: "1px solid #345b86",
                            borderRadius: "6px",
                            background: "#eef4fb",
                            color: "#345b86",
                            cursor: "pointer",
                            fontWeight: 600,
                          }}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(car)}
                          style={{
                            padding: "7px 12px",
                            border: "1px solid #b42318",
                            borderRadius: "6px",
                            background: "#fff1f0",
                            color: "#b42318",
                            cursor: "pointer",
                            fontWeight: 600,
                          }}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {cars.length === 0 && (
                  <tr>
                    <td colSpan="9" className="dn-empty">
                      No vehicles found in the database.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        )}

      </article>
    </section>
  );
}



function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // LOAD BOOKINGS
  async function loadBookings() {
    try {
      setLoading(true);
      setError("");

      const response = await getBookings();

      if (response.success) {
        setBookings(response.bookings || []);
      } else {
        setError(response.message || "Unable to load bookings.");
      }
    } catch (err) {
      setError(err.message || "Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  // FORMAT DATE
  function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // FORMAT AMOUNT
  function formatAmount(value) {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  }

  // UPDATE BOOKING STATUS
  async function handleStatusChange(booking, newStatus) {
    if (!newStatus || newStatus === booking.status) {
      return;
    }

    try {
      setUpdatingId(booking.id);
      setError("");
      setSuccess("");

      const response = await updateBookingStatus(
        booking.id,
        newStatus
      );

      if (response.success) {
        // Update the booking in the current list
        setBookings((previous) =>
          previous.map((item) =>
            item.id === booking.id
              ? { ...item, ...response.booking }
              : item
          )
        );

        // Update the details popup if it is open
        setSelectedBooking((previous) =>
          previous && previous.id === booking.id
            ? { ...previous, ...response.booking }
            : previous
        );

        setSuccess(
          `Booking ${booking.booking_reference || booking.id} status updated successfully.`
        );
      } else {
        setError(response.message || "Unable to update booking status.");
      }
    } catch (err) {
      setError(err.message || "Failed to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  }

  // FILTER BOOKINGS
  const filteredBookings = bookings.filter((booking) => {
    const bookingId = String(
      booking.booking_ref ||
      booking.booking_reference ||
      booking.id ||
      ""
    );

    const customer = booking.customer_name || "";
    const vehicle = `${booking.car_brand || ""} ${booking.car_name || ""}`;

    const matchesSearch =
      `${bookingId} ${customer} ${vehicle}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      String(booking.status || "").toLowerCase() ===
        statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // COUNT BOOKINGS BY STATUS
  const countStatus = (status) =>
    bookings.filter(
      (booking) =>
        String(booking.status || "").toLowerCase() ===
        status.toLowerCase()
    ).length;

  return (
    <section className="dn-section-page">

      {/* PAGE BANNER */}
      <div className="dn-section-banner">
        <div className="dn-section-banner-icon">
          <CalendarDays size={25} />
        </div>

        <div>
          <span className="dn-section-kicker">
            DRIVENOW MANAGEMENT
          </span>

          <h2>Bookings Management</h2>

          <p>
            View customer reservations, vehicle details and rental schedules.
          </p>
        </div>
      </div>

      {/* BOOKING STATISTICS */}
      <div className="dn-section-stats">

        <article className="dn-section-stat">
          <span>Total bookings</span>
          <strong>{bookings.length}</strong>
        </article>

        <article className="dn-section-stat">
          <span>Confirmed</span>
          <strong>{countStatus("confirmed")}</strong>
        </article>

        <article className="dn-section-stat">
          <span>Pending</span>
          <strong>{countStatus("pending")}</strong>
        </article>

        <article className="dn-section-stat">
          <span>Cancelled</span>
          <strong>{countStatus("cancelled")}</strong>
        </article>

      </div>

      {/* BOOKING TABLE */}
      <article className="dn-panel dn-section-table-panel">

        <div className="dn-panel-heading dn-table-heading">

          <div>
            <span className="dn-section-kicker">
              RESERVATION RECORDS
            </span>

            <h2>Booking List</h2>

            <p>
              {filteredBookings.length} booking(s) displayed
            </p>
          </div>

          <button
            type="button"
            className="dn-text-btn"
            onClick={loadBookings}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh Bookings"}
          </button>

        </div>

        {/* SEARCH AND FILTER */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            padding: "18px 20px",
          }}
        >

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search booking, customer or vehicle..."
            style={{
              flex: "1",
              minWidth: "220px",
              padding: "11px 13px",
              border: "1px solid #dce2e9",
              borderRadius: "7px",
              fontSize: "14px",
            }}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            style={{
              minWidth: "150px",
              padding: "11px",
              border: "1px solid #dce2e9",
              borderRadius: "7px",
              background: "#fff",
              fontSize: "14px",
            }}
          >
            <option value="All">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <p
            style={{
              color: "#b42318",
              background: "#fff1f0",
              padding: "12px 16px",
              margin: "0 20px 15px",
              borderRadius: "7px",
            }}
          >
            {error}
          </p>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <p
            style={{
              color: "#16803c",
              background: "#ecfdf3",
              padding: "12px 16px",
              margin: "0 20px 15px",
              borderRadius: "7px",
            }}
          >
            {success}
          </p>
        )}

        {/* LOADING */}
        {loading ? (
          <p style={{ padding: "25px" }}>
            Loading bookings...
          </p>
        ) : (

          <div className="dn-table-wrap">

            <table className="dn-table">

              <thead>
                <tr>
                  <th>BOOKING ID</th>
                  <th>CUSTOMER</th>
                  <th>VEHICLE</th>
                  <th>PICKUP</th>
                  <th>RETURN</th>
                  <th>DAYS</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {filteredBookings.map((booking) => {
                  const status = String(
                    booking.status || "Unknown"
                  ).toLowerCase();

                  return (
                    <tr key={booking.id}>

                      {/* BOOKING ID */}
                      <td className="dn-booking-id">
                        {booking.booking_ref ||
                          booking.booking_reference ||
                          `#${booking.id}`}
                      </td>

                      {/* CUSTOMER */}
                      <td>
                        <strong>
                          {booking.customer_name || "Unknown customer"}
                        </strong>

                        <div
                          style={{
                            fontSize: "12px",
                            color: "#78869a",
                            marginTop: "4px",
                          }}
                        >
                          {booking.customer_email || ""}
                        </div>

                        <div
                          style={{
                            fontSize: "12px",
                            color: "#78869a",
                          }}
                        >
                          {booking.customer_phone || ""}
                        </div>
                      </td>

                      {/* VEHICLE */}
                      <td>
                        <strong>
                          {booking.car_brand || ""}{" "}
                          {booking.car_name || "Vehicle"}
                        </strong>

                        <div
                          style={{
                            fontSize: "12px",
                            color: "#78869a",
                            marginTop: "4px",
                          }}
                        >
                          {booking.category || ""}
                        </div>
                      </td>

                      {/* PICKUP */}
                      <td>
                        {booking.pickup_location || "-"}

                        <div
                          style={{
                            fontSize: "12px",
                            color: "#78869a",
                            marginTop: "4px",
                          }}
                        >
                          {formatDate(booking.pickup_at)}
                        </div>
                      </td>

                      {/* RETURN */}
                      <td>
                        {booking.return_location || "-"}

                        <div
                          style={{
                            fontSize: "12px",
                            color: "#78869a",
                            marginTop: "4px",
                          }}
                        >
                          {formatDate(booking.return_at)}
                        </div>
                      </td>

                      {/* RENTAL DAYS */}
                      <td>{booking.total_days ?? "-"}</td>

                      {/* AMOUNT */}
                      <td className="dn-amount">
                        {formatAmount(booking.total_amount)}
                      </td>

                      {/* STATUS DROPDOWN */}
                      <td>
                        <select
                          value={status}
                          disabled={updatingId === booking.id}
                          onChange={(event) =>
                            handleStatusChange(
                              booking,
                              event.target.value
                            )
                          }
                          style={{
                            padding: "8px 9px",
                            border: "1px solid #dce2e9",
                            borderRadius: "7px",
                            background: "#ffffff",
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: "pointer",
                            minWidth: "115px",
                            opacity:
                              updatingId === booking.id ? 0.6 : 1,
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        {updatingId === booking.id && (
                          <div
                            style={{
                              fontSize: "11px",
                              color: "#78869a",
                              marginTop: "5px",
                            }}
                          >
                            Updating...
                          </div>
                        )}
                      </td>

                      {/* ACTIONS */}
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(booking)}
                          style={{
                            padding: "8px 12px",
                            border: "1px solid #345b86",
                            borderRadius: "6px",
                            background: "#eef4fb",
                            color: "#345b86",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          View
                        </button>
                      </td>

                    </tr>
                  );
                })}

                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan="9" className="dn-empty">
                      No bookings found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>
        )}

      </article>

      {/* BOOKING DETAILS POPUP */}
      {selectedBooking && (
        <div
          onClick={() => setSelectedBooking(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(16, 29, 48, 0.58)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            overflowY: "auto",
          }}
        >

          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "650px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#ffffff",
              borderRadius: "14px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }}
          >

            {/* POPUP HEADER */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "22px 24px",
                borderBottom: "1px solid #e8edf2",
              }}
            >

              <div>
                <span className="dn-section-kicker">
                  RESERVATION DETAILS
                </span>

                <h2
                  style={{
                    color: "#182b49",
                    margin: "6px 0 0",
                    fontSize: "21px",
                  }}
                >
                  {selectedBooking.booking_reference ||
                    `Booking #${selectedBooking.id}`}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                style={{
                  border: "none",
                  background: "#f1f4f8",
                  borderRadius: "7px",
                  width: "36px",
                  height: "36px",
                  cursor: "pointer",
                  fontSize: "21px",
                  color: "#182b49",
                }}
              >
                ×
              </button>

            </div>

            {/* POPUP BODY */}
            <div style={{ padding: "24px" }}>

              {/* BOOKING STATUS */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  padding: "15px",
                  background: "#f5f7fa",
                  borderRadius: "9px",
                  marginBottom: "22px",
                }}
              >

                <strong style={{ color: "#344054" }}>
                  Booking Status
                </strong>

                <span
                  className={`dn-status ${String(
                    selectedBooking.status || "pending"
                  ).toLowerCase()}`}
                >
                  {String(
                    selectedBooking.status || "pending"
                  ).charAt(0).toUpperCase() +
                    String(
                      selectedBooking.status || "pending"
                    ).slice(1)}
                </span>

              </div>

              {/* CUSTOMER INFORMATION */}
              <h3 style={{ color: "#182b49", fontSize: "16px" }}>
                Customer Information
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "16px",
                  marginBottom: "24px",
                }}
              >

                <div>
                  <small style={{ color: "#78869a" }}>Customer Name</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.customer_name || "-"}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Email Address</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.customer_email || "-"}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Phone Number</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.customer_phone || "-"}
                  </p>
                </div>

              </div>

              <hr style={{ border: 0, borderTop: "1px solid #e8edf2" }} />

              {/* VEHICLE INFORMATION */}
              <h3 style={{ color: "#182b49", fontSize: "16px" }}>
                Vehicle Information
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "16px",
                  marginBottom: "24px",
                }}
              >

                <div>
                  <small style={{ color: "#78869a" }}>Vehicle</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.car_brand || ""}{" "}
                    {selectedBooking.car_name || "-"}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Category</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.category || "-"}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Fuel Type</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.fuel_type || "-"}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Transmission</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.transmission || "-"}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Seats</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.seats ?? "-"}
                  </p>
                </div>

              </div>

              <hr style={{ border: 0, borderTop: "1px solid #e8edf2" }} />

              {/* RENTAL INFORMATION */}
              <h3 style={{ color: "#182b49", fontSize: "16px" }}>
                Rental Information
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "16px",
                  marginBottom: "24px",
                }}
              >

                <div>
                  <small style={{ color: "#78869a" }}>Pickup Location</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.pickup_location || "-"}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Return Location</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.return_location || "-"}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Pickup Date</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {formatDate(selectedBooking.pickup_at)}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Return Date</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {formatDate(selectedBooking.return_at)}
                  </p>
                </div>

                <div>
                  <small style={{ color: "#78869a" }}>Rental Duration</small>
                  <p style={{ margin: "5px 0", fontWeight: 600 }}>
                    {selectedBooking.total_days ?? "-"} day(s)
                  </p>
                </div>

              </div>

              <hr style={{ border: 0, borderTop: "1px solid #e8edf2" }} />

              {/* PAYMENT AMOUNT INFORMATION */}
              <div
                style={{
                  background: "#f5f7fa",
                  borderRadius: "9px",
                  padding: "17px",
                  marginTop: "20px",
                }}
              >

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "10px",
                  }}
                >
                  <span style={{ color: "#667085" }}>
                    Price per day
                  </span>

                  <strong>
                    {formatAmount(selectedBooking.price_per_day)}
                  </strong>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <strong style={{ color: "#182b49" }}>
                    Total Booking Amount
                  </strong>

                  <strong
                    style={{
                      color: "#345b86",
                      fontSize: "22px",
                    }}
                  >
                    {formatAmount(selectedBooking.total_amount)}
                  </strong>
                </div>

              </div>

            </div>

            {/* POPUP FOOTER */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                padding: "16px 24px",
                borderTop: "1px solid #e8edf2",
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="dn-primary-btn"
                style={{ padding: "11px 22px" }}
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}


function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await adminLogin(email.trim(), password);

      if (response.success && response.token) {
        onLogin();
      } else {
        setError(response.message || "Admin login failed.");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      background: "#f3f6fa",
      boxSizing: "border-box"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "430px",
        background: "#ffffff",
        padding: "38px",
        borderRadius: "16px",
        boxShadow: "0 15px 45px rgba(24,43,73,0.10)",
        boxSizing: "border-box"
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "32px"
        }}>
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "12px",
            background: "#182b49",
            color: "#ffffff",
            display: "grid",
            placeItems: "center"
          }}>
            <CarFront size={26} />
          </div>

          <div>
            <h2 style={{ margin: 0, color: "#182b49" }}>
              DriveNow
            </h2>
            <small style={{ color: "#78869a", letterSpacing: "2px" }}>
              ADMINISTRATION
            </small>
          </div>
        </div>

        <span style={{
          color: "#345b86",
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "1.5px"
        }}>
          ADMIN PORTAL
        </span>

        <h1 style={{
          color: "#182b49",
          fontSize: "27px",
          margin: "10px 0"
        }}>
          Welcome back
        </h1>

        <p style={{
          color: "#778397",
          fontSize: "14px",
          marginBottom: "28px"
        }}>
          Sign in to manage your DriveNow rental business.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={{
            display: "block",
            fontSize: "13px",
            fontWeight: 600,
            color: "#344054"
          }}>
            Email Address

            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your admin email"
              autoComplete="username"
              required
              style={{
                width: "100%",
                padding: "13px",
                marginTop: "8px",
                marginBottom: "20px",
                border: "1px solid #dce2e9",
                borderRadius: "8px",
                boxSizing: "border-box",
                fontSize: "14px"
              }}
            />
          </label>

          <label style={{
            display: "block",
            fontSize: "13px",
            fontWeight: 600,
            color: "#344054"
          }}>
            Password

            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              style={{
                width: "100%",
                padding: "13px",
                marginTop: "8px",
                marginBottom: "18px",
                border: "1px solid #dce2e9",
                borderRadius: "8px",
                boxSizing: "border-box",
                fontSize: "14px"
              }}
            />
          </label>

          {error && (
            <p style={{
              color: "#b42318",
              background: "#fff1f0",
              padding: "11px",
              borderRadius: "7px",
              fontSize: "13px"
            }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: loading ? "#78869a" : "#182b49",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "15px",
              fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              marginTop: "10px"
            }}
          >
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>

        <p style={{
          textAlign: "center",
          color: "#98a2b3",
          fontSize: "12px",
          marginTop: "28px"
        }}>
          Secure access for authorised administrators only.
        </p>
      </div>
    </div>
  );
}


function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredBookings = bookings.filter((booking) =>
    `${booking.id} ${booking.customer} ${booking.car}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="dn-app">
      {mobileOpen && (
        <button className="dn-overlay" onClick={() => setMobileOpen(false)} aria-label="Close menu" />
      )}

      <aside className={`dn-sidebar ${mobileOpen ? "dn-sidebar-open" : ""}`}>
        <div className="dn-brand">
          <div className="dn-brand-icon"><CarFront size={25} /></div>
          <div>
            <strong>Drive<span>Now</span></strong>
            <small>ADMINISTRATION</small>
          </div>
          <button className="dn-close-menu" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className="dn-side-label">WORKSPACE</div>
        <nav className="dn-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`dn-nav-item ${activePage === item.label ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.label);
                  setMobileOpen(false);
                }}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
                {item.label === "Bookings" && <i className="dn-nav-count">4</i>}
              </button>
            );
          })}
        </nav>

        <div className="dn-sidebar-bottom">
          <div className="dn-support-card">
            <div className="dn-support-icon"><Gauge size={19} /></div>
            <strong>Fleet overview</strong>
            <p>Keep your vehicles moving and your business growing.</p>
            <button onClick={() => setActivePage("Reports")}>View reports <ArrowRight size={14} /></button>
          </div>
          <button className="dn-nav-item dn-settings" onClick={() => setActivePage("Settings")}>
            <Settings size={18} /> <span>Settings</span>
          </button>
          <div className="dn-profile">
  <div className="dn-avatar dn-admin-avatar">AD</div>

  <div className="dn-profile-info">
    <strong>Admin User</strong>
    <small>Super Administrator</small>
  </div>

  <button
    type="button"
    onClick={onLogout}
    title="Logout"
    style={{
      border: "none",
      background: "transparent",
      color: "#b42318",
      cursor: "pointer",
      fontSize: "12px",
      fontWeight: 700,
      padding: "6px"
    }}
  >
    Logout
  </button>
</div>
        </div>
      </aside>

      <main className="dn-main">
        <header className="dn-topbar">
          <div className="dn-top-left">
            <button className="dn-menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={22} />
            </button>
            <div className="dn-breadcrumb">Workspace <span>/</span> <strong>{activePage}</strong></div>
          </div>
          <div className="dn-top-actions">
            <label className="dn-search">
              <Search size={17} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search bookings..." />
              <kbd>⌘ K</kbd>
            </label>
            <button className="dn-notification" aria-label="Notifications">
              <Bell size={19} /><i />
            </button>
            <div className="dn-top-user">
              <div className="dn-avatar">AD</div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="dn-content">
          <section className="dn-welcome">
            <div>
              <div className="dn-eyebrow"><span /> MONDAY, 16 NOVEMBER 2026</div>
              <h1>{activePage === "Overview" ? "Good afternoon, Admin" : activePage}</h1>
              <p>
                {activePage === "Overview"
                  ? "Here's what's happening with your rental business today."
                  : `Manage and monitor your DriveNow ${activePage.toLowerCase()} from one place.`}
              </p>
            </div>
            <div className="dn-welcome-actions">
              <button className="dn-export-btn" onClick={() => window.print()}><Download size={16} /> Export</button>
              <button className="dn-primary-btn" onClick={() => setActivePage("Vehicles")}><Plus size={17} /> Add vehicle</button>
            </div>
          </section>

          {activePage === "Overview" ? (
  <>
          
          <section className="dn-stat-grid">
            <article className="dn-stat-card">
              <div className="dn-stat-top"><span>Total revenue</span><div className="dn-stat-icon amber"><CreditCard size={19} /></div></div>
              <div className="dn-stat-value">₹8,42,500</div>
              <div className="dn-stat-foot"><span className="dn-positive"><ArrowUpRight size={15} /> 12.8%</span><span>vs. last month</span></div>
              <div className="dn-stat-line amber-line" />
            </article>
            <article className="dn-stat-card">
              <div className="dn-stat-top"><span>Total bookings</span><div className="dn-stat-icon blue"><CalendarDays size={19} /></div></div>
              <div className="dn-stat-value">1,284</div>
              <div className="dn-stat-foot"><span className="dn-positive"><ArrowUpRight size={15} /> 8.4%</span><span>vs. last month</span></div>
              <div className="dn-stat-line blue-line" />
            </article>
            <article className="dn-stat-card">
              <div className="dn-stat-top"><span>Registered customers</span><div className="dn-stat-icon purple"><Users size={19} /></div></div>
              <div className="dn-stat-value">3,642</div>
              <div className="dn-stat-foot"><span className="dn-positive"><ArrowUpRight size={15} /> 6.2%</span><span>vs. last month</span></div>
              <div className="dn-stat-line purple-line" />
            </article>
            <article className="dn-stat-card">
              <div className="dn-stat-top"><span>Active vehicles</span><div className="dn-stat-icon green"><CarFront size={19} /></div></div>
              <div className="dn-stat-value">86 <small>/ 104</small></div>
              <div className="dn-stat-foot"><span className="dn-positive">82.7%</span><span>fleet utilization</span></div>
              <div className="dn-stat-line green-line" />
            </article>
          </section>

          <section className="dn-middle-grid">
            <article className="dn-panel dn-revenue-panel">
              <div className="dn-panel-heading">
                <div><span className="dn-section-kicker">PERFORMANCE</span><h2>Revenue overview</h2><p>Monthly revenue performance</p></div>
                <button className="dn-period-btn">This year <ChevronDown size={15} /></button>
              </div>
              <div className="dn-chart-summary">
                <strong>₹8,42,500</strong><span><ArrowUpRight size={15} /> 12.8%</span>
                <small>Total revenue in 2026</small>
              </div>
              <div className="dn-chart">
                <div className="dn-chart-y">
                  <span>₹10L</span><span>₹7.5L</span><span>₹5L</span><span>₹2.5L</span><span>₹0</span>
                </div>
                <div className="dn-chart-area">
                  <div className="dn-chart-gridlines"><i /><i /><i /><i /><i /></div>
                  <div className="dn-bars">
                    {chartValues.map((value, index) => (
                      <div className="dn-bar-column" key={chartLabels[index]}>
                        <div className="dn-bar-track">
                          <div className={`dn-bar ${index === 11 ? "highlight" : ""}`} style={{ height: `${value}%` }} />
                        </div>
                        <small>{chartLabels[index]}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>

            <article className="dn-panel dn-booking-panel">
              <div className="dn-panel-heading">
                <div><span className="dn-section-kicker">LIVE ACTIVITY</span><h2>Booking summary</h2><p>Current booking status</p></div>
                <button className="dn-more-btn" aria-label="More options"><MoreHorizontal size={21} /></button>
              </div>
              <div className="dn-booking-total"><strong>248</strong><span>Bookings this month</span></div>
              <div className="dn-progress-list">
                <div className="dn-progress-item"><div><span>Confirmed</span><strong>156</strong></div><div className="dn-progress-track"><i className="confirmed" style={{ width: "63%" }} /></div></div>
                <div className="dn-progress-item"><div><span>Pending</span><strong>42</strong></div><div className="dn-progress-track"><i className="pending" style={{ width: "17%" }} /></div></div>
                <div className="dn-progress-item"><div><span>Completed</span><strong>38</strong></div><div className="dn-progress-track"><i className="completed" style={{ width: "15%" }} /></div></div>
                <div className="dn-progress-item"><div><span>Cancelled</span><strong>12</strong></div><div className="dn-progress-track"><i className="cancelled" style={{ width: "5%" }} /></div></div>
              </div>
              <div className="dn-booking-note"><CircleCheck size={16} /><span>Booking activity is looking healthy this month.</span></div>
            </article>
          </section>

          <section className="dn-panel dn-table-panel">
            <div className="dn-panel-heading dn-table-heading">
              <div><span className="dn-section-kicker">LATEST TRANSACTIONS</span><h2>Recent bookings</h2><p>Track your latest customer reservations</p></div>
              <button className="dn-text-btn" onClick={() => setActivePage("Bookings")}>View all bookings <ArrowRight size={15} /></button>
            </div>
            <div className="dn-table-wrap">
              <table className="dn-table">
                <thead><tr><th>BOOKING ID</th><th>CUSTOMER</th><th>VEHICLE</th><th>BOOKING DATE</th><th>AMOUNT</th><th>STATUS</th><th></th></tr></thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td className="dn-booking-id">{booking.id}</td>
                      <td><div className="dn-customer-cell"><div className="dn-avatar dn-customer-avatar">{booking.initials}</div><strong>{booking.customer}</strong></div></td>
                      <td>{booking.car}</td>
                      <td>{booking.date}</td>
                      <td className="dn-amount">{booking.amount}</td>
                      <td><span className={`dn-status ${booking.status.toLowerCase()}`}>{booking.status}</span></td>
                      <td><button className="dn-row-more" aria-label={`More options for ${booking.id}`}><MoreHorizontal size={19} /></button></td>
                    </tr>
                  ))}
                  {filteredBookings.length === 0 && <tr><td colSpan="7" className="dn-empty">No matching bookings found.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="dn-panel dn-fleet-panel">
            <div className="dn-panel-heading dn-table-heading">
              <div><span className="dn-section-kicker">FLEET MANAGEMENT</span><h2>Vehicle availability</h2><p>Quick look at your rental fleet</p></div>
              <button className="dn-text-btn" onClick={() => setActivePage("Vehicles")}>Manage fleet <ArrowRight size={15} /></button>
            </div>
            <div className="dn-fleet-grid">
              {vehicles.map((vehicle) => (
                <article className="dn-vehicle-card" key={vehicle.plate}>
                  <div className="dn-vehicle-visual"><span>{vehicle.icon}</span><span className={`dn-status ${vehicle.status.toLowerCase()}`}>{vehicle.status}</span></div>
                  <div className="dn-vehicle-info"><strong>{vehicle.name}</strong><span>{vehicle.type}</span><small>{vehicle.plate}</small></div>
                  <div className="dn-vehicle-bottom"><span><Fuel size={14} /> Self drive</span><button onClick={() => setActivePage("Vehicles")}>Details <ArrowRight size={14} /></button></div>
                </article>
              ))}
            </div>
          </section>

          <footer className="dn-footer"><span>© 2026 DriveNow. All rights reserved.</span><span>Admin dashboard <i /> System operational</span></footer>

          </>
) : activePage === "Vehicles" ? (
  <VehiclesPage />
) : activePage === "Bookings" ? (
  <BookingsPage />
) : (
  <SectionPage activePage={activePage} />
)}
        </div>
      </main>
    </div>
  );
}


function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const token = getAdminToken();

      if (!token) {
        if (active) {
          setCheckingSession(false);
        }
        return;
      }

      try {
        await verifyAdminSession();

        if (active) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        logoutAdmin();

        if (active) {
          setIsAuthenticated(false);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  function handleLogout() {
    logoutAdmin();
    setIsAuthenticated(false);
  }

  if (checkingSession) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        color: "#182b49",
        fontSize: "16px"
      }}>
        Checking admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLogin
        onLogin={() => setIsAuthenticated(true)}
      />
    );
  }

  return <Dashboard onLogout={handleLogout} />;
}



export default App;
