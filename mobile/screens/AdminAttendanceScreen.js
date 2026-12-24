
import React, { useState, useCallback } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";

import { apiRequest } from "../services/api";

export default function AdminAttendanceScreen({ navigation }) {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // FETCH ATTENDANCE RECORDS
  const loadAttendance = useCallback(async () => {
    try {
      setLoading(true);

      const response = await apiRequest(
        "/attendance",
        { method: "GET" },
        true
      );

      setAttendance(response.attendance || []);
    } catch (error) {
      Alert.alert(
        "Attendance Error",
        error.message || "Unable to fetch attendance"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // LOAD DATA WHEN SCREEN OPENS
  useFocusEffect(
    useCallback(() => {
      loadAttendance();
    }, [loadAttendance])
  );

  // FORMAT DATE
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // FORMAT TIME
  const formatTime = (time) => {
    if (!time) return "--:--";

    return new Date(time).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ATTENDANCE STATUS
  const getStatus = (record) => {
    if (record.checkOut) return "Checked Out";
    if (record.checkIn) return "Checked In";
    return record.status || "Absent";
  };

  // FILTER ATTENDANCE
  const filteredAttendance = attendance.filter((record) => {
    const employeeName = record.employee?.name || "";
    const employeeId = record.employee?.employeeId || "";

    const searchMatch =
      employeeName.toLowerCase().includes(search.toLowerCase()) ||
      employeeId.toLowerCase().includes(search.toLowerCase());

    const dateMatch =
      !filterDate.trim() ||
      record.attendanceDate === filterDate.trim();

    return searchMatch && dateMatch;
  });

  // ATTENDANCE SUMMARY
  const attendanceSummary = {
    total: filteredAttendance.length,

    present: filteredAttendance.filter(
      (record) => record.checkIn || record.status === "Present"
    ).length,

    absent: filteredAttendance.filter(
      (record) => record.status === "Absent"
    ).length,

    halfDay: filteredAttendance.filter(
      (record) => record.status === "Half-Day"
    ).length,
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setFilterDate("");
    setSelectedDate(new Date());
    setShowDatePicker(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <Pressable
          onPress={() => navigation.goBack()}
          className="mb-5"
        >
          <Text className="text-blue-600 font-semibold">
            ← Back to Dashboard
          </Text>
        </Pressable>

        <Text className="text-2xl font-bold text-slate-800">
          Attendance Management
        </Text>

        <Text className="text-slate-500 mt-2 mb-6">
          View and manage employee attendance records
        </Text>

        {/* SEARCH AND FILTER */}
        <View className="bg-white rounded-xl border border-slate-200 p-4 mb-5">
          <Text className="text-slate-700 font-semibold mb-2">
            Search Employee
          </Text>

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Enter employee name or ID"
            placeholderTextColor="#94A3B8"
            className="border border-slate-300 rounded-lg px-4 py-3 text-slate-800"
          />

          <Text className="text-slate-700 font-semibold mt-4 mb-2">
            Filter by Date
          </Text>

          <Pressable
            onPress={() => setShowDatePicker(true)}
            className="border border-slate-300 rounded-lg px-4 py-4"
          >
            <Text className="text-slate-800">
              {filterDate || "Select attendance date"}
            </Text>
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              maximumDate={new Date()}
              onChange={(event, date) => {
                setShowDatePicker(false);

                if (event.type === "set" && date) {
                  setSelectedDate(date);
                  setFilterDate(formatDate(date));
                }
              }}
            />
          )}

          <Pressable
            onPress={clearFilters}
            className="mt-4 self-start"
          >
            <Text className="text-red-600 font-semibold">
              Clear Filters
            </Text>
          </Pressable>
        </View>

        {/* ATTENDANCE SUMMARY */}
        <Text className="text-xl font-bold text-slate-800 mb-4">
          Attendance Summary
        </Text>

        <View className="flex-row flex-wrap justify-between mb-5">
          <View className="bg-white rounded-xl border border-slate-200 p-4 w-[48%] mb-3">
            <Text className="text-slate-500">
              Total Records
            </Text>
            <Text className="text-2xl font-bold text-slate-800 mt-2">
              {attendanceSummary.total}
            </Text>
          </View>

          <View className="bg-white rounded-xl border border-slate-200 p-4 w-[48%] mb-3">
            <Text className="text-slate-500">
              Present
            </Text>
            <Text className="text-2xl font-bold text-green-600 mt-2">
              {attendanceSummary.present}
            </Text>
          </View>

          <View className="bg-white rounded-xl border border-slate-200 p-4 w-[48%] mb-3">
            <Text className="text-slate-500">
              Absent
            </Text>
            <Text className="text-2xl font-bold text-red-600 mt-2">
              {attendanceSummary.absent}
            </Text>
          </View>

          <View className="bg-white rounded-xl border border-slate-200 p-4 w-[48%] mb-3">
            <Text className="text-slate-500">
              Half-Day
            </Text>
            <Text className="text-2xl font-bold text-orange-500 mt-2">
              {attendanceSummary.halfDay}
            </Text>
          </View>
        </View>

        {/* REFRESH BUTTON */}
        <Pressable
          onPress={loadAttendance}
          disabled={loading}
          className="bg-blue-600 rounded-xl py-4 items-center mb-5"
        >
          <Text className="text-white font-bold">
            {loading ? "Loading..." : "Refresh Attendance"}
          </Text>
        </Pressable>

        {/* ATTENDANCE LIST */}
        <Text className="text-xl font-bold text-slate-800 mb-4">
          Attendance Records
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" />
        ) : filteredAttendance.length === 0 ? (
          <View className="bg-white rounded-xl p-6 items-center">
            <Text className="text-slate-500">
              No attendance records found.
            </Text>
          </View>
        ) : (
          filteredAttendance.map((record) => (
            <View
              key={record._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 mb-4"
            >
              <Text className="text-lg font-bold text-slate-800">
                {record.employee?.name || "Unknown Employee"}
              </Text>

              <Text className="text-slate-500 mt-1">
                Employee ID: {record.employee?.employeeId || "N/A"}
              </Text>

              <Text className="text-slate-500 mt-1">
                Department: {record.employee?.department || "N/A"}
              </Text>

              <View className="border-t border-slate-200 mt-4 pt-4">
                <Text className="text-slate-500">
                  Attendance Date
                </Text>

                <Text className="text-slate-800 font-semibold mb-3">
                  {record.attendanceDate}
                </Text>

                <View className="flex-row justify-between mb-3">
                  <View>
                    <Text className="text-slate-500">
                      Check In
                    </Text>

                    <Text className="text-slate-800 font-semibold mt-1">
                      {formatTime(record.checkIn)}
                    </Text>
                  </View>

                  <View>
                    <Text className="text-slate-500">
                      Check Out
                    </Text>

                    <Text className="text-slate-800 font-semibold mt-1">
                      {formatTime(record.checkOut)}
                    </Text>
                  </View>
                </View>

                <Text className="text-slate-500">
                  Status
                </Text>

                <Text className="text-blue-600 font-bold mt-1">
                  {getStatus(record)}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
