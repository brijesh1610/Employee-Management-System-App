import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import { apiRequest } from "../services/api";

export default function AdminProjectsScreen({ navigation }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProjects = async () => {
    try {
      const data = await apiRequest("/projects", { method: "GET" }, true);
      setProjects(data.projects || []);
    } catch (error) {
      Alert.alert("Error", error.message || "Unable to load projects.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      loadProjects();
    }, []),
  );
  const getStatusColor = (status) => {
    if (status === "Completed") return "bg-green-100 text-green-700";
    if (status === "Active") return "bg-blue-100 text-blue-700";
    return "bg-amber-100 text-amber-700";
  };
  const ProjectCard = ({ project }) => (
    <View className="bg-white rounded-2xl p-5 mb-4 border border-slate-200">
      <Text className="text-lg font-bold text-slate-800">
        {project.projectName}
      </Text>

      <Text className="text-slate-500 mt-2">
        {project.description || "No description available"}
      </Text>

      <View className="flex-row items-center justify-between mt-4">
        <Text className="text-slate-600 font-medium">
          Progress: {project.progress || 0}%
        </Text>

        <Text
          className={`px-3 py-1 rounded-lg text-xs font-semibold ${getStatusColor(project.status)}`}
        >
          {project.status}
        </Text>
      </View>

      <View className="h-2 bg-slate-200 rounded-full mt-3 overflow-hidden">
        <View
          className="h-2 bg-blue-600 rounded-full"
          style={{ width: `${project.progress || 0}%` }}
        />
      </View>

      <Text className="text-slate-500 text-sm mt-4">
        Assigned Employees: {project.assignedEmployees?.length || 0}
      </Text>

      <Text className="text-slate-500 text-sm mt-1">
        Total Stages: {project.stages?.length || 0}
      </Text>
    </View>
  );
  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadProjects();
            }}
          />
        }
      >
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-2xl font-bold text-slate-800">Projects</Text>
            <Text className="text-slate-500 mt-1">Manage all projects</Text>
          </View>
          <Pressable
            onPress={() => navigation.goBack()}
            className="bg-slate-200 px-4 py-2 rounded-lg"
          >
            <Text className="text-slate-700 font-semibold">Back</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => navigation.navigate("AddProject")}
          className="bg-blue-600 rounded-xl py-4 items-center mb-6"
        >
          <Text className="text-white font-bold">+ Add New Project</Text>
        </Pressable>
        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" />
        ) : projects.length === 0 ? (
          <View className="bg-white rounded-2xl p-6 items-center">
            <Text className="text-slate-500">No projects found.</Text>
          </View>
        ) : (
          projects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
