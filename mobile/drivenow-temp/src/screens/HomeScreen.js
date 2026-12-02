import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  StyleSheet,
  StatusBar,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";

import { getAllCars } from "../services/carService";
import {
  createBooking,
  getMyBookings,
  simulateBookingPayment,
} from "../services/bookingService";

import BookingDetailsScreen from "./BookingDetailsScreen";
import PaymentScreen from "./PaymentScreen";
import BookingConfirmationScreen from "./BookingConfirmationScreen";
import PaymentReceiptScreen from "./PaymentReceiptScreen";

// COLORS
const COLORS = {
  primary: "#182B49",
  secondary: "#345B86",
  accent: "#E8A23A",
  background: "#F5F7FA",
  white: "#FFFFFF",
  text: "#18212F",
  muted: "#8994A5",
  border: "#E8ECF2",
};

const categories = ["All", "SUV", "Sedan", "Hatchback", "MUV"];

const locations = [
  { id: 1, name: "Chennai Central" },
  { id: 2, name: "Chennai Airport" },
  { id: 3, name: "Coimbatore Branch" },
  { id: 4, name: "Bangalore Branch" },
];

export default function HomeScreen({ user, onLogout }) {
  const { width } = useWindowDimensions();

  // CAR DATA
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // NAVIGATION
  const [activeTab, setActiveTab] = useState("Home");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [selectedCar, setSelectedCar] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [checkoutStep, setCheckoutStep] = useState("app");

    // NEW STATE
  const [isHistoryView, setIsHistoryView] = useState(false);

  // JOURNEY DETAILS
  const [pickupLocation, setPickupLocation] = useState("");
  const [returnLocation, setReturnLocation] = useState("");

  const [showPickupLocations, setShowPickupLocations] = useState(false);
  const [showReturnLocations, setShowReturnLocations] = useState(false);

  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");

  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");

  const [journeyError, setJourneyError] = useState("");

  const [bookingJourney, setBookingJourney] = useState(null);

  // BACKEND BOOKINGS
  const [myBookings, setMyBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  // BOOKING SAVE STATUS
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");

  // WISHLIST
  const [wishlist, setWishlist] = useState([]);

  // PROFILE
  const [profile, setProfile] = useState({
    name: user?.full_name || "DriveNow Customer",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const [profileSaved, setProfileSaved] = useState(false);

  // -----------------------------------------
  // LOAD CARS
  // -----------------------------------------

  async function loadCars() {
    try {
      setLoading(true);
      setApiError("");

      const carData = await getAllCars();

      if (!Array.isArray(carData)) {
        throw new Error("Invalid car data received from server.");
      }

      const availableCars = carData.filter(
        (car) =>
          String(car.status || "").toLowerCase() === "available"
      );

      setCars(availableCars);
    } catch (error) {
      console.error("Car loading error:", error);
      setApiError(error.message || "Unable to load cars.");
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------------------
  // LOAD MY BOOKINGS
  // -----------------------------------------

  async function loadBookings() {
    try {
      setBookingsLoading(true);

      const bookings = await getMyBookings();

      setMyBookings(Array.isArray(bookings) ? bookings : []);
    } catch (error) {
      console.error("Booking history error:", error);
      setMyBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  }

  useEffect(() => {
    loadCars();
  }, []);

  // -----------------------------------------
  // FILTER CARS
  // -----------------------------------------

  const filteredCars = cars.filter((car) => {
    const matchesCategory =
      selectedCategory === "All" ||
      String(car.category || "").toLowerCase() ===
        selectedCategory.toLowerCase();

    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      String(car.name || "").toLowerCase().includes(searchText) ||
      String(car.brand || "").toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });

  // -----------------------------------------
  // DATE HELPERS
  // -----------------------------------------

  function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function formatJourneyDate(date) {
    if (!date) return "Choose date";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatJourneyTime(time) {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getRentalDays(startDate, endDate) {
    if (!startDate || !endDate) return 0;

    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [ey, em, ed] = endDate.split("-").map(Number);

    const start = Date.UTC(sy, sm - 1, sd);
    const end = Date.UTC(ey, em - 1, ed);

    return Math.round((end - start) / (1000 * 60 * 60 * 24));
  }

  function toApiDateTime(date, time) {
    return new Date(`${date}T${time}:00`).toISOString();
  }

  // -----------------------------------------
  // NAVIGATION
  // -----------------------------------------

  const tabs = [
    { name: "Home", icon: "⌂" },
    { name: "Explore", icon: "⌕" },
    { name: "Bookings", icon: "▣" },
    { name: "Wishlist", icon: "♡" },
    { name: "Profile", icon: "♙" },
  ];

  function changeTab(tab) {
    setSelectedCar(null);
    setSelectedBooking(null);
    setCheckoutStep("app");

    setActiveTab(tab);
    setSearch("");
    setSelectedCategory("All");

    if (tab === "Bookings") {
      loadBookings();
    }
  }

  // -----------------------------------------
  // WISHLIST
  // -----------------------------------------

  function toggleWishlist(car) {
    setWishlist((previous) =>
      previous.some((item) => item.id === car.id)
        ? previous.filter((item) => item.id !== car.id)
        : [...previous, car]
    );
  }

  function isWishlisted(car) {
    return wishlist.some((item) => item.id === car.id);
  }

  // -----------------------------------------
  // SEARCH
  // -----------------------------------------

  function renderSearch() {
    return (
      <View style={styles.searchInput}>
        <Text style={styles.searchInputIcon}>⌕</Text>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search car or brand..."
          placeholderTextColor={COLORS.muted}
          style={styles.input}
        />
      </View>
    );
  }

  // -----------------------------------------
  // CATEGORIES
  // -----------------------------------------

  function renderCategories() {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        {categories.map((category) => (
          <Pressable
            key={category}
            onPress={() => setSelectedCategory(category)}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.categoryActive,
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category &&
                  styles.categoryTextActive,
              ]}
            >
              {category}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    );
  }

  // -----------------------------------------
  // CAR CARD
  // -----------------------------------------

  function renderCarCard(car) {
    return (
      <View key={car.id} style={styles.carCard}>
        <Pressable onPress={() => setSelectedCar(car)}>
          <View style={styles.carImageContainer}>
            {car.image_url ? (
              <Image
                source={{ uri: car.image_url }}
                style={styles.carImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.carImageFallback}>
                <Text style={{ fontSize: 55 }}>🚘</Text>
                <Text style={styles.fallbackText}>
                  {car.brand} {car.name}
                </Text>
              </View>
            )}

            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>Available</Text>
            </View>
          </View>
        </Pressable>

        <View style={styles.carDetails}>
          <View style={styles.carTitleRow}>
            <Pressable
              style={{ flex: 1 }}
              onPress={() => setSelectedCar(car)}
            >
              <Text style={styles.carBrand}>{car.brand}</Text>
              <Text style={styles.carName}>{car.name}</Text>
            </Pressable>

            <Pressable onPress={() => toggleWishlist(car)}>
              <Text style={styles.heart}>
                {isWishlisted(car) ? "♥" : "♡"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.carFeatures}>
            <Text style={styles.featureText}>♙ {car.seats} Seats</Text>
            <Text style={styles.featureText}>⛽ {car.fuel_type}</Text>
            <Text style={styles.featureText}>⚙ {car.transmission}</Text>
          </View>

          <View style={styles.carBottom}>
            <View>
              <Text style={styles.priceLabel}>Starting from</Text>

              <Text style={styles.price}>
                ₹{Number(car.price_per_day).toLocaleString("en-IN")}
                <Text style={styles.priceUnit}> / day</Text>
              </Text>
            </View>

            <Pressable
              style={styles.bookButton}
              onPress={() => setSelectedCar(car)}
            >
              <Text style={styles.bookButtonText}>View Car</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  // -----------------------------------------
  // CAR LIST
  // -----------------------------------------

  function renderCarList(list) {
    if (loading) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator color={COLORS.secondary} />
          <Text style={styles.emptyTitle}>Loading available cars...</Text>
        </View>
      );
    }

    if (apiError) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>⚠</Text>
          <Text style={styles.emptyTitle}>Unable to load cars</Text>
          <Text style={styles.emptyText}>{apiError}</Text>

          <Pressable style={styles.bookButton} onPress={loadCars}>
            <Text style={styles.bookButtonText}>Try Again</Text>
          </Pressable>
        </View>
      );
    }

    if (list.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🚘</Text>
          <Text style={styles.emptyTitle}>No cars found</Text>
          <Text style={styles.emptyText}>
            Try another search or category.
          </Text>
        </View>
      );
    }

    return list.map(renderCarCard);
  }

  // -----------------------------------------
  // HOME SCREEN
  // -----------------------------------------

  function renderHome() {
    return (
      <>
        <View style={styles.welcome}>
          <Text style={styles.greeting}>GOOD MORNING 👋</Text>

          <Text style={styles.heading}>
            Find your perfect{"\n"}
            <Text style={styles.headingAccent}>ride today.</Text>
          </Text>

          <Text style={styles.subHeading}>
            Explore cars and enjoy every journey.
          </Text>
        </View>

        <View style={styles.searchCard}>
          <Text style={styles.cardHeading}>Plan your journey</Text>

          {/* PICKUP LOCATION */}
          <Text style={styles.fieldLabel}>PICKUP LOCATION</Text>

          <Pressable
            style={styles.locationField}
            onPress={() => {
              setShowPickupLocations(!showPickupLocations);
              setShowReturnLocations(false);
            }}
          >
            <Text style={styles.fieldIcon}>⌖</Text>

            <View style={{ flex: 1 }}>
              <Text style={styles.fieldValue}>
                {pickupLocation || "Select pickup location"}
              </Text>
              <Text style={styles.fieldHint}>
                Choose your starting point
              </Text>
            </View>

            <Text style={styles.arrow}>⌄</Text>
          </Pressable>

          {showPickupLocations && (
            <View style={styles.locationDropdown}>
              {locations.map((location) => (
                <Pressable
                  key={location.id}
                  style={styles.locationOption}
                  onPress={() => {
                    setPickupLocation(location.name);
                    setShowPickupLocations(false);
                    setJourneyError("");
                  }}
                >
                  <Text style={styles.locationOptionText}>
                    ⌖ {location.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* RETURN LOCATION */}
          <Text style={[styles.fieldLabel, { marginTop: 17 }]}>
            RETURN LOCATION
          </Text>

          <Pressable
            style={styles.locationField}
            onPress={() => {
              setShowReturnLocations(!showReturnLocations);
              setShowPickupLocations(false);
            }}
          >
            <Text style={styles.fieldIcon}>⌖</Text>

            <View style={{ flex: 1 }}>
              <Text style={styles.fieldValue}>
                {returnLocation || "Select return location"}
              </Text>
              <Text style={styles.fieldHint}>
                Choose your return point
              </Text>
            </View>

            <Text style={styles.arrow}>⌄</Text>
          </Pressable>

          {showReturnLocations && (
            <View style={styles.locationDropdown}>
              {locations.map((location) => (
                <Pressable
                  key={location.id}
                  style={styles.locationOption}
                  onPress={() => {
                    setReturnLocation(location.name);
                    setShowReturnLocations(false);
                    setJourneyError("");
                  }}
                >
                  <Text style={styles.locationOptionText}>
                    ⌖ {location.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* PICKUP AND RETURN DATE/TIME */}
          <View style={styles.dateRow}>
            <View style={styles.dateBox}>
              <Text style={styles.fieldLabel}>PICKUP DATE</Text>

              {React.createElement("input", {
                type: "date",
                value: pickupDate,
                min: getTodayDate(),
                onChange: (event) => {
                  const value = event.target.value;
                  setPickupDate(value);

                  if (returnDate && value && returnDate <= value) {
                    setReturnDate("");
                  }

                  setJourneyError("");
                },
                style: styles.webDateInput,
              })}

              <Text style={styles.fieldHint}>
                {formatJourneyDate(pickupDate)}
              </Text>

              <Text style={[styles.fieldLabel, { marginTop: 12 }]}>
                PICKUP TIME
              </Text>

              {React.createElement("input", {
                type: "time",
                value: pickupTime,
                onChange: (event) => {
                  setPickupTime(event.target.value);
                  setJourneyError("");
                },
                style: styles.webDateInput,
              })}
            </View>

            <View style={styles.dateDivider} />

            <View style={styles.dateBox}>
              <Text style={styles.fieldLabel}>RETURN DATE</Text>

              {React.createElement("input", {
                type: "date",
                value: returnDate,
                min: pickupDate || getTodayDate(),
                onChange: (event) => {
                  setReturnDate(event.target.value);
                  setJourneyError("");
                },
                style: styles.webDateInput,
              })}

              <Text style={styles.fieldHint}>
                {formatJourneyDate(returnDate)}
              </Text>

              <Text style={[styles.fieldLabel, { marginTop: 12 }]}>
                RETURN TIME
              </Text>

              {React.createElement("input", {
                type: "time",
                value: returnTime,
                onChange: (event) => {
                  setReturnTime(event.target.value);
                  setJourneyError("");
                },
                style: styles.webDateInput,
              })}
            </View>
          </View>

          {journeyError !== "" && (
            <Text style={styles.journeyError}>{journeyError}</Text>
          )}

          {/* SEARCH AVAILABLE CARS */}
          <Pressable
            style={styles.searchButton}
            onPress={() => {
              if (!pickupLocation) {
                setJourneyError("Please select a pickup location.");
                return;
              }

              if (!returnLocation) {
                setJourneyError("Please select a return location.");
                return;
              }

              if (pickupLocation === returnLocation) {
                setJourneyError(
                  "Pickup and return locations must be different."
                );
                return;
              }

              if (!pickupDate || !returnDate) {
                setJourneyError("Please select both journey dates.");
                return;
              }

              if (!pickupTime || !returnTime) {
                setJourneyError("Please select both journey times.");
                return;
              }

              const pickup = new Date(
                `${pickupDate}T${pickupTime}:00`
              );

              const returned = new Date(
                `${returnDate}T${returnTime}:00`
              );

              if (pickup <= new Date()) {
                setJourneyError(
                  "Pickup date and time must be in the future."
                );
                return;
              }

              if (returned <= pickup) {
                setJourneyError(
                  "Return date and time must be after pickup."
                );
                return;
              }

              setJourneyError("");
              setShowPickupLocations(false);
              setShowReturnLocations(false);

              setSelectedCar(null);
              setSelectedCategory("All");
              setSearch("");
              setActiveTab("Explore");
            }}
          >
            <Text style={styles.searchButtonText}>
              Search Available Cars →
            </Text>
          </Pressable>
        </View>

        {/* CATEGORIES */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Choose your ride</Text>
              <Text style={styles.sectionSubtitle}>
                Find a car for every occasion
              </Text>
            </View>

            <Text style={styles.smallArrow}>↗</Text>
          </View>

          {renderCategories()}
        </View>

        {/* FEATURED VEHICLES */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Featured vehicles</Text>
              <Text style={styles.sectionSubtitle}>
                Handpicked cars for your next trip
              </Text>
            </View>

            <Pressable onPress={() => changeTab("Explore")}>
              <Text style={styles.viewAll}>View all →</Text>
            </Pressable>
          </View>

          {renderSearch()}
          {renderCarList(filteredCars)}
        </View>

        {/* OFFER */}
        <View style={styles.offerBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.offerSmall}>SPECIAL OFFER</Text>

            <Text style={styles.offerTitle}>
              More journeys.{"\n"}More savings.
            </Text>

            <Text style={styles.offerDescription}>
              Discover your next ride with DriveNow.
            </Text>
          </View>

          <Text style={styles.offerCar}>🚙</Text>
        </View>
      </>
    );
  }

  // -----------------------------------------
  // EXPLORE SCREEN
  // -----------------------------------------

  function renderExplore() {
    return (
      <View style={styles.section}>
        <Text style={styles.pageTitle}>Explore Cars</Text>

        <Text style={styles.sectionSubtitle}>
          Find the right vehicle for your journey.
        </Text>

        {renderSearch()}
        {renderCategories()}

        <View style={{ height: 18 }} />

        {renderCarList(filteredCars)}
      </View>
    );
  }

  // -----------------------------------------
  // CREATE BOOKING PREVIEW
  // -----------------------------------------

  function continueToBookingDetails() {
    if (!bookingJourney || !bookingJourney.car) {
      setJourneyError("Please select a car and journey first.");
      return;
    }

    const car = bookingJourney.car;

    const rentalDays = getRentalDays(
      bookingJourney.pickupDate,
      bookingJourney.returnDate
    );

    if (rentalDays <= 0) {
      setJourneyError("Please select valid pickup and return dates.");
      return;
    }

    const pricePerDay = Number(car.price_per_day);

    if (!Number.isFinite(pricePerDay) || pricePerDay <= 0) {
      setJourneyError("The selected car has an invalid rental price.");
      return;
    }

    const booking = {
      id: null,
      booking_reference: "PENDING",
      car_id: car.id,
      car_name: `${car.brand || ""} ${car.name || ""}`.trim(),
      category: car.category,
      seats: car.seats,
      transmission: car.transmission,
      fuel_type: car.fuel_type,

      pickup_location: bookingJourney.pickupLocation,
      return_location: bookingJourney.returnLocation,

      pickup_date: bookingJourney.pickupDate,
      return_date: bookingJourney.returnDate,

      pickup_time: bookingJourney.pickupTime,
      return_time: bookingJourney.returnTime,

      rental_days: rentalDays,
      price_per_day: pricePerDay,
      total_amount: pricePerDay * rentalDays,
      status: "pending",
    };

        setBookingError("");
    setJourneyError("");

    // NEW BOOKING: Enable checkout mode
    setIsHistoryView(false);

    setSelectedBooking(booking);
    setCheckoutStep("booking-details");
  }

  // -----------------------------------------
  // SELECTED JOURNEY PREVIEW
  // -----------------------------------------

  function renderSelectedJourney() {
    if (!bookingJourney || !bookingJourney.car) return null;

    const car = bookingJourney.car;

    const rentalDays = getRentalDays(
      bookingJourney.pickupDate,
      bookingJourney.returnDate
    );

    const totalAmount = Number(car.price_per_day) * rentalDays;

    return (
      <View style={styles.bookingCard}>
        <View style={styles.bookingTopRow}>
          <View>
            <Text style={styles.bookingLabel}>BOOKING PREVIEW</Text>
            <Text style={styles.bookingReference}>
              Not confirmed yet
            </Text>
          </View>

          <View style={styles.previewStatus}>
            <Text style={styles.previewStatusText}>PREVIEW</Text>
          </View>
        </View>

        <View style={styles.bookingCarRow}>
          <View style={styles.bookingCarIcon}>
            <Text style={{ fontSize: 34 }}>🚙</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.bookingCarName}>
              {car.brand} {car.name}
            </Text>

            <Text style={styles.bookingCarInfo}>
              {car.category} · {car.seats} Seats · {car.transmission}
            </Text>
          </View>
        </View>

        <View style={styles.bookingLocation}>
          <Text style={styles.bookingLabel}>PICKUP LOCATION</Text>
          <Text style={styles.bookingLocationValue}>
            {bookingJourney.pickupLocation}
          </Text>

          <Text style={styles.bookingLabel}>RETURN LOCATION</Text>
          <Text style={styles.bookingLocationValue}>
            {bookingJourney.returnLocation}
          </Text>

          <Text style={styles.bookingLabel}>PICKUP DATE & TIME</Text>
          <Text style={styles.bookingLocationValue}>
            {formatJourneyDate(bookingJourney.pickupDate)} ·{" "}
            {formatJourneyTime(bookingJourney.pickupTime)}
          </Text>

          <Text style={styles.bookingLabel}>RETURN DATE & TIME</Text>
          <Text style={styles.bookingLocationValue}>
            {formatJourneyDate(bookingJourney.returnDate)} ·{" "}
            {formatJourneyTime(bookingJourney.returnTime)}
          </Text>
        </View>

        <View style={styles.priceBreakdown}>
          <View style={styles.priceBreakdownRow}>
            <Text style={styles.priceBreakdownLabel}>Rental duration</Text>
            <Text style={styles.priceBreakdownValue}>
              {rentalDays} Days
            </Text>
          </View>

          <View style={styles.priceBreakdownRow}>
            <Text style={styles.priceBreakdownLabel}>Price per day</Text>
            <Text style={styles.priceBreakdownValue}>
              ₹{Number(car.price_per_day).toLocaleString("en-IN")}
            </Text>
          </View>

          <View style={styles.priceBreakdownRow}>
            <Text style={styles.priceBreakdownLabel}>Estimated total</Text>
            <Text style={styles.bookingAmount}>
              ₹{totalAmount.toLocaleString("en-IN")}
            </Text>
          </View>
        </View>

        <Text style={styles.detailNote}>
          This is a booking preview only. Your booking has not yet been saved.
        </Text>

        <Pressable
          style={styles.changeJourneyButton}
          onPress={() => {
            setSelectedCar(null);
            setSelectedBooking(null);
            setCheckoutStep("app");
            setActiveTab("Home");
          }}
        >
          <Text style={styles.changeJourneyButtonText}>
            Change Journey
          </Text>
        </Pressable>

        <Pressable
          style={styles.searchButton}
          onPress={continueToBookingDetails}
        >
          <Text style={styles.searchButtonText}>
            Review Booking Details →
          </Text>
        </Pressable>
      </View>
    );
  }

  // -----------------------------------------
  // BOOKINGS SCREEN
  // -----------------------------------------

  function renderBookings() {
    return (
      <View style={styles.section}>
        <Text style={styles.pageTitle}>My Bookings</Text>

        <Text style={styles.sectionSubtitle}>
          Manage your upcoming and previous journeys.
        </Text>

        {bookingsLoading ? (
          <View style={styles.emptyPage}>
            <ActivityIndicator color={COLORS.secondary} />
            <Text style={styles.emptyText}>
              Loading your bookings...
            </Text>
          </View>
        ) : myBookings.length === 0 ? (
          <View style={styles.emptyPage}>
            <Text style={styles.pageIcon}>▣</Text>

            <Text style={styles.pageTitle}>No bookings yet</Text>

            <Text style={styles.emptyText}>
              Your upcoming and past bookings will appear here.
            </Text>

            <Pressable
              style={styles.searchButton}
              onPress={() => changeTab("Home")}
            >
              <Text style={styles.searchButtonText}>
                Plan Your Journey
              </Text>
            </Pressable>
          </View>
        ) : (
          myBookings.map((booking) => (
            <View key={booking.id} style={styles.bookingCard}>
              <View style={styles.bookingTopRow}>
                <View>
                  <Text style={styles.bookingLabel}>
                    BOOKING REFERENCE
                  </Text>

                  <Text style={styles.bookingReference}>
                    {booking.booking_reference}
                  </Text>
                </View>

                <View style={styles.bookingStatus}>
                  <Text style={styles.bookingStatusText}>
                    {String(booking.status || "").toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.bookingCarRow}>
                <View style={styles.bookingCarIcon}>
                  <Text style={{ fontSize: 34 }}>🚙</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.bookingCarName}>
                    {booking.car_name ||
                      `${booking.car_brand || ""} ${booking.car_name || ""}`}
                  </Text>

                  <Text style={styles.bookingCarInfo}>
                    {booking.category} · {booking.seats} Seats ·{" "}
                    {booking.transmission}
                  </Text>
                </View>
              </View>

              <View style={styles.bookingLocation}>
                <Text style={styles.bookingLabel}>PICKUP LOCATION</Text>
                <Text style={styles.bookingLocationValue}>
                  {booking.pickup_location || "Not available"}
                </Text>

                <Text style={styles.bookingLabel}>RETURN LOCATION</Text>
                <Text style={styles.bookingLocationValue}>
                  {booking.return_location || "Not available"}
                </Text>

                <Text style={styles.bookingLabel}>PICKUP DATE</Text>
                <Text style={styles.bookingLocationValue}>
                  {booking.pickup_at
                    ? new Date(booking.pickup_at).toLocaleString("en-IN")
                    : "Not available"}
                </Text>

                <Text style={styles.bookingLabel}>RETURN DATE</Text>
                <Text style={styles.bookingLocationValue}>
                  {booking.return_at
                    ? new Date(booking.return_at).toLocaleString("en-IN")
                    : "Not available"}
                </Text>
              </View>

              <View style={styles.bookingBottom}>
                <View>
                  <Text style={styles.bookingLabel}>TOTAL AMOUNT</Text>

                  <Text style={styles.bookingAmount}>
                    ₹
                    {Number(booking.total_amount || 0).toLocaleString(
                      "en-IN"
                    )}
                  </Text>
                </View>

                <Pressable
                  style={styles.bookingDetailsButton}
                  onPress={() => {
                    setBookingError("");
                    setSelectedBooking(booking);
                    // Mark this as an existing booking from history
    setIsHistoryView(true);
                    setCheckoutStep("booking-details");
                  }}
                >
                  <Text style={styles.bookingDetailsButtonText}>
                    View Details →
                  </Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>
    );
  }

  // -----------------------------------------
  // WISHLIST
  // -----------------------------------------

  function renderWishlist() {
    const savedCars = cars.filter((car) =>
      wishlist.some((item) => item.id === car.id)
    );

    return (
      <View style={styles.section}>
        <Text style={styles.pageTitle}>My Wishlist</Text>

        <Text style={styles.sectionSubtitle}>
          Your favourite cars in one place.
        </Text>

        {savedCars.length === 0 ? (
          <View style={styles.emptyPage}>
            <Text style={styles.pageIcon}>♡</Text>

            <Text style={styles.pageTitle}>No favourites yet</Text>

            <Text style={styles.emptyText}>
              Tap the heart on a car to add it to your wishlist.
            </Text>

            <Pressable
              style={styles.searchButton}
              onPress={() => changeTab("Explore")}
            >
              <Text style={styles.searchButtonText}>Explore Cars</Text>
            </Pressable>
          </View>
        ) : (
          savedCars.map(renderCarCard)
        )}
      </View>
    );
  }

  // -----------------------------------------
  // PROFILE
  // -----------------------------------------

  function renderProfile() {
    return (
      <View style={styles.section}>
        <Text style={styles.pageTitle}>My Profile</Text>

        <Text style={styles.sectionSubtitle}>
          Manage your personal information.
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>♙</Text>
          </View>

          <Text style={styles.profileLabel}>FULL NAME</Text>

          <TextInput
            style={styles.profileInput}
            value={profile.name}
            onChangeText={(value) => {
              setProfile({ ...profile, name: value });
              setProfileSaved(false);
            }}
            placeholder="Enter your name"
          />

          <Text style={styles.profileLabel}>EMAIL ADDRESS</Text>

          <TextInput
            style={styles.profileInput}
            value={profile.email}
            onChangeText={(value) => {
              setProfile({ ...profile, email: value });
              setProfileSaved(false);
            }}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.profileLabel}>PHONE NUMBER</Text>

          <TextInput
            style={styles.profileInput}
            value={profile.phone}
            onChangeText={(value) => {
              setProfile({ ...profile, phone: value });
              setProfileSaved(false);
            }}
            placeholder="Enter your phone number"
            keyboardType="phone-pad"
          />

          <Pressable
            style={styles.searchButton}
            onPress={() => setProfileSaved(true)}
          >
            <Text style={styles.searchButtonText}>Save Profile</Text>
          </Pressable>

          {profileSaved && (
            <Text style={styles.savedMessage}>
              Profile details saved for this session.
            </Text>
          )}

          <Pressable style={styles.logoutButton} onPress={onLogout}>
            <Text style={styles.logoutButtonText}>LOG OUT</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // -----------------------------------------
  // CAR DETAILS
  // -----------------------------------------

  function renderCarDetails() {
    const car = selectedCar;

    if (!car) return null;

    return (
      <View style={styles.section}>
        <Pressable
          onPress={() => setSelectedCar(null)}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        <View style={styles.detailImageContainer}>
          {car.image_url ? (
            <Image
              source={{ uri: car.image_url }}
              style={styles.detailImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.carImageFallback}>
              <Text style={{ fontSize: 75 }}>🚘</Text>
              <Text style={styles.fallbackText}>
                {car.brand} {car.name}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.carBrand}>{car.brand}</Text>
        <Text style={styles.pageTitle}>{car.name}</Text>

        <Text style={styles.detailPrice}>
          ₹{Number(car.price_per_day).toLocaleString("en-IN")} / day
        </Text>

        <View style={styles.detailFeatures}>
          <Text style={styles.featureText}>{car.seats} Seats</Text>
          <Text style={styles.featureText}>{car.fuel_type}</Text>
          <Text style={styles.featureText}>{car.transmission}</Text>
          <Text style={styles.featureText}>{car.category}</Text>
        </View>

        <Text style={styles.detailHeading}>About this car</Text>

        <Text style={styles.detailDescription}>
          {car.description ||
            "Enjoy a comfortable journey with this vehicle."}
        </Text>

        <Pressable
          style={styles.wishlistButton}
          onPress={() => toggleWishlist(car)}
        >
          <Text style={styles.wishlistButtonText}>
            {isWishlisted(car)
              ? "♥ Remove from Wishlist"
              : "♡ Add to Wishlist"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.searchButton}
          onPress={() => {
            if (
              !pickupLocation ||
              !returnLocation ||
              !pickupDate ||
              !returnDate ||
              !pickupTime ||
              !returnTime
            ) {
              setJourneyError(
                "Please select all journey details, including times."
              );

              setSelectedCar(null);
              setActiveTab("Home");
              return;
            }

            const pickup = new Date(
              `${pickupDate}T${pickupTime}:00`
            );

            const returned = new Date(
              `${returnDate}T${returnTime}:00`
            );

            if (pickup <= new Date()) {
              setJourneyError(
                "Pickup date and time must be in the future."
              );
              setSelectedCar(null);
              setActiveTab("Home");
              return;
            }

            if (pickupLocation === returnLocation) {
              setJourneyError(
                "Pickup and return locations must be different."
              );
              setSelectedCar(null);
              setActiveTab("Home");
              return;
            }

            if (returned <= pickup) {
              setJourneyError(
                "Return date and time must be after pickup."
              );
              setSelectedCar(null);
              setActiveTab("Home");
              return;
            }

            setJourneyError("");

            setBookingJourney({
              car,
              pickupLocation,
              returnLocation,
              pickupDate,
              returnDate,
              pickupTime,
              returnTime,
            });

            setSelectedCar(null);
            setSelectedBooking(null);
            setCheckoutStep("app");
            setActiveTab("Bookings");
          }}
        >
          <Text style={styles.searchButtonText}>
            Continue to Booking →
          </Text>
        </Pressable>

        <Text style={styles.detailNote}>
          Continue to review your selected journey and estimated rental amount.
        </Text>
      </View>
    );
  }

  // -----------------------------------------
  // SAVE BOOKING TO DATABASE BEFORE PAYMENT
  // -----------------------------------------

  async function proceedToPayment() {
    if (!selectedBooking) return;

    // If booking already exists in database,
    // do not create another booking.
    if (selectedBooking.id) {
      setCheckoutStep("payment");
      return;
    }

    if (isCreatingBooking) return;

    try {
      setIsCreatingBooking(true);
      setBookingError("");

      if (!bookingJourney) {
        throw new Error("Journey details are missing.");
      }

      const pickupLocationId = locations.find(
        (location) =>
          location.name === bookingJourney.pickupLocation
      )?.id;

      const returnLocationId = locations.find(
        (location) =>
          location.name === bookingJourney.returnLocation
      )?.id;

      if (!pickupLocationId || !returnLocationId) {
        throw new Error("Please select valid pickup and return locations.");
      }

      const pickupAt = toApiDateTime(
        bookingJourney.pickupDate,
        bookingJourney.pickupTime
      );

      const returnAt = toApiDateTime(
        bookingJourney.returnDate,
        bookingJourney.returnTime
      );

      if (new Date(pickupAt) <= new Date()) {
        throw new Error("Pickup date and time must be in the future.");
      }

      if (new Date(returnAt) <= new Date(pickupAt)) {
        throw new Error("Return must be after pickup.");
      }

      const bookingPayload = {
        car_id: Number(selectedBooking.car_id),
        pickup_location_id: Number(pickupLocationId),
        return_location_id: Number(returnLocationId),
        pickup_at: pickupAt,
        return_at: returnAt,
      };

      // POST /api/bookings
      const savedBooking = await createBooking(bookingPayload);

      if (!savedBooking || !savedBooking.id) {
        throw new Error("The server did not return a booking ID.");
      }

      // Keep the existing display information and add
      // the actual booking data returned by the backend.
      const finalBooking = {
        ...selectedBooking,
        ...savedBooking,

        id: savedBooking.id,
        booking_reference:
          savedBooking.booking_reference ||
          selectedBooking.booking_reference,

        car_name: selectedBooking.car_name,
        pickup_location: selectedBooking.pickup_location,
        return_location: selectedBooking.return_location,

        pickup_date: selectedBooking.pickup_date,
        return_date: selectedBooking.return_date,

        pickup_time: selectedBooking.pickup_time,
        return_time: selectedBooking.return_time,

        pickup_at: savedBooking.pickup_at || pickupAt,
        return_at: savedBooking.return_at || returnAt,

        rental_days:
          savedBooking.rental_days || selectedBooking.rental_days,

        total_amount:
          savedBooking.total_amount ?? selectedBooking.total_amount,
      };

      setSelectedBooking(finalBooking);

      // Refresh booking history in the background.
      loadBookings();

      // Open payment only after database booking succeeds.
      setCheckoutStep("payment");
    } catch (error) {
      console.error("Create booking error:", error);

      setBookingError(
        error.message || "Unable to save your booking. Please try again."
      );
    } finally {
      setIsCreatingBooking(false);
    }
  }

  // -----------------------------------------
  // PAYMENT SUCCESS
  // -----------------------------------------

  
async function goToConfirmation(paymentDetails) {
  if (!selectedBooking || !selectedBooking.id) {
    setBookingError("Booking ID is missing. Please try again.");
    return;
  }

  try {
    setBookingError("");

    const methodMap = {
      UPI: "UPI",
      Card: "CARD",
      "Net Banking": "NET_BANKING",
    };

    const selectedMethod = paymentDetails?.payment_method;
    const backendMethod = methodMap[selectedMethod];

    if (!backendMethod) {
      throw new Error("Please select a valid payment method.");
    }

    const result = await simulateBookingPayment(
      selectedBooking.id,
      backendMethod
    );

    if (result.success !== true) {
      throw new Error(result.message || "Payment failed.");
    }

    const confirmedBooking =
      result.booking ||
      result.data?.booking ||
      selectedBooking;

    const payment =
      result.payment ||
      result.data?.payment ||
      {};

    setSelectedBooking((previous) => ({
      ...previous,
      ...confirmedBooking,
      ...payment,
      status: confirmedBooking.status || "confirmed",
      payment_status: payment.status || "successful",
    }));

    await loadBookings();

    setCheckoutStep("confirmation");

  } catch (error) {
    console.error("Payment error:", error.message);
    setBookingError(error.message || "Unable to complete payment.");
  }
}


  function goToReceipt() {
    setCheckoutStep("receipt");
  }

  // -----------------------------------------
  // FINISH CHECKOUT
  // -----------------------------------------

  async function finishCheckout() {
    setCheckoutStep("app");
    setSelectedBooking(null);
    setBookingJourney(null);
    setSelectedCar(null);
    setBookingError("");

    setActiveTab("Home");
    setSearch("");
    setSelectedCategory("All");

    // Reload database bookings.
    await loadBookings();
  }

  // -----------------------------------------
  // MAIN APP
  // -----------------------------------------

  return (
    <View style={styles.page}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <View
        style={[
          styles.phone,
          width > 480 ? { maxWidth: 480 } : { width: "100%" },
        ]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <Text style={styles.logoIcon}>D</Text>
              </View>

              <View>
                <Text style={styles.brandName}>DriveNow</Text>
                <Text style={styles.brandTagline}>
                  YOUR JOURNEY, YOUR WAY
                </Text>
              </View>
            </View>

            <Pressable style={styles.notification}>
              <Text style={styles.notificationIcon}>♧</Text>
              <View style={styles.notificationDot} />
            </Pressable>
          </View>

          {/* BOOKING DETAILS */}
          {checkoutStep === "booking-details" && selectedBooking ? (
            <>
              {bookingError !== "" && (
                <Text style={styles.journeyError}>{bookingError}</Text>
              )}

              {isCreatingBooking && (
                <View style={styles.savingMessage}>
                  <ActivityIndicator color={COLORS.secondary} />
                  <Text style={styles.savingText}>
                    Saving your booking...
                  </Text>
                </View>
              )}

              <BookingDetailsScreen
                booking={selectedBooking}
                onBack={() => {
                  setCheckoutStep("app");
                  setSelectedBooking(null);
                  setBookingError("");
                }}
                onProceedToPayment={proceedToPayment}
                readOnly={isHistoryView}
              />
            </>
          ) : checkoutStep === "payment" && selectedBooking ? (
            <PaymentScreen
              booking={selectedBooking}
              onBack={() => setCheckoutStep("booking-details")}
              onPaymentSuccess={goToConfirmation}
            />
          ) : checkoutStep === "confirmation" && selectedBooking ? (
            <BookingConfirmationScreen
              booking={selectedBooking}
              onContinue={goToReceipt}
            />
          ) : checkoutStep === "receipt" && selectedBooking ? (
            <PaymentReceiptScreen
              booking={selectedBooking}
              onFinish={finishCheckout}
            />
          ) : selectedCar ? (
            renderCarDetails()
          ) : activeTab === "Home" ? (
            renderHome()
          ) : activeTab === "Explore" ? (
            renderExplore()
          ) : activeTab === "Bookings" ? (
            <>
              {renderSelectedJourney()}
              {renderBookings()}
            </>
          ) : activeTab === "Wishlist" ? (
            renderWishlist()
          ) : (
            renderProfile()
          )}

          <View style={styles.footerSpace} />
        </ScrollView>

        {/* BOTTOM NAVIGATION */}
        {checkoutStep === "app" && (
          <View style={styles.bottomNav}>
            {tabs.map((tab) => (
              <Pressable
                key={tab.name}
                style={styles.tab}
                onPress={() => changeTab(tab.name)}
              >
                <Text
                  style={[
                    styles.tabIcon,
                    activeTab === tab.name && styles.tabIconActive,
                  ]}
                >
                  {tab.icon}
                </Text>

                <Text
                  style={[
                    styles.tabLabel,
                    activeTab === tab.name && styles.tabLabelActive,
                  ]}
                >
                  {tab.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#E9EEF5",
    alignItems: "center",
  },

  phone: {
    flex: 1,
    backgroundColor: COLORS.background,
    width: "100%",
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  logo: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  logoIcon: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: "900",
  },

  brandName: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: "800",
  },

  brandTagline: {
    color: COLORS.muted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.3,
    marginTop: 2,
  },

  notification: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  notificationIcon: {
    color: COLORS.primary,
    fontSize: 23,
  },

  notificationDot: {
    width: 7,
    height: 7,
    backgroundColor: COLORS.accent,
    borderRadius: 5,
    position: "absolute",
    top: 9,
    right: 10,
  },

  welcome: {
    marginBottom: 22,
  },

  greeting: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 10,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 32,
    fontWeight: "900",
    lineHeight: 39,
  },

  headingAccent: {
    color: COLORS.secondary,
  },

  subHeading: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 9,
  },

  searchCard: {
    backgroundColor: COLORS.white,
    borderRadius: 19,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 29,
  },

  cardHeading: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 19,
  },

  fieldLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 9,
  },

  locationField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F9FC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },

  fieldIcon: {
    color: COLORS.secondary,
    fontSize: 24,
    marginRight: 11,
  },

  fieldValue: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
  },

  fieldHint: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },

  arrow: {
    color: COLORS.secondary,
    fontSize: 20,
  },

  locationDropdown: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 11,
    marginTop: 7,
    overflow: "hidden",
  },

  locationOption: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  locationOptionText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  dateRow: {
    flexDirection: "row",
    marginTop: 19,
    marginBottom: 19,
  },

  dateBox: {
    flex: 1,
    minWidth: 0,
  },

  dateDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 13,
  },

  webDateInput: {
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    border: `1px solid ${COLORS.border}`,
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 7,
    backgroundColor: "#F7F9FC",
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "700",
    cursor: "pointer",
    fontFamily: "inherit",
  },

  journeyError: {
    color: "#C0392B",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 8,
    marginBottom: 8,
    lineHeight: 17,
  },

  savingMessage: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 12,
    backgroundColor: COLORS.white,
    borderRadius: 10,
    marginBottom: 12,
  },

  savingText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "700",
  },

  searchButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 14,
    alignItems: "center",
    marginTop: 12,
  },

  searchButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },

  section: {
    marginBottom: 28,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionTitle: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "900",
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
    marginBottom: 15,
  },

  pageTitle: {
    color: COLORS.primary,
    fontSize: 25,
    fontWeight: "900",
    marginBottom: 5,
  },

  smallArrow: {
    color: COLORS.secondary,
    fontSize: 22,
  },

  categoryList: {
    gap: 9,
    paddingRight: 10,
    paddingVertical: 2,
  },

  categoryButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  categoryActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  categoryText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "700",
  },

  categoryTextActive: {
    color: COLORS.white,
  },

  viewAll: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "800",
  },

  searchInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 11,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 12,
    marginBottom: 15,
    height: 45,
  },

  searchInputIcon: {
    color: COLORS.secondary,
    fontSize: 22,
    marginRight: 9,
  },

  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 12,
    outlineStyle: "none",
  },

  carCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    marginBottom: 15,
  },

  carImageContainer: {
    height: 155,
    backgroundColor: "#E5EAF0",
  },

  carImage: {
    width: "100%",
    height: "100%",
  },

  carImageFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E9EEF5",
  },

  fallbackText: {
    color: COLORS.muted,
    marginTop: 8,
    fontSize: 12,
  },

  ratingBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  ratingText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
  },

  carDetails: {
    padding: 14,
  },

  carTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  carBrand: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "600",
  },

  carName: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: "900",
    marginTop: 3,
  },

  heart: {
    color: "#D94A55",
    fontSize: 26,
    paddingHorizontal: 5,
  },

  carFeatures: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 14,
    paddingBottom: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  featureText: {
    color: COLORS.muted,
    fontSize: 10,
  },

  carBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 13,
  },

  priceLabel: {
    color: COLORS.muted,
    fontSize: 9,
  },

  price: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: "900",
    marginTop: 3,
  },

  priceUnit: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "500",
  },

  bookButton: {
    backgroundColor: COLORS.secondary,
    borderRadius: 9,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  bookButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "800",
  },

  emptyState: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 28,
    borderRadius: 14,
    marginTop: 12,
  },

  emptyPage: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    padding: 28,
    borderRadius: 17,
    marginTop: 25,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  emptyIcon: {
    fontSize: 35,
  },

  pageIcon: {
    fontSize: 45,
    color: COLORS.secondary,
    marginBottom: 12,
  },

  emptyTitle: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 10,
    textAlign: "center",
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 8,
    marginBottom: 12,
    textAlign: "center",
    lineHeight: 18,
  },

  offerBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: 17,
    padding: 19,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 15,
  },

  offerSmall: {
    color: COLORS.accent,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  offerTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "900",
    lineHeight: 27,
    marginTop: 9,
  },

  offerDescription: {
    color: "#D0D9E5",
    fontSize: 10,
    marginTop: 8,
  },

  offerCar: {
    fontSize: 55,
    marginLeft: 5,
  },

  footerSpace: {
    height: 10,
  },

  bottomNav: {
    height: 68,
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 5,
  },

  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  tabIcon: {
    color: COLORS.muted,
    fontSize: 22,
  },

  tabIconActive: {
    color: COLORS.secondary,
    fontWeight: "900",
  },

  tabLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "600",
  },

  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: "900",
  },

  profileCard: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 20,
  },

  profileAvatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: "#E9EEF5",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 25,
  },

  profileAvatarText: {
    color: COLORS.secondary,
    fontSize: 35,
  },

  profileLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    marginTop: 15,
    marginBottom: 8,
  },

  profileInput: {
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 13,
    color: COLORS.text,
    outlineStyle: "none",
  },

  savedMessage: {
    color: "#287B54",
    textAlign: "center",
    fontSize: 11,
    fontWeight: "700",
    marginTop: 14,
  },

  logoutButton: {
    marginTop: 18,
    backgroundColor: "#FFF4F4",
    borderWidth: 1,
    borderColor: "#D65A5A",
    borderRadius: 11,
    paddingVertical: 14,
    alignItems: "center",
  },

  logoutButtonText: {
    color: "#B83232",
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },

  backButton: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.white,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 18,
  },

  backButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
  },

  detailImageContainer: {
    height: 220,
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: "#E9EEF5",
    marginBottom: 18,
  },

  detailImage: {
    width: "100%",
    height: "100%",
  },

  detailPrice: {
    color: COLORS.secondary,
    fontSize: 21,
    fontWeight: "900",
    marginTop: 12,
    marginBottom: 15,
  },

  detailFeatures: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 15,
    marginBottom: 22,
  },

  detailHeading: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 8,
  },

  detailDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 18,
  },

  wishlistButton: {
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: 11,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },

  wishlistButtonText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "800",
  },

  detailNote: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 12,
  },

  bookingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 12,
    marginBottom: 16,
  },

  bookingTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  bookingLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 6,
  },

  bookingReference: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "900",
  },

  bookingStatus: {
    backgroundColor: "#FFF4DF",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
  },

  bookingStatusText: {
    color: "#A66A12",
    fontSize: 9,
    fontWeight: "900",
  },

  previewStatus: {
    backgroundColor: "#EAF1FA",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
  },

  previewStatusText: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: "900",
  },

  bookingCarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingVertical: 17,
  },

  bookingCarIcon: {
    width: 65,
    height: 60,
    borderRadius: 12,
    backgroundColor: "#F0F3F8",
    alignItems: "center",
    justifyContent: "center",
  },

  bookingCarName: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "900",
  },

  bookingCarInfo: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },

  bookingLocation: {
    backgroundColor: "#F7F9FC",
    padding: 13,
    borderRadius: 11,
    marginBottom: 15,
  },

  bookingLocationValue: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 13,
  },

  bookingBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  bookingAmount: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "900",
  },

  bookingDetailsButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 9,
  },

  bookingDetailsButtonText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: "800",
  },

  priceBreakdown: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 13,
    gap: 13,
  },

  priceBreakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  priceBreakdownLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "600",
  },

  priceBreakdownValue: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
  },

  changeJourneyButton: {
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: 11,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 16,
  },

  changeJourneyButtonText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "800",
  },
});