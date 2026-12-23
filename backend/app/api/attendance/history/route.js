
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Attendance from "@/models/Attendance";
import { verifyAuth } from "@/lib/auth";

export async function GET(request) {
  try {
    // VERIFY JWT TOKEN
    const { user, error } = verifyAuth(request);

    if (error) return error;

    // ALLOW ONLY EMPLOYEES
    if (user.role !== "Employee") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied. Employees only",
        },
        { status: 403 }
      );
    }

    // CONNECT TO MONGODB
    await connectDB();

    // FETCH LOGGED-IN EMPLOYEE ATTENDANCE HISTORY
    const attendanceRecords = await Attendance.find({
      employee: user.userId,
    })
      .sort({ attendanceDate: -1 })
      .lean();

    // RETURN ATTENDANCE HISTORY
    return NextResponse.json(
      {
        success: true,
        message: "Attendance history fetched successfully",
        totalRecords: attendanceRecords.length,
        attendance: attendanceRecords,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Employee attendance history API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
