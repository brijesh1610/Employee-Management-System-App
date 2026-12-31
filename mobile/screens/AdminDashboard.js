import React, { useState, useEffect, useCallback } from "react";
import * as SecureStore from "expo-secure-store";

import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { apiRequest } from "../services/api";

export default function AdminDashboard({ navigation }) {
  const [stats, setStats] = useState({
    employees: 0,
    projects: 0,
    attendance: 0,
  });

  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);

      const [employeeData, projectData, attendanceData] = await Promise.all([
        apiRequest("/employees", { method: "GET" }, true),
        apiRequest("/projects", { method: "GET" }, true),
        apiRequest("/attendance", { method: "GET" }, true),
      ]);

      setStats({
        employees: employeeData.count ?? employeeData.employees?.length ?? 0,
        projects:
          projectData.totalProjects ?? projectData.projects?.length ?? 0,
        attendance:
          attendanceData.totalRecords ?? attendanceData.attendance?.length ?? 0,
      });
    } catch (error) {
      Alert.alert("Error", error.message || "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogout = async () => {
    try {
      await SecureStore.deleteItemAsync("authToken");
      await SecureStore.deleteItemAsync("userData");
      navigation.replace("Login");
    } catch (error) {
      Alert.alert("Error", "Unable to logout");
    }
  };

  const StatCard = ({ title, value }) => (
    <View className="bg-white rounded-2xl p-5 mb-4 border border-slate-200">
      <Text className="text-slate-500 font-medium">{title}</Text>
      <Text className="text-3xl font-bold text-slate-800 mt-2">{value}</Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-6 py-8">
          {/* HEADER */}
          <View className="mb-8">
            <View className="bg-blue-600 rounded-lg px-3 py-2 mb-4 self-center">
              <Text className="text-white text-sm font-bold">EMS</Text>
            </View>

            <Text className="text-2xl font-bold text-slate-800">
              Admin Dashboard
            </Text>

            <Text className="text-slate-500 mt-2">
              Manage your workplace efficiently
            </Text>
          </View>

          {/* DASHBOARD STATISTICS */}
          <Text className="text-xl font-bold text-slate-800 mb-4">
            Overview
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color="#2563EB" />
          ) : (
            <>
              <StatCard title="Total Employees" value={stats.employees} />
              <StatCard title="Total Projects" value={stats.projects} />
              <StatCard title="Attendance Records" value={stats.attendance} />
            </>
          )}

          {/* REFRESH BUTTON */}
          <Pressable
            onPress={loadDashboard}
            className="bg-blue-600 rounded-xl py-4 items-center mt-2"
          >
            <Text className="text-white font-bold">Refresh Dashboard</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate("GPSTracking")}
            className="bg-slate-800 rounded-xl py-4 items-center mt-4"
          >
            <Text className="text-white font-bold">GPS Tracking</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate("AdminAttendance")}
            className="bg-indigo-600 rounded-xl py-4 items-center mt-4"
          >
            <Text className="text-white font-bold">Attendance Management</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate("AdminProjects")}
            className="bg-emerald-600 rounded-xl py-4 items-center mt-4"
          >
            <Text className="text-white font-bold">Project Management</Text>
          </Pressable>
          {/* LOGOUT BUTTON */}
          <Pressable
            onPress={handleLogout}
            className="bg-red-600 rounded-xl py-4 items-center mt-4"
          >
            <Text className="text-white font-bold">Logout</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
