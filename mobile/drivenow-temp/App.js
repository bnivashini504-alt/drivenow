
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from "react-native";

import * as SecureStore from "expo-secure-store";

import AuthScreen from "./src/screens/AuthScreen";
import HomeScreen from "./src/screens/HomeScreen";

import { getCurrentUser } from "./src/services/authService";

const TOKEN_KEY = "drivenow_token";
const REGISTERED_KEY = "drivenow_has_registered";

// STORAGE FUNCTIONS
async function getStoredValue(key) {
  if (Platform.OS === "web") {
    return window.localStorage.getItem(key);
  }

  return SecureStore.getItemAsync(key);
}

async function saveStoredValue(key, value) {
  if (Platform.OS === "web") {
    window.localStorage.setItem(key, value);
    return;
  }

  return SecureStore.setItemAsync(key, value);
}

async function removeStoredValue(key) {
  if (Platform.OS === "web") {
    window.localStorage.removeItem(key);
    return;
  }

  return SecureStore.deleteItemAsync(key);
}

export default function App() {
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState("register");
  const [session, setSession] = useState(null);

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const token = await getStoredValue(TOKEN_KEY);

      if (token) {
        const user = await getCurrentUser(token);

        setSession({
          token,
          user,
        });

        return;
      }

      const registered = await getStoredValue(REGISTERED_KEY);

      setMode(registered === "true" ? "login" : "register");

    } catch (error) {
      console.log("Session error:", error.message);

      await removeStoredValue(TOKEN_KEY);

      setSession(null);
      setMode("login");

    } finally {
      setChecking(false);
    }
  }

  // AFTER SUCCESSFUL REGISTRATION
  async function handleRegistered() {
    await saveStoredValue(REGISTERED_KEY, "true");
    setMode("login");
  }

  // AFTER SUCCESSFUL LOGIN
  async function handleLoginSuccess(result) {
    await saveStoredValue(TOKEN_KEY, result.token);

    setSession({
      token: result.token,
      user: result.user,
    });
  }

  // LOGOUT
  async function handleLogout() {
    await removeStoredValue(TOKEN_KEY);

    setSession(null);
    setMode("login");
  }

  // LOADING SCREEN
  if (checking) {
    return (
      <View style={styles.loading}>
        <Text style={styles.logo}>D</Text>

        <Text style={styles.brand}>DriveNow</Text>

        <ActivityIndicator
          color="#E8A23A"
          size="large"
          style={{ marginTop: 20 }}
        />

        <Text style={styles.loadingText}>
          CHECKING YOUR SESSION
        </Text>
      </View>
    );
  }

  // SHOW HOME AFTER SUCCESSFUL LOGIN
  if (session?.token && session?.user) {
    return (
      <HomeScreen
        user={session.user}
        token={session.token}
        onLogout={handleLogout}
      />
    );
  }

  // SHOW REGISTER OR LOGIN
  return (
    <AuthScreen
      mode={mode}
      onModeChange={setMode}
      onRegistered={handleRegistered}
      onLoginSuccess={handleLoginSuccess}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    alignItems: "center",
    justifyContent: "center",
  },

  logo: {
    color: "#E8A23A",
    backgroundColor: "#182B49",
    width: 58,
    height: 58,
    textAlign: "center",
    textAlignVertical: "center",
    borderRadius: 16,
    fontSize: 32,
    fontWeight: "900",
    overflow: "hidden",
  },

  brand: {
    color: "#182B49",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 13,
  },

  loadingText: {
    color: "#8994A5",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginTop: 15,
  },
});
