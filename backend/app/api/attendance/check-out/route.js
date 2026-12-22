import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Attendance from "@/models/Attendance";
import { verifyAuth } from "@/lib/auth";


export async function POST(request) {
  try {
    // 1. VERIFY JWT TOKEN
    const { user, error } = verifyAuth(request);

    if (error) return error;

    // 2. CHECK EMPLOYEE ROLE
    if (user.role !== "Employee") {
      return NextResponse.json(
        {
          success: false,
          message: "Only employees can mark attendance",
        },
        { status: 403 }
      );
    }

    // 3. CONNECT TO MONGODB
    await connectDB();

    // 4. GET GPS COORDINATES
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body",
        },
        { status: 400 }
      );
    }

    const { latitude, longitude } = body || {};

    // 5. VALIDATE GPS COORDINATES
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
          message: "Valid GPS latitude and longitude are required",
        },
        { status: 400 }
      );
    }

    // 6. GET TODAY'S DATE IN INDIA TIMEZONE
    const attendanceDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    // 7. FIND TODAY'S ATTENDANCE
    const attendance = await Attendance.findOne({
      employee: user.userId,
      attendanceDate,
    });

    if (!attendance) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check-in first",
        },
        { status: 404 }
      );
    }

    // 8. CHECK CHECK-IN STATUS
    if (!attendance.checkIn) {
      return NextResponse.json(
        {
          success: false,
          message: "Check-in not found",
        },
        { status: 400 }
      );
    }

    // 9. PREVENT DUPLICATE CHECK-OUT
    if (attendance.checkOut) {
      return NextResponse.json(
        {
          success: false,
          message: "You have already checked out today",
        },
        { status: 409 }
      );
    }

    // 10. SAVE CHECK-OUT TIME AND LOCATION
    attendance.checkOut = new Date();

    attendance.checkOutLocation = {
      latitude,
      longitude,
    };

    await attendance.save();

    // 11. RETURN SUCCESS RESPONSE
    return NextResponse.json(
      {
        success: true,
        message: "Check-out successful",
        attendance,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Check-Out API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
