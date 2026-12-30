import React from "react";
import * as SecureStore from "expo-secure-store";

import { View, Text, Pressable, ScrollView, Alert } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { stopGPSTracking } from "../services/gpsTracking";

export default function EmployeeDashboard({ navigation }) {
  const handleLogout = async () => {
    try {
      // STOP GPS TRACKING
      stopGPSTracking();

      // CLEAR SAVED LOGIN DATA
      await SecureStore.deleteItemAsync("authToken");
      await SecureStore.deleteItemAsync("userData");

      // NAVIGATE TO LOGIN
      navigation.replace("Login");
    } catch (error) {
      Alert.alert("Error", "Unable to logout");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-6 py-8">
          <View className="items-center mb-8">
            <View className="bg-blue-600 rounded-lg px-3 py-2 mb-5">
              <Text className="text-white text-sm font-bold">EMS</Text>
            </View>

            <Text className="text-2xl font-bold text-slate-800">
              Employee Dashboard
            </Text>

            <Text className="text-slate-500 mt-2 text-center">
              Welcome to EMS Employee Panel
            </Text>
          </View>

          <View className="bg-white rounded-2xl p-5 border border-slate-200">
            <Text className="text-lg font-bold text-slate-800">
              Welcome Employee!
            </Text>

            <Text className="text-slate-500 mt-2">
              Manage your work and attendance from here.
            </Text>
          </View>

          {/* DASHBOARD BUTTONS */}
          <View className="mt-auto pt-8">
            {/* MY PROFILE */}
            <Pressable
              onPress={() => navigation.navigate("EmployeeProfile")}
              className="bg-white border border-slate-200 rounded-xl px-8 py-4 items-center mb-4"
            >
              <Text className="text-slate-800 font-bold text-base">
                My Profile
              </Text>
            </Pressable>
            {/* CHANGE PASSWORD */}
            <Pressable
              onPress={() => navigation.navigate("ChangePassword")}
              className="bg-white border border-slate-200 rounded-xl px-8 py-4 items-center mb-4"
            >
              <Text className="text-slate-800 font-bold text-base">
                Change Password
              </Text>
            </Pressable>
            
            <Pressable
              onPress={() => navigation.navigate("Attendance")}
              className="bg-blue-600 rounded-xl px-8 py-4 items-center mb-4"
            >
              <Text className="text-white font-bold text-base">
                My Attendance
              </Text>
            </Pressable>

            <Pressable
              onPress={handleLogout}
              className="bg-red-600 rounded-xl px-8 py-4 items-center"
            >
              <Text className="text-white font-bold text-base">Logout</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
