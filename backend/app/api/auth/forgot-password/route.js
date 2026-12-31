import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import PasswordResetOtp from "@/models/PasswordResetOtp";
import { sendOtpEmail } from "@/lib/mailer";

export async function POST(request) {
  try {
    await connectDB();

    let body;
    try {
      body = await request.json();
    } catch (error) {
      if (error instanceof SyntaxError) {
        return NextResponse.json(
          { success: false, message: "Invalid JSON body" },
          { status: 400 },
        );
      }
      throw error;
    }

    const email = body?.email;
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Valid email is required" },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const employee = await Employee.findOne({
      email: normalizedEmail,
      role: "Employee",
      isActive: true,
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee email not found" },
        { status: 404 }
      );
    }

    // CHECK 60-SECOND RESEND COOLDOWN
    const existingRecord = await PasswordResetOtp.findOne({
      email: normalizedEmail,
    });

    if (existingRecord?.updatedAt) {
      const elapsedTime = Date.now() - existingRecord.updatedAt.getTime();
      const cooldownTime = 60 * 1000;

      if (elapsedTime < cooldownTime) {
        const remainingSeconds = Math.ceil(
          (cooldownTime - elapsedTime) / 1000
        );

        return NextResponse.json(
          {
            success: false,
            message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
          },
          { status: 429 }
        );
      }
    }

    // GENERATE A 4-DIGIT OTP
    const otp = crypto.randomInt(1000, 10000).toString();
    // HASH OTP BEFORE SAVING
    const otpHash = await bcrypt.hash(otp, 10);

    // SAVE OTP WITH 5-MINUTE EXPIRY
    await PasswordResetOtp.findOneAndUpdate(
      { email: normalizedEmail },
      {
        otpHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        attempts: 0,
        verified: false,
        resetTokenHash: null,
        resetTokenExpiresAt: null,
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    // SEND OTP TO YOUR CONFIGURED GMAIL
    try {
      await sendOtpEmail(otp);
    } catch (emailError) {
      await PasswordResetOtp.deleteOne({ email: normalizedEmail, otpHash });
      throw emailError;
    }

    return NextResponse.json(
      {
        success: true,
        message: "OTP sent successfully to the demo Gmail account",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to send OTP. Please try again.",
      },
      { status: 500 }
    );
  }
}