
import React, { useState } from "react";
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
import { Eye, EyeOff } from "lucide-react-native";

import { apiRequest } from "../services/api";

export default function ResetPasswordScreen({ navigation, route }) {
  const { email, resetToken } = route.params;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert("Required", "Please enter both passwords.");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert("Invalid Password", "Password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Password Mismatch", "Both passwords must match.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          email,
          resetToken,
          newPassword,
          confirmPassword,
        }),
      });

      Alert.alert(
        "Success",
        data.message || "Password reset successfully.",
        [
          {
            text: "Go to Login",
            onPress: () => navigation.popToTop(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Reset Failed",
        error.message || "Unable to reset password."
      );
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
            <View className="bg-white rounded-2xl p-6">
              <Text className="text-2xl font-bold text-slate-800 mb-2">
                Reset Password
              </Text>

              <Text className="text-slate-500 mb-6">
                Create a new password for your employee account.
              </Text>

              <Text className="text-slate-700 font-semibold mb-2">
                New Password
              </Text>

              <View className="flex-row items-center border border-slate-300 rounded-xl px-4 mb-5">
                <TextInput
                  className="flex-1 py-4 text-slate-800"
                  placeholder="Enter new password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showNewPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  autoCapitalize="none"
                />

                <Pressable
                  onPress={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff size={22} color="#64748B" />
                  ) : (
                    <Eye size={22} color="#64748B" />
                  )}
                </Pressable>
              </View>

              <Text className="text-slate-700 font-semibold mb-2">
                Confirm Password
              </Text>

              <View className="flex-row items-center border border-slate-300 rounded-xl px-4 mb-6">
                <TextInput
                  className="flex-1 py-4 text-slate-800"
                  placeholder="Confirm new password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  autoCapitalize="none"
                />

                <Pressable
                  onPress={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={22} color="#64748B" />
                  ) : (
                    <Eye size={22} color="#64748B" />
                  )}
                </Pressable>
              </View>

              <Text className="text-xs text-slate-500 mb-5">
                Password must contain at least 8 characters.
              </Text>

              <Pressable
                onPress={handleResetPassword}
                disabled={loading}
                className={`rounded-xl py-4 items-center ${
                  loading ? "bg-blue-400" : "bg-blue-600"
                }`}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-white font-bold text-lg">
                    Reset Password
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
