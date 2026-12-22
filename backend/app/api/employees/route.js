import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import Counter from "@/models/Counter";
import { authorizeRole } from "@/lib/auth";

export async function GET(request) {
  try {
 //ONLY ADMIN CAN SHE EMPLOYEE LIST

 const {user,error}=authorizeRole(request,["Admin"]);
 if(error){
    return error
 }
await connectDB();

// FETCH ONLY EMPLOYEE RECORDS
const employees = await Employee.find({
    role:"Employee"
}) 
.select("-password")
.sort({createdAt : -1});

return NextResponse.json(
    {
        success:true,
        message:"Employee Fetched Successfully",
        count:employees.length,
        employees
    },
    {status:200}
);

  } catch (error) {
        console.error("Get employees error:", error);
         return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    //ADMIN AUTHENTICATION
    const { user, error } = authorizeRole(request, ["Admin"]);
    if (error) {
      return error;
    }
    await connectDB();

    const { name, email, designation, department } = await request.json();

    //VALIDATE REQUIRED FIELDS

    if (!name || !email || !designation || !department) {
      return NextResponse.json(
        {
          success: false,
          message: "All Fields are required",
        },
        { status: 400 },
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email address",
        },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    //CHECK EXISTING EMAIL

    const existingEmployee = await Employee.findOne({
      email: normalizedEmail,
    });

    if (existingEmployee) {
      return NextResponse.json(
        {
          success: false,
          message: "Email already registered",
        },
        { status: 409 },
      );
    }

    //GENRATE AUTOMATIC EMPLOYEE ID
    const counter = await Counter.findOneAndUpdate(
      { name: "employeeId" },
      { $inc: { seq: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    const employeeId = `EMP${String(counter.seq).padStart(3, "0")}`;

    //GENERATE TEMPORARY PASSWORD

    const temporaryPassword = crypto.randomBytes(6).toString("base64url");

    //HASH PASSWORD

    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    //CREATE EMPLOYEE
    const employee = await Employee.create({
      name: name.trim(),
      email: normalizedEmail,
      employeeId,
      password: hashedPassword,
      role: "Employee",
      designation: designation.trim(),
      department: department.trim(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Employee created successfully",
        credentials: {
          employeeId: employee.employeeId,
          temporaryPassword,
        },
        employee: {
          id: employee._id,
          name: employee.name,
          email: employee.email,
          role: employee.role,
          designation: employee.designation,
          department: employee.department,
        },
        createdBy: user.employeeId,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Employee creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error..",
      },
      { status: 500 },
    );
  }
}


