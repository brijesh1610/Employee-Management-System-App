import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";

import { authorizeRole } from "@/lib/auth";

export async function GET(request,{params}) {
  try {
 //ONLY ADMIN CAN VIEW EMPLOYEE DETAILS

 const {user,error}=authorizeRole(request,["Admin"]);
 if(error){
    return error
 }
await connectDB();

// FETCH ONLY EMPLOYEE RECORDS

const {id} =  await params;

// Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID",
        },
        { status: 400 }
      );
    }
const employee = await Employee.findOne({
    _id:id,
    role:"Employee"
}) 
.select("-password")
  if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found",
        },
        { status: 404 }
      );
    }


return NextResponse.json(
    {
        success:true,
        message:"Employee details Fetched Successfully",
        employee
    },
    {status:200}
);

  } catch (error) {
        console.error("Get employee by ID error:", error);
         return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request,{params}) {
    try{
  //ONLY ADMIN CAN UPDATE EMPLOYEE
    const { user, error } = authorizeRole(request, ["Admin"]);
 
    if(error){
        return error;
    }
    await connectDB();

    const {id}=await params;

      // VALIDATE MONGODB ID
      if(!mongoose.Types.ObjectId.isValid(id)){
        return NextResponse.json(
            {
                success:false,
                message:"Invalid employee ID"
            },
            {status:400}
        );
      }
       const {
      name,
      email,
      designation,
      department,
      isActive,
    } = await request.json();

       
    //VALIDATE REQUIRED FIELDS
    if (
  typeof name !== "string" ||
  !name.trim() ||
  typeof email !== "string" ||
  !email.trim() ||
  typeof designation !== "string" ||
  !designation.trim() ||
  typeof department !== "string" ||
  !department.trim() ||
  typeof isActive !== "boolean"
) {
  return NextResponse.json(
    {
      success: false,
      message: "All employee fields are required and must be valid",
    },
    { status: 400 }
  );
}

        // VALIDATE EMAIL
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const normalizedEmail = email.trim().toLowerCase();

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email address",
        },
        { status: 400 }
      );
    }
   
    //CHECK DUPLICATE EMAIL
        const existingEmail = await Employee.findOne({
      email: normalizedEmail,
      _id: { $ne: id },
    });

    if (existingEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Email already registered",
        },
        { status: 409 }
      );
    }  const employee = await Employee.findOneAndUpdate(
      {
        _id: id,
        role: "Employee",
      },
      {
        $set: {
          name: name.trim(),
          email: normalizedEmail,
          designation: designation.trim(),
          department: department.trim(),
          isActive,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found",
        },
        { status: 404 }
      );
    }
 return NextResponse.json(
      {
        success: true,
        message: "Employee updated successfully",
        employee,
      },
      { status: 200 }
    );

    }catch(error) {
    console.error("Update employee error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }

    }
    
export async function DELETE(request, { params }) {
  try {
    // 1. Check Admin authentication
    const { user, error } = authorizeRole(request, ["Admin"]);

    if (error) {
      return error;
    }

    // 2. Connect to MongoDB
    await connectDB();

    // 3. Get employee ID from URL
    const { id } = await params;

    // 4. Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID",
        },
        { status: 400 }
      );
    }

    // 5. Find and delete employee
    const employee = await Employee.findOneAndDelete({
      _id: id,
      role: "Employee",
    });

    // 6. Check if employee exists
    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found",
        },
        { status: 404 }
      );
    }

    // 7. Send success response
    return NextResponse.json(
      {
        success: true,
        message: "Employee deleted successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete employee error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}