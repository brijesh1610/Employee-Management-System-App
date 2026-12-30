
import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { apiRequest } from "../services/api";

export default function EmployeeProfileScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    employeeId: "",
    designation: "",
    department: "",
  });

  // FETCH EMPLOYEE PROFILE
  const loadProfile = async () => {
    try {
      setLoading(true);

      const response = await apiRequest(
        "/employees/profile",
        {},
        true
      );

      const employee = response.employee;

      setProfile({
        name: employee.name || "",
        email: employee.email || "",
        employeeId: employee.employeeId || "",
        designation: employee.designation || "",
        department: employee.department || "",
      });
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // SAVE UPDATED PROFILE
  const handleSave = async () => {
    try {
      setSaving(true);

      const response = await apiRequest(
        "/employees/profile",
        {
          method: "PUT",
          body: JSON.stringify({
            name: profile.name,
            email: profile.email,
            designation: profile.designation,
            department: profile.department,
          }),
        },
        true
      );

      const employee = response.employee;

      setProfile((previous) => ({
        ...previous,
        name: employee.name,
        email: employee.email,
        designation: employee.designation,
        department: employee.department,
      }));

      setIsEditing(false);

      Alert.alert("Success", response.message);
    } catch (error) {
      Alert.alert("Update Failed", error.message);
    } finally {
      setSaving(false);
    }
  };

  // REUSABLE INPUT FIELD
  const renderField = (label, field, editable = true) => (
    <View className="mb-5">
      <Text className="text-slate-600 font-semibold mb-2">
        {label}
      </Text>

      <TextInput
        value={profile[field]}
        onChangeText={(value) => handleChange(field, value)}
        editable={isEditing && editable}
        autoCapitalize={field === "email" ? "none" : "words"}
        keyboardType={field === "email" ? "email-address" : "default"}
        className={`border border-slate-200 rounded-xl px-4 py-3 text-slate-800 ${
          isEditing && editable ? "bg-white" : "bg-slate-100"
        }`}
        placeholder={`Enter ${label}`}
      />
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-100 justify-center items-center">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="text-slate-500 mt-3">
          Loading Profile...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-6 py-8">

          {/* EMS HEADER */}
          <View className="items-center mb-8">
            <View className="bg-blue-600 rounded-lg px-3 py-2 mb-5">
              <Text className="text-white text-sm font-bold">
                EMS
              </Text>
            </View>

            <Text className="text-2xl font-bold text-slate-800">
              My Profile
            </Text>

            <Text className="text-slate-500 mt-2">
              View and manage your profile
            </Text>
          </View>

          {/* PROFILE CARD */}
          <View className="bg-white rounded-2xl p-5 border border-slate-200">

            <Text className="text-lg font-bold text-slate-800 mb-6">
              Employee Information
            </Text>

            {renderField("Full Name", "name")}
            {renderField("Email Address", "email")}
            {renderField("Employee ID", "employeeId", false)}
            {renderField("Designation", "designation")}
            {renderField("Department", "department")}

            {/* EDIT AND SAVE BUTTONS */}
            {!isEditing ? (
              <Pressable
                onPress={() => setIsEditing(true)}
                className="bg-blue-600 rounded-xl py-4 items-center mt-2"
              >
                <Text className="text-white font-bold text-base">
                  Edit Profile
                </Text>
              </Pressable>
            ) : (
              <View>
                <Pressable
                  onPress={handleSave}
                  disabled={saving}
                  className="bg-green-600 rounded-xl py-4 items-center mt-2"
                >
                  <Text className="text-white font-bold text-base">
                    {saving ? "Saving..." : "Save Changes"}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setIsEditing(false);
                    loadProfile();
                  }}
                  disabled={saving}
                  className="bg-slate-200 rounded-xl py-4 items-center mt-3"
                >
                  <Text className="text-slate-700 font-bold text-base">
                    Cancel
                  </Text>
                </Pressable>
              </View>
            )}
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
