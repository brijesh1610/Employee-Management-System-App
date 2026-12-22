import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import bcrypt from "bcryptjs";
import { verifyAuth } from "@/lib/auth";


export async function POST(request) {
    try{
        //VERIFY JWT TOKEN
        const {user,error} = verifyAuth(request)
        if(error){
            return error;
        }

        //ALLOW ONLY EMPLOYEES
        if(user.role !== "Employee"){
            return NextResponse.json({
                success : false,
                message:"Access denied. Employees only"
            },
        {
            status:403
        })
        }

        //CONNECT TO MONGODB
        await connectDB()


        //GET PASSWORD DATA
       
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

if (!body || typeof body !== "object" || Array.isArray(body)) {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid request body",
    },
    { status: 400 }
  );
}
const { currentPassword, newPassword, confirmPassword } = body;

    //    VALIDATE REQUIRED FIELDS
      if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      typeof newPassword !== "string" ||
      !newPassword ||
      typeof confirmPassword !== "string" ||
      !confirmPassword
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "All password fields are required",
        },
        { status: 400 }
      );
    }

    //  CHECK NEW PASSWORD LENGTH

    if(newPassword.length < 8){
        return NextResponse.json(
            {
                success:false,
                message:"New password must be at least 8 characters long"
            },
            {status:400}
        );
    }
    //  CHECK PASSWORD CONFIRMATION
    if(newPassword!==confirmPassword){
        return NextResponse.json(
            {
                success: false,
          message: "New password and confirm password do not match",
            },
            {status:400}
        );
    }
    //FIND LOGGED IN EMPLOYEE
      const employee = await Employee.findOne({
      _id: user.userId,
      role: "Employee",
      isActive: true,
    });

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found or account is inactive",
        },
        { status: 404 }
      );
    }
    

    //VERIFY CURRENT PASSWORD

     const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      employee.password
    );

    if (!isPasswordCorrect) {
      return NextResponse.json(
        {
          success: false,
          message: "Current password is incorrect",
        },
        { status: 400 }
      );
    }
// CHECK NEW PASSWORD IS DIFFERENT

const isSamePassword = await bcrypt.compare(
    newPassword,
    employee.password
);
if(isSamePassword){
    return NextResponse.json(
        {
            success:false,
            message:"New password must be different from current password"
        },
        {status:400}
    )


}

// HASH NEW PASSWORD
  const hashedPassword = await bcrypt.hash(newPassword, 12);
  employee.password = hashedPassword;
await employee.save();

//   RETURN SUCCESS RESPONSE
  return NextResponse.json(
      {
        success: true,
        message: "Password changed successfully",
      },
      { status: 200 }
    );
    }catch(error){
        console.error("Change password error:",error);

        return NextResponse.json(
            {
                success:false,
                message:"Internel server error"
            },
            {status:500}
        )

    }
    
}