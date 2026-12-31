
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { apiRequest } from "../services/api";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (!email.trim()) {
      Alert.alert("Required", "Please enter your registered email.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      });

      Alert.alert("Success", data.message || "OTP sent successfully.");

      navigation.navigate("VerifyOTP", {
        email: email.trim().toLowerCase(),
      });
    } catch (error) {
      Alert.alert("Error", error.message || "Unable to send OTP.");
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
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="px-6 py-10">
            <Pressable onPress={() => navigation.goBack()} className="mb-8">
              <Text className="text-blue-600 font-semibold">← Back to Login</Text>
            </Pressable>

            <View className="bg-white rounded-2xl p-6">
              <Text className="text-2xl font-bold text-slate-800 mb-2">
                Forgot Password?
              </Text>

              <Text className="text-slate-500 mb-6">
                Enter your registered employee email to receive an OTP.
              </Text>

              <Text className="text-slate-700 font-semibold mb-2">
                Email Address
              </Text>

              <TextInput
                className="border border-slate-300 rounded-xl px-4 py-4 mb-6 text-slate-800"
                placeholder="Enter your email"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <Pressable
                onPress={handleSendOtp}
                disabled={loading}
                className={`rounded-xl py-4 items-center ${
                  loading ? "bg-blue-400" : "bg-blue-600"
                }`}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-white font-bold text-lg">
                    Send OTP
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
