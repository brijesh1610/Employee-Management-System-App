
import React, { useState, useCallback } from "react";
import { View, Text, Pressable, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import * as Location from "expo-location";

import { apiRequest } from "../services/api";
import {
  startGPSTracking,
  stopGPSTracking,
} from "../services/gpsTracking";

export default function AttendanceScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);
  const [attendanceStatus, setAttendanceStatus] =
    useState("Not Checked In");

  // LOAD TODAY'S ATTENDANCE
  const loadTodayAttendance = useCallback(async () => {
    try {
      const response = await apiRequest(
        "/attendance/history",
        { method: "GET" },
        true
      );

      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());

      const attendanceRecords = response.attendance || [];

      const todayRecord = attendanceRecords.find(
        (record) => record.attendanceDate === today
      );

      if (todayRecord) {
        setCheckInTime(
          todayRecord.checkIn
            ? new Date(todayRecord.checkIn)
            : null
        );

        setCheckOutTime(
          todayRecord.checkOut
            ? new Date(todayRecord.checkOut)
            : null
        );

        setAttendanceStatus(
          todayRecord.checkIn ? "Present" : "Not Checked In"
        );

        // RESUME OR STOP GPS TRACKING
        if (todayRecord.checkIn && !todayRecord.checkOut) {
          startGPSTracking();
        } else {
          stopGPSTracking();
        }
      } else {
        setCheckInTime(null);
        setCheckOutTime(null);
        setAttendanceStatus("Not Checked In");

        stopGPSTracking();
      }
    } catch (error) {
      Alert.alert("Attendance Error", error.message);
    }
  }, []);

  // RELOAD ATTENDANCE WHEN SCREEN GETS FOCUS
  useFocusEffect(
    useCallback(() => {
      loadTodayAttendance();
    }, [loadTodayAttendance])
  );

  // HANDLE CHECK-IN
  const handleCheckIn = async () => {
    try {
      setLoading(true);

      // REQUEST GPS PERMISSION
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is required for attendance."
        );
        return;
      }

      // GET CURRENT GPS LOCATION
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = location.coords;

      // SEND LOCATION TO BACKEND
      const response = await apiRequest(
        "/attendance/check-in",
        {
          method: "POST",
          body: JSON.stringify({
            latitude,
            longitude,
          }),
        },
        true
      );

      setCheckInTime(new Date(response.attendance.checkIn));
      setCheckOutTime(null);
      setAttendanceStatus("Present");

      // START AUTOMATIC GPS TRACKING
      startGPSTracking();

      Alert.alert("Success", response.message);
    } catch (error) {
      Alert.alert("Check-In Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  // HANDLE CHECK-OUT
  const handleCheckOut = async () => {
    try {
      setLoading(true);

      // REQUEST GPS PERMISSION
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is required for attendance."
        );
        return;
      }

      // GET CURRENT GPS LOCATION
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = location.coords;

      // SEND LOCATION TO BACKEND
      const response = await apiRequest(
        "/attendance/check-out",
        {
          method: "POST",
          body: JSON.stringify({
            latitude,
            longitude,
          }),
        },
        true
      );

      setCheckOutTime(new Date(response.attendance.checkOut));

      // STOP AUTOMATIC GPS TRACKING
      stopGPSTracking();

      Alert.alert("Success", response.message);
    } catch (error) {
      Alert.alert("Check-Out Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-6 py-8">

          {/* EMS LOGO */}
          <View className="items-center mb-8">
            <View className="bg-blue-600 rounded-lg px-3 py-2 mb-5">
              <Text className="text-white text-sm font-bold">
                EMS
              </Text>
            </View>

            <Text className="text-2xl font-bold text-slate-800">
              My Attendance
            </Text>

            <Text className="text-slate-500 mt-2">
              Track your daily attendance
            </Text>
          </View>

          {/* TODAY'S ATTENDANCE */}
          <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-5">
            <Text className="text-lg font-bold text-slate-800">
              Today's Attendance
            </Text>

            <Text className="text-slate-500 mt-4">
              Attendance Status
            </Text>

            <Text className="text-orange-500 font-bold text-lg mt-1">
              {attendanceStatus}
            </Text>

            <View className="flex-row justify-between mt-6">
              <View>
                <Text className="text-slate-500 text-sm">
                  Check In:{" "}
                  {checkInTime
                    ? checkInTime.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "--:--"}
                </Text>
              </View>

              <View>
                <Text className="text-slate-500 text-sm">
                  Check Out:{" "}
                  {checkOutTime
                    ? checkOutTime.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "--:--"}
                </Text>
              </View>
            </View>
          </View>

          {/* ATTENDANCE ACTIONS */}
          <View className="bg-white rounded-2xl p-5 border border-slate-200">
            <Text className="text-lg font-bold text-slate-800 mb-5">
              Attendance Actions
            </Text>

            <Pressable
              onPress={handleCheckIn}
              disabled={loading || attendanceStatus === "Present"}
              className={`rounded-xl py-4 items-center mb-4 ${
                loading || attendanceStatus === "Present"
                  ? "bg-slate-400"
                  : "bg-green-600"
              }`}
            >
              <Text className="text-white font-bold text-base">
                {loading ? "Checking In..." : "Check In"}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCheckOut}
              disabled={loading || !checkInTime || !!checkOutTime}
              className={`rounded-xl py-4 items-center ${
                loading || !checkInTime || !!checkOutTime
                  ? "bg-slate-400"
                  : "bg-red-600"
              }`}
            >
              <Text className="text-white font-bold text-base">
                {loading
                  ? "Processing..."
                  : checkOutTime
                    ? "Checked Out"
                    : "Check Out"}
              </Text>
            </Pressable>
          </View>

          {/* BACK BUTTON */}
          <Pressable
            onPress={() => navigation.goBack()}
            className="mt-6 py-4 items-center"
          >
            <Text className="text-blue-600 font-bold">
              Back to Dashboard
            </Text>
          </Pressable>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
