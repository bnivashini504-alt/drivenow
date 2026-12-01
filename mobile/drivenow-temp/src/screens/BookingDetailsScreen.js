
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
} from "react-native";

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

function parseDate(value) {
  if (!value) return null;

  // Date input format: YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "Date not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  const date = parseDate(value);

  // The current journey form collects dates, not times.
  if (!date || /^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    return "10:00 AM";
  }

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function BookingDetailsScreen({
  booking,
  onBack,
  onProceedToPayment,
  readOnly = false
}) {
  if (!booking) return null;

  const pickupDate = booking.pickup_at || booking.pickup_date;
  const returnDate = booking.return_at || booking.return_date;

  const rentalDays = Number(
    booking.total_days || booking.rental_days || 0
  );

  const pricePerDay = Number(booking.price_per_day || 0);
  const amount = Number(
    booking.total_amount || pricePerDay * rentalDays
  );

  const canProceed =
    !!pickupDate &&
    !!returnDate &&
    rentalDays > 0 &&
    amount > 0;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <StatusBar barStyle="dark-content" />

      <Pressable onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>← Back to My Bookings</Text>
      </Pressable>

      <Text style={styles.pageTitle}>Booking Details</Text>

      <Text style={styles.subtitle}>
        Review your rental information.
      </Text>

      <View style={styles.referenceCard}>
        <View style={styles.referenceRow}>
          <View>
            <Text style={styles.label}>BOOKING REFERENCE</Text>
            <Text style={styles.reference}>
              {booking.booking_reference || "PENDING"}
            </Text>
          </View>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {booking.status || "pending"}
            </Text>
          </View>
        </View>

        <Text style={styles.referenceHint}>
          Keep this reference for your records.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardHeading}>Vehicle Information</Text>

        <View style={styles.vehicleRow}>
          <View style={styles.vehicleIcon}>
            <Text style={{ fontSize: 43 }}>🚙</Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.vehicleName}>
              {booking.car_name || "Rental Vehicle"}
            </Text>

            <Text style={styles.vehicleInfo}>
              {booking.category || "Vehicle"} · {booking.seats || "-"} Seats
            </Text>

            <Text style={styles.vehicleInfo}>
              {booking.transmission || "Transmission not specified"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardHeading}>Rental Duration</Text>

        <View style={styles.dateRow}>
          <View style={styles.dateColumn}>
            <Text style={styles.label}>PICKUP DATE</Text>
            <Text style={styles.dateValue}>
              {formatDate(pickupDate)}
            </Text>
            <Text style={styles.timeValue}>
              {formatTime(pickupDate)}
            </Text>
          </View>

          <View style={styles.dateDivider} />

          <View style={styles.dateColumn}>
            <Text style={styles.label}>RETURN DATE</Text>
            <Text style={styles.dateValue}>
              {formatDate(returnDate)}
            </Text>
            <Text style={styles.timeValue}>
              {formatTime(returnDate)}
            </Text>
          </View>
        </View>

        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>
            {rentalDays} Rental Days
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardHeading}>Pickup & Return</Text>

        <View style={styles.locationRow}>
          <View style={styles.locationDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>PICKUP LOCATION</Text>
            <Text style={styles.locationValue}>
              {booking.pickup_location || "Not specified"}
            </Text>
          </View>
        </View>

        <View style={styles.locationLine} />

        <View style={styles.locationRow}>
          <View style={styles.returnDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>RETURN LOCATION</Text>
            <Text style={styles.locationValue}>
              {booking.return_location || "Not specified"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardHeading}>Price Breakdown</Text>

        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Price per day</Text>
          <Text style={styles.priceValue}>
            ₹{pricePerDay.toLocaleString("en-IN")}
          </Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Rental duration</Text>
          <Text style={styles.priceValue}>
            {rentalDays} Days
          </Text>
        </View>

        <View style={styles.priceDivider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalAmount}>
            ₹{amount.toLocaleString("en-IN")}
          </Text>
        </View>
      </View>

     {!readOnly && (
  <Pressable
    style={styles.paymentButton}
    onPress={() => onProceedToPayment?.(booking)}
  >
    <Text style={styles.paymentButtonText}>
      Proceed to Payment →
    </Text>
  </Pressable>
)}

      {!canProceed && (
        <Text style={styles.errorText}>
          Booking dates or rental amount are missing. Please go back and select your journey again.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 25,
  },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 10,
    marginBottom: 15,
  },
  backText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "800",
  },
  pageTitle: {
    color: COLORS.primary,
    fontSize: 26,
    fontWeight: "900",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 7,
    marginBottom: 20,
  },
  referenceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 17,
    marginBottom: 16,
  },
  referenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  label: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 7,
  },
  reference: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "900",
  },
  statusBadge: {
    backgroundColor: "#FFF0D4",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
  },
  statusText: {
    color: "#A66A12",
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  referenceHint: {
    color: "#C7D2E0",
    fontSize: 10,
    marginTop: 15,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  cardHeading: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: "900",
    marginBottom: 17,
  },
  vehicleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  vehicleIcon: {
    width: 75,
    height: 70,
    backgroundColor: "#F0F3F8",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  vehicleName: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "900",
  },
  vehicleInfo: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateColumn: {
    flex: 1,
  },
  dateDivider: {
    width: 1,
    height: 58,
    backgroundColor: COLORS.border,
    marginHorizontal: 12,
  },
  dateValue: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "900",
  },
  timeValue: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
  },
  durationBadge: {
    backgroundColor: "#F0F3F8",
    alignSelf: "flex-start",
    borderRadius: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginTop: 17,
  },
  durationText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: "900",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 8,
    backgroundColor: "#2C9B68",
  },
  returnDot: {
    width: 12,
    height: 12,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
  },
  locationLine: {
    height: 22,
    width: 2,
    backgroundColor: COLORS.border,
    marginLeft: 5,
    marginVertical: 3,
  },
  locationValue: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "800",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  priceLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },
  priceValue: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
  },
  priceDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 5,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  totalLabel: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "900",
  },
  totalAmount: {
    color: COLORS.secondary,
    fontSize: 21,
    fontWeight: "900",
  },
  paymentButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 5,
  },
  disabledButton: {
    opacity: 0.45,
  },
  paymentButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "900",
  },
  errorText: {
    color: "#C0392B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 17,
  },
});
