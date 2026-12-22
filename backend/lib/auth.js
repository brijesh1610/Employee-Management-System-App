import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// VERIFY  JWT TOKEN

export function verifyAuth(request) {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return {
        user: null,
        error: NextResponse.json(
          {
            success: false,
            message: "Authentication token is required",
          },
          { status: 401 }
        ),
      };
    }
     const token = authHeader.split(" ")[1];

      if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in .env.local");
    }
 const decoded = jwt.verify(token, process.env.JWT_SECRET);

 return{
    user:decoded,
    error:null
 };

  } catch(error) {
    console.error("JWT verification error:", error.message);
    return{
          user: null,
      error: NextResponse.json(
        {
          success: false,
          message: "Invalid or expired token",
        },
        { status: 401 }
      ),
    };
  }
}

//CHECK USER ROLE


export function authorizeRole(request, allowedRoles){
    const auth=verifyAuth(request);
    if(auth.error){
        return auth;
    }
    if(!allowedRoles.includes(auth.user.role)){
        return{
            user:null,
            error:NextResponse.json(
                {
                     success: false,
          message: "Access denied. You are not authorized.",
                },
                  { status: 403 }
            ),
        };
    }
return auth;
}