import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import PasswordResetOtp from "@/models/PasswordResetOtp";

export async function POST(request) {
  try {
    await connectDB();
    const { email, resetToken, newPassword, confirmPassword } =
      await request.json();

    if (!email?.trim() || !resetToken || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 },
      );
    }
    if (newPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "Passwords do not match" },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const otpRecord = await PasswordResetOtp.findOne({
      email: normalizedEmail,
      verified: true,
      resetTokenExpiresAt: { $gt: new Date() },
    });
    if (!otpRecord || !otpRecord.resetTokenHash) {
      return NextResponse.json(
        {
          success: false,
          message: "Password reset session expired. Verify OTP again.",
        },
        { status: 400 },
      );
    }
    const providedTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const isTokenValid = crypto.timingSafeEqual(
      Buffer.from(providedTokenHash, "hex"),
      Buffer.from(otpRecord.resetTokenHash, "hex"),
    );

    if (!isTokenValid) {
      return NextResponse.json(
        { success: false, message: "Invalid reset token" },
        { status: 400 },
      );
    }
    const employee = await Employee.findOne({
      email: normalizedEmail,
      role: "Employee",
      isActive: true,
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee not found or inactive" },
        { status: 404 },
      );
    }

    employee.password = await bcrypt.hash(newPassword, 12);
    await employee.save();

    await PasswordResetOtp.deleteOne({
      _id: otpRecord._id,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Password reset successfully. Please login with your new password.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Reset password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to reset password",
      },
      { status: 500 }
    );
  }
  }

