import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Attendance from "@/models/Attendance";
import { verifyAuth } from "@/lib/auth";
import Employee from "@/models/Employee";


export async function POST(request) {
    try{
        //VERIFY JWT TOKEN
        const {user,error} = verifyAuth(request)

         if(error) return error;

         //CHECK EMPLOYEE ROLE
            if (user.role !== "Employee") {
      return NextResponse.json(
        {
          success: false,
          message: "Only employees can mark attendance",
        },
        { status: 403 }
      );
    }
    // CONNECT MONGODB

    await connectDB()

    //GET GPS CORDINATION
 
   const {latitude,longitude}=await request.json();

   //VALIDATE GPS COORDINATES

     if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ){
return NextResponse.json(
    {
        success:false,
        message:"Valid GPS latitude and longitude are required",
    },
    {status:400}
)
   }
   
   //GET TODAYS DATE IN INDIAS TIMEZONE

   const attendanceDate = new Intl.DateTimeFormat("en-CA",
    {
        timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
   ).format(new Date());

   //CHECK IF ATTENDANCE ALREADY EXISTS
   const existingAttendance = await Attendance.findOne({
    employee:user.userId,
    attendanceDate,
   })
   if (existingAttendance) {
      return NextResponse.json(
        {
          success: false,
          message: "Today's attendance is already marked",
        },
        { status: 409 }
      );
    }
 

    //CREATE CHECK IN RECORD
    const attendance = await Attendance.create(
        {
            employee:user.userId,
            attendanceDate,
            checkIn: new Date(),
            checkInLocation: {
        latitude,
        longitude,
      },
      status:"Present",
        }
    )

    //SEND SUCCESS RESPONSE
    return NextResponse.json(
      {
        success: true,
        message: "Check-in successful",
        attendance,
      },
      { status: 201 }
    );

    } catch (error) {
  console.error("Check-In API error:", error);

  // HANDLE DUPLICATE ATTENDANCE RECORD
  if (error.code === 11000) {
    return NextResponse.json(
      {
        success: false,
        message: "Today's attendance is already marked",
      },
      { status: 409 }
    );
  }

  return NextResponse.json(
    {
      success: false,
      message: "Internal server error",
    },
    { status: 500 }
  );
}
}