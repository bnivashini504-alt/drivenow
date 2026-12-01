
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

const COLORS = {
  primary: "#182B49",
  secondary: "#345B86",
  white: "#FFFFFF",
  muted: "#8994A5",
  border: "#E8ECF2",
};

export default function PaymentReceiptScreen({
  booking,
  onFinish,
}) {
  if (!booking) return null;

  const amount = Number(booking.total_amount || 0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment Receipt</Text>

      <Text style={styles.subtitle}>
        Your demo payment receipt is ready.
      </Text>

      <View style={styles.receipt}>
        <View style={styles.receiptHeader}>
          <Text style={styles.brand}>DriveNow</Text>
          <Text style={styles.receiptLabel}>PAYMENT RECEIPT</Text>
        </View>

        <View style={styles.paidBadge}>
          <Text style={styles.paidText}>✓ PAID</Text>
        </View>

        <Text style={styles.amountLabel}>TOTAL AMOUNT</Text>
        <Text style={styles.amount}>
          ₹{amount.toLocaleString("en-IN")}
        </Text>

        <View style={styles.divider} />

        <ReceiptRow
          label="Booking Reference"
          value={booking.booking_reference || "PENDING"}
        />

        <ReceiptRow
          label="Vehicle"
          value={booking.car_name || "Rental Vehicle"}
        />

        <ReceiptRow
          label="Pickup Date"
          value={booking.pickup_date || booking.pickup_at || "-"}
        />

        <ReceiptRow
          label="Return Date"
          value={booking.return_date || booking.return_at || "-"}
        />

        <ReceiptRow
          label="Payment Method"
          value={booking.payment_method || "Demo"}
        />

        <ReceiptRow
          label="Transaction ID"
          value={booking.transaction_id || "DEMO"}
        />

        <ReceiptRow
          label="Payment Status"
          value="Successful"
        />

        <View style={styles.divider} />

        <Text style={styles.thankYou}>
          Thank you for choosing DriveNow!
        </Text>
      </View>

      <Pressable style={styles.button} onPress={onFinish}>
        <Text style={styles.buttonText}>Finish</Text>
      </Pressable>
    </View>
  );
}

function ReceiptRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{String(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    paddingBottom: 35,
  },
  title: {
    color: COLORS.primary,
    fontSize: 25,
    fontWeight: "900",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 7,
    marginBottom: 20,
  },
  receipt: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    padding: 18,
  },
  receiptHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: "900",
  },
  receiptLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },
  paidBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E5F6EC",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 7,
    marginTop: 22,
  },
  paidText: {
    color: "#258653",
    fontSize: 10,
    fontWeight: "900",
  },
  amountLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    marginTop: 19,
  },
  amount: {
    color: COLORS.primary,
    fontSize: 28,
    fontWeight: "900",
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 18,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 15,
  },
  rowLabel: {
    color: COLORS.muted,
    fontSize: 10,
    flex: 1,
  },
  rowValue: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
    flex: 1,
    textAlign: "right",
  },
  thankYou: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "900",
    textAlign: "center",
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "900",
  },
});
