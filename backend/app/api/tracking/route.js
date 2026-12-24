import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Location from "@/models/Location";
import { verifyAuth } from "@/lib/auth";

export async function POST(request) {
  try {
    //VERIFY JWT TOKEN
    const { user, error } = verifyAuth(request);

    if (error) return error;

    // ALLOW ONLY EMPLOYEES
    if (user.role !== "Employee") {
      return NextResponse.json(
        {
          success: false,
          message: "Only employee can update their location",
        },
        { status: 403 },
      );
    }
    //CONNECT TO MONGODB
    await connectDB();

    //GET GPS CORDINATION
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body",
        },
        { status: 400 },
      );
    }
    const { latitude, longitude } = body || {};

    //VALIDATE GPS CORDINATES
    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid latitude and longitude are required",
        },
        { status: 400 },
      );
    }
    //SAVE OR UPDATE EMPLOYEE
    const location = await Location.findOneAndUpdate(
      { employee: user.userId },
      {
        employee: user.userId,
        latitude,
        longitude,
        lastUpdated: new Date(),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    //RETURN RESPONSE
    return NextResponse.json(
      {
        success: true,
        message: "Employee location updated successfully",
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          lastUpdated: location.lastUpdated,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Employee location update error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    //VERIFY JWT TOKEN
    const { user, error } = verifyAuth(request);

    if (error) return error;

    // ALLOW ONLY EMPLOYEES
    if (user.role !== "Admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied. Admins only",
        },
        { status: 403 },
      );
    }
    //CONNECT TO MONGODB
    await connectDB();

    //FETCH ALL EMPLOYEE LOCATIONS

    const locations = await Location.find()
  .populate("employee", "name email employeeId designation department")
  .sort({ lastUpdated: -1 })
  .lean();

const validLocations = locations.filter(
  (location) => location.employee !== null
);

    //RETURN RESPONSE
    return NextResponse.json(
      {
        success: true,
        message: "Employee locations fetched successfully",
        totalRecords: locations.length,
        locations,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Admin tracking API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
