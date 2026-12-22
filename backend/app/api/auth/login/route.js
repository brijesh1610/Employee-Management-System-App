import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";



export async function POST(request) {
  try {
    await connectDB();

    const { email, password, role } = await request.json();

    //VALIDATE REQUIRED FIELDS
    if (!email || !password || !role) {
      return NextResponse.json(
        {
          success: false,
          message: "Email , Password and Role are Required",
        },
        { status: 400 },
      );
    }

    //VALIDATE ROLE
    if (!["Admin", "Employee"].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid role",
        },
        { status: 400 },
      );
    }

    //FIND USER
    const employee = await Employee.findOne({
      email: email.trim().toLowerCase(),
      role,
    });

    if (!employee) {
      return NextResponse.json({
        success: false,
        message: "Invalid email or password",
      },
     { status: 401 });
    }

    //CHECK ACCOUNT STATUS
    if (!employee.isActive) {
      return NextResponse.json({
        success: false,
        message: "Your account is inactive",
      },
      {status:403}
    );

    }

    //VERIFY PASSWORD
    const isPasswordValid = await bcrypt.compare(
        password,
        employee.password
    );
    
    
    if (!isPasswordValid) {
      return NextResponse.json({
        success: false,
        message: "Invalid email or password",
      },
     { status: 401 });
    }

   //CHECK JWT SECRET

   if(!process.env.JWT_SECRET){
    throw new Error("JWT_SECRET is missing in env.local");
   }

     // Generate JWT token

     const token = jwt.sign(
        {
            userId:employee._id.toString(),
            employeeId:employee.employeeId,
            role:employee.role,
        },
        process.env.JWT_SECRET,
        {expiresIn:"7d"
        }

     );
     return NextResponse.json(
        {
       success:true,
       message:"Login successful",
       token,
       user:{
        id:employee._id,
        name:employee.name,
        email:employee.email,
        employeeId:employee.employeeId,
        role:employee.role,
        designation: employee.designation,
        department: employee.department,
        
       },

     },
     { status: 200 }

    )

    
  } catch(error) {
    console.log("Login error:",error)

    return NextResponse.json(
        {
            success:false,
            message:"Internal server error",
        },
        { status: 500 }
    );
  }
}