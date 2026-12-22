import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Attendance from "@/models/Attendance";
import { verifyAuth } from "@/lib/auth";



export async function GET(request) {
  try {
    // 1. VERIFY JWT TOKEN
    const { user, error } = verifyAuth(request);

    if (error) return error;

    // 2. ALLOW ONLY ADMIN
    if (user.role !== "Admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied. Admins only",
        },
        { status: 403 }
      );
    }

    // 3. CONNECT TO MONGODB
    await connectDB();

    // 4. FETCH ALL ATTENDANCE RECORDS
    const attendanceRecords = await Attendance.find()
      .populate(
        "employee",
        "name email employeeId designation department"
      )
      .sort({ attendanceDate: -1 })
      .lean();

    // 5. RETURN ATTENDANCE RECORDS
    return NextResponse.json(
      {
        success: true,
        message: "All attendance records fetched successfully",
        totalRecords: attendanceRecords.length,
        attendance: attendanceRecords,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Admin attendance API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
