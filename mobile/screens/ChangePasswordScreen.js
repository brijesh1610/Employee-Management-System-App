import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from "react-native";

import { Eye, EyeOff } from "lucide-react-native";
import { apiRequest } from "../services/api";

function PasswordInput({
  placeholder,
  value,
  onChangeText,
  visible,
  onToggle,
}) {
  return (
    <View className="flex-row items-center bg-white border border-slate-300 rounded-xl px-4 mb-4">
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!visible}
        autoCapitalize="none"
        className="flex-1 py-4 text-slate-800"
      />

      <Pressable onPress={onToggle} hitSlop={10}>
        {visible ? (
          <EyeOff size={22} color="#64748b" />
        ) : (
          <Eye size={22} color="#64748b" />
        )}
      </Pressable>
    </View>
  );
}

export default function ChangePasswordScreen({navigation}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert("Error", "New password must be at least 8 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New passwords do not match");
      return;
    }

    try {
      setLoading(true);
      Keyboard.dismiss();

      const response = await apiRequest(
        "/employees/change-password",
        {
          method: "POST",
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        },
        true,
      );

      Alert.alert(
        "Success",
        response.message || "Password changed successfully",
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-100"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 30,
      }}
      keyboardShouldPersistTaps="always"
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-2xl font-bold text-slate-800 mb-6 text-center">
        Change Password
      </Text>

      <PasswordInput
        placeholder="Current Password"
        value={currentPassword}
        onChangeText={setCurrentPassword}
        visible={showCurrent}
        onToggle={() => setShowCurrent(!showCurrent)}
      />

      <PasswordInput
        placeholder="New Password"
        value={newPassword}
        onChangeText={setNewPassword}
        visible={showNew}
        onToggle={() => setShowNew(!showNew)}
      />

      <PasswordInput
        placeholder="Confirm New Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        visible={showConfirm}
        onToggle={() => setShowConfirm(!showConfirm)}
      />

      <Pressable
        onPress={handleChangePassword}
        disabled={loading}
        className="bg-blue-600 rounded-xl py-4 items-center"
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text className="text-white font-bold text-base">
            Update Password
          </Text>
        )}
      </Pressable>
      <Pressable
        onPress={() => navigation.goBack()}
        disabled={loading}
        className="bg-red-600 rounded-xl py-4 items-center mt-3"
      >
        <Text className="text-white font-bold text-base">Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}
