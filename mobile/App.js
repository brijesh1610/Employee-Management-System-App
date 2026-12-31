import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";

import * as SecureStore from "expo-secure-store";
import { SafeAreaView } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Eye, EyeOff } from "lucide-react-native";

import "./global.css";

import { apiRequest, getJwtExpiryStatus } from "./services/api";
import { startGPSTracking, stopGPSTracking } from "./services/gpsTracking";

import AdminDashboard from "./screens/AdminDashboard";
import EmployeeDashboard from "./screens/EmployeeDashboard";
import AttendanceScreen from "./screens/AttendanceScreen";
import GPSTrackingScreen from "./screens/GPSTrackingScreen";
import AdminAttendanceScreen from "./screens/AdminAttendanceScreen";
import EmployeeProfileScreen from "./screens/EmployeeProfileScreen";
import ChangePasswordScreen from "./screens/ChangePasswordScreen";
import ForgotPasswordScreen from "./screens/ForgotPasswordScreen";
import VerifyOTPScreen from "./screens/VerifyOTPScreen";
import ResetPasswordScreen from "./screens/ResetPasswordScreen";
import AdminProjectsScreen from "./screens/AdminProjectsScreen.js";
const Stack = createNativeStackNavigator();

// CHECK TODAY'S ATTENDANCE AND GPS STATUS
const checkEmployeeAttendance = async () => {
  try {
    const attendanceData = await apiRequest(
      "/attendance/history",
      { method: "GET" },
      true,
    );

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());

    const todayRecord = (attendanceData.attendance || []).find(
      (record) => record.attendanceDate === today,
    );

    if (todayRecord?.checkIn && !todayRecord?.checkOut) {
      startGPSTracking();
      console.log("Employee is checked in. GPS tracking resumed.");
    } else {
      stopGPSTracking();
      console.log("Employee is not checked in. GPS tracking stopped.");
    }
  } catch (error) {
    stopGPSTracking();
    console.log("Attendance check error:", error.message);
  }
};

// LOGIN SCREEN
function LoginScreen({ navigation }) {
  const [role, setRole] = useState("Employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const checkSavedLogin = async () => {
    try {
      const token = await SecureStore.getItemAsync("authToken");
      const userData = await SecureStore.getItemAsync("userData");

      console.log("TOKEN EXISTS:", !!token);
      console.log("SAVED USER:", userData ? JSON.parse(userData) : null);
    } catch (error) {
      console.log("STORAGE ERROR:", error.message);
    }
  };

  const handleLogin = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password");
      return;
    }

    if (!emailRegex.test(email.trim())) {
      alert("Please enter a valid email address");
      return;
    }

    if (!password.trim()) {
      alert("Please enter your password");
      return;
    }

    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
          role,
        }),
      });

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server");
      }

      // SAVE JWT TOKEN SECURELY
      await SecureStore.setItemAsync("authToken", data.token);

      // SAVE USER DETAILS
      await SecureStore.setItemAsync("userData", JSON.stringify(data.user));

      await checkSavedLogin();

      // CHECK ATTENDANCE AFTER EMPLOYEE LOGIN
      if (data.user.role === "Employee") {
        await checkEmployeeAttendance();
      } else {
        stopGPSTracking();
      }

      console.log("LOGIN SUCCESS:", data.user);

      navigation.replace(
        data.user.role === "Admin" ? "AdminDashboard" : "EmployeeDashboard",
      );
    } catch (error) {
      alert(error.message || "Login failed");
      console.log("LOGIN ERROR:", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 justify-center px-6 py-10">
            {/* App Header */}
            <View className="items-center mb-10">
              <View className="bg-blue-600 rounded-lg px-3 py-2 mb-4 self-center">
                <Text className="text-white text-sm font-bold">EMS</Text>
              </View>

              <Text className="text-2xl font-bold text-slate-800">
                Employee Management
              </Text>

              <Text className="text-slate-500 mt-2">
                Manage your workplace efficiently
              </Text>
            </View>

            {/* Login Form */}
            <View className="bg-white rounded-2xl p-6">
              <Text className="text-2xl font-bold text-slate-800 mb-2">
                Welcome Back!
              </Text>

              <Text className="text-slate-500 mb-6">
                Please login to your account
              </Text>

              {/* ROLE SELECTION */}
              <View className="flex-row bg-slate-100 rounded-xl p-1 mb-6">
                <Pressable
                  onPress={() => setRole("Admin")}
                  className={`flex-1 py-3 rounded-lg items-center ${
                    role === "Admin" ? "bg-blue-600" : ""
                  }`}
                >
                  <Text
                    className={`font-semibold ${
                      role === "Admin" ? "text-white" : "text-slate-600"
                    }`}
                  >
                    Admin
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setRole("Employee")}
                  className={`flex-1 py-3 rounded-lg items-center ${
                    role === "Employee" ? "bg-blue-600" : ""
                  }`}
                >
                  <Text
                    className={`font-semibold ${
                      role === "Employee" ? "text-white" : "text-slate-600"
                    }`}
                  >
                    Employee
                  </Text>
                </Pressable>
              </View>

              {/* Email */}
              <Text className="text-slate-700 font-semibold mb-2">
                Email Address
              </Text>

              <TextInput
                className="border border-slate-300 rounded-xl px-4 py-4 mb-5 text-slate-800"
                placeholder="Enter your email"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              {/* Password */}
              <Text className="text-slate-700 font-semibold mb-2">
                Password
              </Text>

              <View className="flex-row items-center border border-slate-300 rounded-xl px-4 mb-5">
                <TextInput
                  className="flex-1 py-4 text-slate-800"
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />

                <Pressable onPress={() => setShowPassword(!showPassword)}>
                  {showPassword ? (
                    <EyeOff size={22} color="#64748B" />
                  ) : (
                    <Eye size={22} color="#64748B" />
                  )}
                </Pressable>
              </View>

              {/* Forgot Password */}
              <Pressable
                onPress={() => navigation.navigate("ForgotPassword")}
                className="items-end mt-4 mb-6"
              >
                <Text className="text-blue-600 font-semibold">
                  Forgot Password?
                </Text>
              </Pressable>

              {/* Login Button */}
              <Pressable
                onPress={handleLogin}
                disabled={loading}
                className={`rounded-xl py-4 items-center ${
                  loading ? "bg-blue-400" : "bg-blue-600 active:bg-blue-700"
                }`}
              >
                <Text className="text-white font-bold text-lg">
                  {loading ? "Logging in..." : "Login"}
                </Text>
              </Pressable>
            </View>

            {/* Footer */}
            <Text className="text-center text-slate-500 mt-8">
              Employee Management System
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// AUTH CHECK SCREEN
function AuthCheckScreen({ navigation }) {
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await SecureStore.getItemAsync("authToken");
        const userData = await SecureStore.getItemAsync("userData");

        if (!token || !userData) {
          stopGPSTracking();
          navigation.replace("Login");
          return;
        }

        const expiryStatus = getJwtExpiryStatus(token);
        console.log(
          "JWT EXPIRY:",
          expiryStatus.valid
            ? `Valid until ${expiryStatus.expiresAt.toISOString()}`
            : expiryStatus.expired
              ? "Expired"
              : expiryStatus.reason,
        );

        if (expiryStatus.expired || !expiryStatus.valid) {
          await SecureStore.deleteItemAsync("authToken");
          await SecureStore.deleteItemAsync("userData");
          stopGPSTracking();
          navigation.replace("Login");
          return;
        }

        const user = JSON.parse(userData);

        if (!user.role || !["Admin", "Employee"].includes(user.role)) {
          throw new Error("Invalid saved user data");
        }

        // VERIFY SAVED TOKEN WITH BACKEND
        if (user.role === "Admin") {
          await apiRequest("/employees", { method: "GET" }, true);

          stopGPSTracking();
        } else {
          await apiRequest("/employees/profile", { method: "GET" }, true);

          // CHECK ATTENDANCE WITHOUT INVALIDATING LOGIN
          await checkEmployeeAttendance();
        }

        navigation.replace(
          user.role === "Admin" ? "AdminDashboard" : "EmployeeDashboard",
        );
      } catch (error) {
        console.log("AUTH CHECK ERROR:", error.message);

        if (error.status === 401) {
          await SecureStore.deleteItemAsync("authToken");
          await SecureStore.deleteItemAsync("userData");
        }

        stopGPSTracking();
        navigation.replace("Login");
      }
    };

    checkAuth();
  }, [navigation]);

  return (
    <View className="flex-1 bg-slate-100 justify-center items-center">
      <ActivityIndicator size="large" color="#2563EB" />

      <Text className="text-slate-600 mt-4">Checking your session...</Text>
    </View>
  );
}

// MAIN APP
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="AuthCheck"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="AuthCheck" component={AuthCheckScreen} />

        <Stack.Screen name="Login" component={LoginScreen} />

        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />

        <Stack.Screen name="EmployeeDashboard" component={EmployeeDashboard} />

        <Stack.Screen name="Attendance" component={AttendanceScreen} />

        <Stack.Screen name="GPSTracking" component={GPSTrackingScreen} />
        <Stack.Screen
          name="AdminAttendance"
          component={AdminAttendanceScreen}
        />
        <Stack.Screen
          name="EmployeeProfile"
          component={EmployeeProfileScreen}
        />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

        <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        <Stack.Screen name="AdminProjects" component={AdminProjectsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
