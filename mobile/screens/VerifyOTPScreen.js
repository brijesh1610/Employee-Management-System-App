
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { apiRequest } from "../services/api";

const OTP_LENGTH = 4;

export default function VerifyOTPScreen({ navigation, route }) {
  const { email } = route.params;

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef([]);

  const handleOtpChange = (value, index) => {
    const digit = value.replace(/\D/g, "");

    if (digit.length > 1) {
      const digits = digit.slice(0, OTP_LENGTH).split("");
      const updatedOtp = Array(OTP_LENGTH).fill("");

      digits.forEach((item, i) => {
        updatedOtp[i] = item;
      });

      setOtp(updatedOtp);
      inputRefs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
      return;
    }

    const updatedOtp = [...otp];
    updatedOtp[index] = digit;
    setOtp(updatedOtp);

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const enteredOtp = otp.join("");

    if (!/^\d{4}$/.test(enteredOtp)) {
      Alert.alert("Invalid OTP", "Please enter the complete 4-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({
          email,
          otp: enteredOtp,
        }),
      });

      if (!data.resetToken) {
        throw new Error("Reset token not received from server.");
      }

      navigation.navigate("ResetPassword", {
        email,
        resetToken: data.resetToken,
      });
    } catch (error) {
      Alert.alert("Verification Failed", error.message || "Invalid OTP.");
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
              <Text className="text-blue-600 font-semibold">← Back</Text>
            </Pressable>

            <View className="bg-white rounded-2xl p-6">
              <Text className="text-2xl font-bold text-slate-800 mb-2">
                Verify OTP
              </Text>

              <Text className="text-slate-500 mb-8">
                Enter the 4-digit OTP sent to your configured Gmail account.
              </Text>

              <Text className="text-slate-700 font-semibold mb-4">
                One-Time Password
              </Text>

              <View className="flex-row justify-between mb-8">
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => (inputRefs.current[index] = ref)}
                    className="w-[22%] h-16 border border-slate-300 rounded-xl text-center text-2xl font-bold text-slate-800"
                    keyboardType="number-pad"
                    maxLength={1}
                    value={digit}
                    onChangeText={(value) =>
                      handleOtpChange(value, index)
                    }
                    onKeyPress={({ nativeEvent }) => {
                      if (
                        nativeEvent.key === "Backspace" &&
                        !otp[index] &&
                        index > 0
                      ) {
                        inputRefs.current[index - 1]?.focus();
                      }
                    }}
                    selectTextOnFocus
                  />
                ))}
              </View>

              <Pressable
                onPress={handleVerifyOtp}
                disabled={loading}
                className={`rounded-xl py-4 items-center ${
                  loading ? "bg-blue-400" : "bg-blue-600"
                }`}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-white font-bold text-lg">
                    Verify OTP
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
