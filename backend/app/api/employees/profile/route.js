import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import bcrypt from "bcryptjs";
import { verifyAuth } from "@/lib/auth";

export async function GET(request) {
    try{

        //VERIFY JWT TOKEN

        const {user,error} = verifyAuth(request)

        if(error){
            return error;
        }

        //ALLOW ONLY EMPLOYESS
        if(user.role !== "Employee"){
            return NextResponse.json(
                {
                    success : false,
                    message : "Access denied. Employees only"
                },
                {status:403}
            );
        }

        //CONNECT TO MONGODB

        await connectDB();

        //FIND LOGGED-IN EMPLOYEE USING JWT USERID

        const employee = await Employee.findOne({
      _id: user.userId,
      role: "Employee",
    }).select("-password");

    //CHECK EMPLOYEE EXIST

     if (!employee || !employee.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found or account is inactive",
        },
        { status: 404 }
      );
    }

    //RETURN EMPLPOYEE PROFILE

     return NextResponse.json(
      {
        success: true,
        message: "Employee profile fetched successfully",
        employee,
      },
      { status: 200 }
    );

    }catch (error){
        console.error("Get employee profile error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }


    }


    export async function PUT(request) {
  try {
    // 1. VERIFY JWT TOKEN
    const { user, error } = verifyAuth(request);

    if (error) {
      return error;
    }

    // 2. ALLOW ONLY EMPLOYEES
    if (user.role !== "Employee") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied. Employees only",
        },
        { status: 403 }
      );
    }

    // 3. CONNECT TO MONGODB
    await connectDB();

    // 4. GET DATA FROM REQUEST BODY
    const { name, email, designation, department } =
      await request.json();

    // 5. VALIDATE REQUIRED FIELDS
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof designation !== "string" ||
      !designation.trim() ||
      typeof department !== "string" ||
      !department.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required",
        },
        { status: 400 }
      );
    }

    // 6. VALIDATE EMAIL
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email address",
        },
        { status: 400 }
      );
    }

    // 7. CHECK DUPLICATE EMAIL
    const existingEmployee = await Employee.findOne({
      email: email.trim().toLowerCase(),
      _id: { $ne: user.userId },
    });

    if (existingEmployee) {
      return NextResponse.json(
        {
          success: false,
          message: "Email already exists",
        },
        { status: 409 }
      );
    }

    // 8. UPDATE LOGGED-IN EMPLOYEE PROFILE
    const employee = await Employee.findOneAndUpdate(
      {
        _id: user.userId,
        role: "Employee",
        isActive: true,
      },
      {
        $set: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          designation: designation.trim(),
          department: department.trim(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    // 9. CHECK EMPLOYEE EXISTS
    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found or account is inactive",
        },
        { status: 404 }
      );
    }

    // 10. RETURN UPDATED PROFILE
    return NextResponse.json(
      {
        success: true,
        message: "Profile updated successfully",
        employee,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Update employee profile error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}