
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";

const COLORS = {
  primary: "#182B49",
  secondary: "#345B86",
  accent: "#E8A23A",
  white: "#FFFFFF",
  muted: "#8994A5",
  border: "#E8ECF2",
  background: "#F5F7FA",
};

export default function PaymentScreen({
  booking,
  onBack,
  onPaymentSuccess,
}) {
  const [method, setMethod] = useState("UPI");

  if (!booking) return null;

  const amount = Number(booking.total_amount || 0);

  const methods = ["UPI", "Card", "Net Banking"];

  function handlePayment() {
    if (amount <= 0) return;

    // Demo payment only. No real money is charged.
    const paymentDetails = {
      payment_method: method,
      payment_status: "success",
      transaction_id: `DEMO-${Date.now()}`,
      paid_at: new Date().toISOString(),
    };

    onPaymentSuccess?.(paymentDetails);
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <Pressable onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>← Back to Booking Details</Text>
      </Pressable>

      <Text style={styles.title}>Payment</Text>
      <Text style={styles.subtitle}>
        Choose your preferred payment method.
      </Text>

      <View style={styles.amountCard}>
        <Text style={styles.amountLabel}>TOTAL PAYABLE</Text>
        <Text style={styles.amount}>
          ₹{amount.toLocaleString("en-IN")}
        </Text>
        <Text style={styles.amountHint}>
          {booking.car_name || "DriveNow booking"}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Select Payment Method</Text>

      {methods.map((item) => (
        <Pressable
          key={item}
          onPress={() => setMethod(item)}
          style={[
            styles.methodCard,
            method === item && styles.methodSelected,
          ]}
        >
          <View style={styles.methodLeft}>
            <View style={styles.radioOuter}>
              {method === item && <View style={styles.radioInner} />}
            </View>

            <View>
              <Text style={styles.methodName}>{item}</Text>
              <Text style={styles.methodHint}>
                {item === "UPI"
                  ? "Pay using UPI"
                  : item === "Card"
                  ? "Credit or debit card"
                  : "Pay through your bank"}
              </Text>
            </View>
          </View>

          <Text style={styles.methodArrow}>›</Text>
        </Pressable>
      ))}

      <View style={styles.secureNote}>
        <Text style={styles.secureTitle}>Demo payment mode</Text>
        <Text style={styles.secureText}>
          This button simulates a successful payment for testing.
          It does not charge money or connect to a payment gateway.
        </Text>
      </View>

      <Pressable
        style={styles.payButton}
        onPress={handlePayment}
        disabled={amount <= 0}
      >
        <Text style={styles.payButtonText}>
          Simulate Payment · ₹{amount.toLocaleString("en-IN")}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 30,
  },
  backButton: {
    paddingVertical: 12,
    alignSelf: "flex-start",
  },
  backText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "800",
  },
  title: {
    color: COLORS.primary,
    fontSize: 27,
    fontWeight: "900",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 7,
    marginBottom: 22,
  },
  amountCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 25,
  },
  amountLabel: {
    color: "#C7D2E0",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  amount: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "900",
    marginTop: 9,
  },
  amountHint: {
    color: "#C7D2E0",
    fontSize: 11,
    marginTop: 7,
  },
  sectionTitle: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 13,
  },
  methodCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    padding: 16,
    marginBottom: 11,
  },
  methodSelected: {
    borderColor: COLORS.secondary,
    backgroundColor: "#F0F3F8",
  },
  methodLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  radioOuter: {
    width: 19,
    height: 19,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 6,
    backgroundColor: COLORS.secondary,
  },
  methodName: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "900",
  },
  methodHint: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  methodArrow: {
    color: COLORS.secondary,
    fontSize: 22,
    position: "absolute",
    right: 16,
    top: 12,
  },
  secureNote: {
    backgroundColor: "#FFF7E9",
    borderRadius: 11,
    padding: 14,
    marginTop: 9,
  },
  secureTitle: {
    color: "#95600D",
    fontSize: 11,
    fontWeight: "900",
  },
  secureText: {
    color: "#856B42",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  payButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 20,
  },
  payButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "900",
  },
});
