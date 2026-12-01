
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

const COLORS = {
  primary: "#182B49",
  secondary: "#345B86",
  white: "#FFFFFF",
  muted: "#8994A5",
  border: "#E8ECF2",
};

export default function BookingConfirmationScreen({
  booking,
  onContinue,
}) {
  if (!booking) return null;

  return (
    <View style={styles.container}>
      <View style={styles.successCircle}>
        <Text style={styles.check}>✓</Text>
      </View>

      <Text style={styles.title}>Payment Successful!</Text>

      <Text style={styles.subtitle}>
        Your demo payment has been completed successfully.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>BOOKING REFERENCE</Text>
        <Text style={styles.value}>
          {booking.booking_reference || "PENDING"}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>VEHICLE</Text>
        <Text style={styles.value}>
          {booking.car_name || "Rental Vehicle"}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>PAYMENT STATUS</Text>
        <Text style={styles.successText}>SUCCESSFUL</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>TOTAL PAID</Text>
        <Text style={styles.amount}>
          ₹{Number(booking.total_amount || 0).toLocaleString("en-IN")}
        </Text>
      </View>

      <Pressable style={styles.button} onPress={onContinue}>
        <Text style={styles.buttonText}>View Payment Receipt →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 30,
    paddingBottom: 35,
    alignItems: "center",
  },
  successCircle: {
    width: 82,
    height: 82,
    borderRadius: 45,
    backgroundColor: "#E5F6EC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  check: {
    color: "#258653",
    fontSize: 43,
    fontWeight: "900",
  },
  title: {
    color: COLORS.primary,
    fontSize: 23,
    fontWeight: "900",
    textAlign: "center",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 9,
    marginBottom: 24,
  },
  card: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  label: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  value: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "900",
    marginTop: 7,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 15,
  },
  successText: {
    color: "#258653",
    fontSize: 13,
    fontWeight: "900",
    marginTop: 7,
  },
  amount: {
    color: COLORS.secondary,
    fontSize: 22,
    fontWeight: "900",
    marginTop: 7,
  },
  button: {
    width: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "900",
  },
});
