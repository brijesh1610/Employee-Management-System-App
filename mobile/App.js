import React, { useState } from "react";
import { apiRequest } from "./services/api";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import "./global.css";
import { Eye, EyeOff } from "lucide-react-native";
export default function App() {
  const [role, setRole] = useState("Employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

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

    // Password must contain at least one number
    if (!/\d/.test(password)) {
      alert("Password must contain at least one number");
      return;
    }

    // Password must contain at least 6 characters
    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
          role,
        }),
      });
      alert(data.message || "Login successful!");
      console.log("LOGIN RESPONSE:", data);
    } catch (error) {
      alert(error.message || "Login failed");
      console.log("LOGIN ERROR:", error.message);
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
              <View className="bg-blue-600 rounded-2xl p-5 mb-4">
                <Text className="text-white text-3xl font-bold">EMS</Text>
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
                className="bg-blue-600 rounded-xl py-4 items-center active:bg-blue-700"
              >
                <Text className="text-white font-bold text-lg">Login</Text>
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
