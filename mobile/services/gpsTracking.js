
import * as Location from "expo-location";
import { apiRequest } from "./api";

let trackingInterval = null;
let isUpdating = false;
let isTracking = false;

// UPDATE EMPLOYEE LOCATION
const updateLocation = async () => {
  if (!isTracking || isUpdating) return;

  try {
    isUpdating = true;

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    // Check again in case tracking stopped while GPS was fetching
    if (!isTracking) return;

    const { latitude, longitude } = location.coords;

    await apiRequest(
      "/tracking",
      {
        method: "POST",
        body: JSON.stringify({
          latitude,
          longitude,
        }),
      },
      true
    );

    console.log("Automatic GPS location updated");
  } catch (error) {
    console.log("GPS tracking error:", error.message);
  } finally {
    isUpdating = false;
  }
};

// START GPS TRACKING
export const startGPSTracking = () => {
  if (trackingInterval) return;

  isTracking = true;

  // Update location every 30 seconds
  trackingInterval = setInterval(() => {
    updateLocation();
  }, 30000);

  console.log("GPS tracking started");
};

// STOP GPS TRACKING
export const stopGPSTracking = () => {
  isTracking = false;

  if (trackingInterval) {
    clearInterval(trackingInterval);
    trackingInterval = null;
  }

  console.log("GPS tracking stopped");
};
