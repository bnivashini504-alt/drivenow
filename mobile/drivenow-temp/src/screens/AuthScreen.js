
import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import {
  registerUser,
  loginUser,
} from "../services/authService";

import {
  validateRegistration,
  validateLogin,
} from "../utils/validation";

const COLORS = {
  primary: "#182B49",
  secondary: "#345B86",
  accent: "#E8A23A",
  background: "#E9EDF5",
  white: "#FFFFFF",
  text: "#18212F",
  muted: "#8994A5",
  border: "#E8ECF2",
  red: "#C83E4D",
  green: "#21865A",
};

// INPUT FIELD

function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry,
  onToggleSecure,
  keyboardType,
  autoCapitalize,
  maxLength,
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputBox,
          error && styles.inputError,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.muted}
          style={styles.input}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType || "default"}
          autoCapitalize={autoCapitalize || "sentences"}
          autoCorrect={false}
          maxLength={maxLength}
        />

        {onToggleSecure && (
          <Pressable onPress={onToggleSecure}>
            <Text style={styles.showPassword}>
              {secureTextEntry ? "SHOW" : "HIDE"}
            </Text>
          </Pressable>
        )}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
    </View>
  );
}

// AUTH SCREEN

export default function AuthScreen({
  mode,
  onModeChange,
  onRegistered,
  onLoginSuccess,
}) {
  const isRegister = mode === "register";

  // WEB BACKGROUND

  useEffect(() => {
    if (Platform.OS === "web") {
      document.documentElement.style.backgroundColor = "#E9EDF5";
      document.body.style.backgroundColor = "#E9EDF5";
      document.body.style.margin = "0";
      document.body.style.padding = "0";

      const root = document.getElementById("root");

      if (root) {
        root.style.backgroundColor = "#E9EDF5";
        root.style.minHeight = "100vh";
      }
    }
  }, []);

  // FORM VALUES

  const [values, setValues] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // UPDATE INPUT

  function updateField(field, value) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));

    setServerError("");
    setSuccessMessage("");
  }

  // LOGIN / REGISTER SUBMIT

  async function handleSubmit() {
    const cleaned = {
      ...values,
      full_name: values.full_name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
    };

    const validationErrors = isRegister
      ? validateRegistration(cleaned)
      : validateLogin(cleaned);

    setErrors(validationErrors);
    setServerError("");
    setSuccessMessage("");

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        await registerUser(cleaned);

        await onRegistered(cleaned.email);

        setValues({
          full_name: "",
          email: cleaned.email,
          phone: "",
          password: "",
          confirm_password: "",
        });

        setSuccessMessage(
          "Account created successfully. Please log in."
        );
      } else {
        const result = await loginUser({
          email: cleaned.email,
          password: cleaned.password,
        });

        await onLoginSuccess(result);
      }
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        ...(error.fieldErrors || {}),
      }));

      setServerError(error.message);
    } finally {
      setLoading(false);
    }
  }

  // SWITCH LOGIN / REGISTER

  function switchMode(nextMode) {
    setErrors({});
    setServerError("");
    setSuccessMessage("");

    onModeChange(nextMode);
  }

  return (
    <View style={styles.page}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <KeyboardAvoidingView
        style={styles.authPanel}
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* BRAND */}

          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>D</Text>
            </View>

            <View>
              <Text style={styles.brandName}>
                DriveNow
              </Text>

              <Text style={styles.brandTagline}>
                YOUR JOURNEY, YOUR WAY
              </Text>
            </View>
          </View>

          {/* INTRODUCTION */}

          <View style={styles.hero}>
            <View style={styles.eyebrow}>
              <View style={styles.eyebrowDot} />

              <Text style={styles.eyebrowText}>
                DRIVE YOUR WAY
              </Text>
            </View>

            <Text style={styles.heading}>
              {isRegister
                ? "Create your\nDriveNow account."
                : "Welcome back\nto DriveNow."}
            </Text>

            <Text style={styles.subtitle}>
              {isRegister
                ? "A simpler way to discover, book and enjoy your next ride."
                : "Sign in to continue exploring cars and planning your journey."}
            </Text>
          </View>

          {/* FORM CARD */}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {isRegister
                ? "Create Account"
                : "Customer Login"}
            </Text>

            <Text style={styles.cardSubtitle}>
              {isRegister
                ? "Enter your details to get started."
                : "Enter your registered email and password."}
            </Text>

            {/* SUCCESS MESSAGE */}

            {successMessage ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>
                  {successMessage}
                </Text>
              </View>
            ) : null}

            {/* SERVER ERROR */}

            {serverError ? (
              <View style={styles.errorBox}>
                <Text style={styles.serverError}>
                  {serverError}
                </Text>
              </View>
            ) : null}

            {/* REGISTER FIELDS */}

            {isRegister && (
              <>
                <InputField
                  label="FULL NAME"
                  value={values.full_name}
                  onChangeText={(v) =>
                    updateField("full_name", v)
                  }
                  placeholder="Enter your full name"
                  error={errors.full_name}
                  maxLength={120}
                />

                <InputField
                  label="EMAIL ADDRESS"
                  value={values.email}
                  onChangeText={(v) =>
                    updateField("email", v)
                  }
                  placeholder="name@example.com"
                  error={errors.email}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  maxLength={255}
                />

                <InputField
                  label="PHONE NUMBER"
                  value={values.phone}
                  onChangeText={(v) =>
                    updateField("phone", v.replace(/\D/g, ""))
                  }
                  placeholder="10-digit mobile number"
                  error={errors.phone}
                  keyboardType="number-pad"
                  autoCapitalize="none"
                  maxLength={10}
                />

                <InputField
                  label="PASSWORD"
                  value={values.password}
                  onChangeText={(v) =>
                    updateField("password", v)
                  }
                  placeholder="Create a strong password"
                  error={errors.password}
                  secureTextEntry={!showPassword}
                  onToggleSecure={() =>
                    setShowPassword((v) => !v)
                  }
                  autoCapitalize="none"
                />

                <Text style={styles.passwordHint}>
                  8+ characters, uppercase, lowercase,
                  number and special character.
                </Text>

                <InputField
                  label="CONFIRM PASSWORD"
                  value={values.confirm_password}
                  onChangeText={(v) =>
                    updateField("confirm_password", v)
                  }
                  placeholder="Enter your password again"
                  error={errors.confirm_password}
                  secureTextEntry={!showConfirm}
                  onToggleSecure={() =>
                    setShowConfirm((v) => !v)
                  }
                  autoCapitalize="none"
                />
              </>
            )}

            {/* LOGIN FIELDS */}

            {!isRegister && (
              <>
                <InputField
                  label="EMAIL ADDRESS"
                  value={values.email}
                  onChangeText={(v) =>
                    updateField("email", v)
                  }
                  placeholder="name@example.com"
                  error={errors.email}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <InputField
                  label="PASSWORD"
                  value={values.password}
                  onChangeText={(v) =>
                    updateField("password", v)
                  }
                  placeholder="Enter your password"
                  error={errors.password}
                  secureTextEntry={!showPassword}
                  onToggleSecure={() =>
                    setShowPassword((v) => !v)
                  }
                  autoCapitalize="none"
                />
              </>
            )}

            {/* SUBMIT BUTTON */}

            <Pressable
              style={[
                styles.submitButton,
                loading && styles.disabledButton,
              ]}
              disabled={loading}
              onPress={handleSubmit}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>
                  {isRegister
                    ? "CREATE ACCOUNT     →"
                    : "SIGN IN     →"}
                </Text>
              )}
            </Pressable>

            {/* SWITCH FORM */}

            <View style={styles.switchRow}>
              <Text style={styles.switchText}>
                {isRegister
                  ? "Already have an account?"
                  : "New to DriveNow?"}
              </Text>

              <Pressable
                disabled={loading}
                onPress={() =>
                  switchMode(
                    isRegister ? "login" : "register"
                  )
                }
              >
                <Text style={styles.switchAction}>
                  {isRegister
                    ? " Sign In"
                    : " Create Account"}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* FOOTER */}

          <Text style={styles.footer}>
            SECURE ACCOUNT ACCESS · DRIVENOW
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// STYLES

const styles = StyleSheet.create({

  // OUTER BACKGROUND

  page: {
    flex: 1,
    width: "100%",
    backgroundColor: "#E9EDF5",
    alignItems: "center",
  },

  // FULL WHITE PANEL WITH BORDER AND SHADOW

  authPanel: {
    flex: 1,
    width: "100%",
    maxWidth: 580,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D5DCE8",

    shadowColor: "#182B49",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 7,
  },

  // SCROLL VIEW

  scrollView: {
    flex: 1,
    width: "100%",
    backgroundColor: "#FFFFFF",
  },

  scroll: {
    flexGrow: 1,
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 35,
    backgroundColor: "#FFFFFF",
  },

  // BRAND

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 35,
  },

  logo: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  logoText: {
    color: COLORS.accent,
    fontSize: 27,
    fontWeight: "900",
  },

  brandName: {
    color: COLORS.primary,
    fontSize: 21,
    fontWeight: "900",
  },

  brandTagline: {
    color: COLORS.muted,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginTop: 3,
  },

  // HERO

  hero: {
    marginBottom: 25,
  },

  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#FFF3DF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 15,
  },

  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.accent,
    marginRight: 8,
  },

  eyebrowText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.3,
  },

  heading: {
    color: COLORS.primary,
    fontSize: 33,
    lineHeight: 40,
    fontWeight: "900",
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },

  // FORM CARD

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    padding: 21,
    borderWidth: 1,
    borderColor: "#DCE2EC",

    shadowColor: "#182B49",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  cardTitle: {
    color: COLORS.primary,
    fontSize: 21,
    fontWeight: "900",
  },

  cardSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 6,
    marginBottom: 23,
  },

  // INPUTS

  fieldGroup: {
    marginBottom: 16,
  },

  label: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 8,
  },

  inputBox: {
    minHeight: 51,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: "#FBFCFE",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },

  inputError: {
    borderColor: COLORS.red,
  },

  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    paddingVertical: 12,
  },

  showPassword: {
    color: COLORS.secondary,
    fontSize: 9,
    fontWeight: "900",
    paddingLeft: 10,
  },

  errorText: {
    color: COLORS.red,
    fontSize: 10,
    marginTop: 6,
    lineHeight: 15,
  },

  passwordHint: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: -8,
    marginBottom: 15,
  },

  // SUCCESS MESSAGE

  successBox: {
    backgroundColor: "#EFFAF4",
    borderRadius: 10,
    padding: 11,
    marginBottom: 15,
  },

  successText: {
    color: COLORS.green,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: "700",
  },

  // ERROR MESSAGE

  errorBox: {
    backgroundColor: "#FFF2F2",
    borderRadius: 10,
    padding: 11,
    marginBottom: 15,
  },

  serverError: {
    color: COLORS.red,
    fontSize: 11,
    lineHeight: 17,
  },

  // SUBMIT BUTTON

  submitButton: {
    minHeight: 54,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  submitText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
  },

  // SWITCH LOGIN / REGISTER

  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
    flexWrap: "wrap",
  },

  switchText: {
    color: COLORS.muted,
    fontSize: 11,
  },

  switchAction: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "900",
  },

  // FOOTER

  footer: {
    color: "#A3ACB9",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.2,
    textAlign: "center",
    marginTop: 25,
  },

});
