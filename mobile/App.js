import React, { useState, useEffect } from "react";
import { apiRequest } from "./services/api";
import * as SecureStore from "expo-secure-store";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AdminDashboard from "./screens/AdminDashboard";
import EmployeeDashboard from "./screens/EmployeeDashboard";
import AttendanceScreen from "./screens/AttendanceScreen";
import GPSTrackingScreen from "./screens/GPSTrackingScreen";
const Stack = createNativeStackNavigator();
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

import { SafeAreaView } from "react-native-safe-area-context";
import "./global.css";
import { Eye, EyeOff } from "lucide-react-native";
function LoginScreen({ navigation }) {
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

  const [role, setRole] = useState("Employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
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

      console.log("LOGIN SUCCESS:", data.user);

      navigation.replace(
        role === "Admin" ? "AdminDashboard" : "EmployeeDashboard",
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
              <Pressable className="items-end mt-4 mb-6">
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

function AuthCheckScreen({ navigation }) {
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await SecureStore.getItemAsync("authToken");
        const userData = await SecureStore.getItemAsync("userData");

        if (!token || !userData) {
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
        } else {
          await apiRequest("/employees/profile", { method: "GET" }, true);
        }
        navigation.replace(
          user.role === "Admin" ? "AdminDashboard" : "EmployeeDashboard",
        );
      } catch (error) {
        await SecureStore.deleteItemAsync("authToken");
        await SecureStore.deleteItemAsync("userData");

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
      </Stack.Navigator>
    </NavigationContainer>
  );
}
