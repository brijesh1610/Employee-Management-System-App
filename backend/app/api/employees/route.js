
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import Counter from "@/models/Counter";
import { authorizeRole } from "@/lib/auth";

export async function GET(request) {
  try {
    const { user, error } = authorizeRole(request, ["Admin"]);

    if (error) return error;

    await connectDB();

    const employees = await Employee.find({
      role: "Employee",
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        message: "Employee Fetched Successfully",
        count: employees.length,
        employees,
      },
      { status: 200 }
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
  let session;

  try {
    // ADMIN AUTHENTICATION
    const { user, error } = authorizeRole(request, ["Admin"]);

    if (error) return error;

    await connectDB();

    const { name, email, designation, department } =
      await request.json();

    // VALIDATE REQUIRED FIELDS
    if (
      !name?.trim() ||
      !email?.trim() ||
      !designation?.trim() ||
      !department?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "All Fields are required",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email address",
        },
        { status: 400 }
      );
    }

    // GENERATE TEMPORARY PASSWORD
    const temporaryPassword = crypto.randomBytes(6).toString("base64url");
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    session = await mongoose.startSession();

    let createdEmployee;

    await session.withTransaction(async () => {
      // CHECK EXISTING EMAIL
      const existingEmployee = await Employee.findOne({
        email: normalizedEmail,
      }).session(session);

      if (existingEmployee) {
        const error = new Error("Email already registered");
        error.code = "EMAIL_EXISTS";
        throw error;
      }

      // FIND HIGHEST EXISTING EMPLOYEE ID
      const employees = await Employee.find({
        role: "Employee",
        employeeId: /^EMP\d+$/,
      })
        .select("employeeId")
        .session(session);

      const highestSeq = employees.reduce((max, employee) => {
        const seq = Number(employee.employeeId.replace("EMP", ""));
        return Math.max(max, seq);
      }, 0);

      console.log("Highest Employee Sequence:", highestSeq);

      // GENERATE OR RECOVER COUNTER
      
// GENERATE OR RECOVER COUNTER
const counter = await Counter.findOneAndUpdate(
  { name: "employeeId" },
  [
    {
      $set: {
        seq: {
          $add: [
            {
              $max: [
                { $ifNull: ["$seq", 0] },
                highestSeq,
              ],
            },
            1,
          ],
        },
      },
    },
  ],
  {
    new: true,
    upsert: true,
    session,
    updatePipeline: true,
  }
);


      if (!counter || !Number.isInteger(counter.seq) || counter.seq < 1) {
        throw new Error("Employee ID counter could not be generated");
      }

      console.log("Updated Counter Sequence:", counter.seq);

      const employeeId = `EMP${String(counter.seq).padStart(3, "0")}`;

      // CREATE EMPLOYEE
      const employeesCreated = await Employee.create(
        [
          {
            name: name.trim(),
            email: normalizedEmail,
            employeeId,
            password: hashedPassword,
            role: "Employee",
            designation: designation.trim(),
            department: department.trim(),
          },
        ],
        { session }
      );

      createdEmployee = employeesCreated[0];
    });

    return NextResponse.json(
      {
        success: true,
        message: "Employee created successfully",
        credentials: {
          employeeId: createdEmployee.employeeId,
          temporaryPassword,
        },
        employee: {
          id: createdEmployee._id,
          name: createdEmployee.name,
          email: createdEmployee.email,
          role: createdEmployee.role,
          designation: createdEmployee.designation,
          department: createdEmployee.department,
        },
        createdBy: user.employeeId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Employee creation error:", {
      message: error.message,
      code: error.code,
      codeName: error.codeName,
      stack: error.stack,
    });

    if (error.code === "EMAIL_EXISTS") {
      return NextResponse.json(
        {
          success: false,
          message: "Email already registered",
        },
        { status: 409 }
      );
    }

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Duplicate email or Employee ID detected",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Internal server error",
      },
      { status: 500 }
    );
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
