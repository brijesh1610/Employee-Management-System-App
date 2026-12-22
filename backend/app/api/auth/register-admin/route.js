import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";

export async function POST(request) {
    try{
        await connectDB()

        const {name, email, password}= await request.json()
       

        // VALIDATE REQUIRED FIELDS
        if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 }
      );
    }

         const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email address" },
        { status: 400 }
      );
    }

    if (password.length < 8 || !/\d/.test(password)) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 8 characters and contain a number",
        },
        { status: 400 }
      );
    }
     // Check whether an Admin already exists
      const existingAdmin = await Employee.findOne({ role: "Admin" });

      if (existingAdmin) {
      return NextResponse.json(
        { success: false, message: "Admin account already exists" },
        { status: 403 }
      );
    }


      const existingEmail = await Employee.findOne({
      email: email.trim().toLowerCase(),
    });



    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 409 }
      );
    }

        // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    

     const admin = await Employee.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      employeeId: "ADMIN001",
      password: hashedPassword,
      role: "Admin",
    });

     return NextResponse.json(
      {
        success: true,
        message: "Admin registered successfully",
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          employeeId: admin.employeeId,
          role: admin.role,
        },
      },
      { status: 201 }
    );

    }catch (error) {
    console.error("Admin registration error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
    
}