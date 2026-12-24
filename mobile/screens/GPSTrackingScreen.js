import React, { useState, useEffect, useCallback, useMemo } from "react";

import {
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { apiRequest } from "../services/api";
import { MapPin, ArrowLeft } from "lucide-react-native";

export default function GPSTrackingScreen({ navigation }) {
  const [locations, setLocations] = useState([]);
  const [selectedemployee, setSelectedEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  //FETCH EMPLOYEE LOCATIONS
  const loadLocations = useCallback(async () => {
    try {
      setLoading(true);

      const data = await apiRequest("/tracking", { method: "GET" }, true);
      setLocations(data.locations || []);
    } catch (error) {
      Alert.alert(
        "Error",
        error.message || "Unable to fetch employee locations",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    const timeout = setTimeout(loadLocations, 0);
    return () => clearTimeout(timeout);
  }, [loadLocations]);

  // HANDLE MAP MARKER SELECTION
  const handleMapMessage = (event) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);

      if (message.type === "select") {
        setSelectedEmployee(locations[message.index] || null);
      }
    } catch (error) {
      console.log("Map message error:", error.message);
    }
  };
  // CREATE LEAFLET MAP
  const mapHtml = useMemo(() => {
    const mapLocations = locations.map((item) => ({
      latitude: item.latitude,
      longitude: item.longitude,
      employee: item.employee
        ? {
            name: item.employee.name || "Unknown",
            employeeId: item.employee.employeeId || "N/A",
          }
        : null,
    }));

    const safeLocations = JSON.stringify(mapLocations).replace(/</g, "\\u003c");

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">

        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />

        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

        <style>
          html, body, #map {
            height: 100%;
            width: 100%;
            margin: 0;
            padding: 0;
          }
        </style>
      </head>

      <body>
        <div id="map"></div>

        <script>
          const locations = ${safeLocations};

          const map = L.map("map").setView(
            [20.5937, 78.9629],
            5
          );

          L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
              maxZoom: 19,
              attribution: '&copy; OpenStreetMap contributors'
            }
          ).addTo(map);

          const bounds = [];

          locations.forEach((item, index) => {
            if (
              typeof item.latitude !== "number" ||
              typeof item.longitude !== "number"
            ) return;

            const marker = L.marker([
              item.latitude,
              item.longitude
            ]).addTo(map);

            const popup = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = item.employee?.name || "Unknown Employee";

            const employeeId = document.createElement("div");
            employeeId.textContent =
              "ID: " + (item.employee?.employeeId || "N/A");

            popup.appendChild(name);
            popup.appendChild(employeeId);

            marker.bindPopup(popup);

            marker.on("click", () => {
              window.ReactNativeWebView.postMessage(
                JSON.stringify({
                  type: "select",
                  index: index
                })
              );
            });

            bounds.push([
              item.latitude,
              item.longitude
            ]);
          });

          if (bounds.length === 1) {
            map.setView(bounds[0], 15);
          } else if (bounds.length > 1) {
            map.fitBounds(bounds, { padding: [30, 30] });
          }
        </script>
      </body>
      </html>
    `;
  }, [locations]);

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <ScrollView className="flex-1">
        <View className="px-5 py-6">
          {/* HEADER */}
          <Pressable
            onPress={() => navigation.goBack()}
            className="flex-row items-center mb-5"
          >
            <ArrowLeft size={22} color="#334155" />
            <Text className="text-slate-700 ml-2 font-semibold">
              Back to Dashbaord
            </Text>
          </Pressable>
          <Text className="text-2xl font-bold text-slate-800">
            GPS Tracking
          </Text>
          <Text className="text-slate-500 mt-2 mb-6">
            View employee locations on the map
          </Text>

          {/* LOCATION COUNT */}
          <View className="bg-white rounded-2xl p-5 mb-5 border border-slate-200">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-slate-500 font-medium">
                  Total Located Employees
                </Text>
                <Text className="text-3xl font-bold text-slate-800 mt-2">
                  {locations.length}
                </Text>
              </View>
              <MapPin size={32} color="#2563EB" />
            </View>
          </View>
            {/* MAP */}
            <View className="bg-white rounded-2xl overflow-hidden border border-slate-200 mb-5">
                <View className="p-4">
                    <Text className="text-lg font-bold text-slate-800">
                        Employee Locations
                    </Text>
                </View>
                {loading?(
                     <View className="h-80 justify-center items-center">
                <ActivityIndicator size="large" color="#2563EB" />
                <Text className="text-slate-500 mt-3">
                  Loading locations...
                </Text>
              </View>
                    ):(
<WebView
originWhitelist={["*"]}
                source={{ html: mapHtml }}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                onMessage={handleMapMessage}
                style={{ height: 350 }}
/>
                    )}
            </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
