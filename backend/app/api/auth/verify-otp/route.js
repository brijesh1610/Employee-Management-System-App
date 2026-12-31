import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/mongodb";
import PasswordResetOtp from "@/models/PasswordResetOtp";

export async function POST(request) {
  try {
    await connectDB();
    const { email, otp } = await request.json();

    if (!email?.trim() || !otp?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and OTP are required",
        },
        {
          status: 400,
        },
      );
    }
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\d{6}$/.test(otp.trim())) {
      return NextResponse.json(
        { success: false, message: "Invalid OTP format" },
        { status: 400 },
      );
    }
    const otpRecord = await PasswordResetOtp.findOne({
      email: normalizedEmail,
    });
    if (!otpRecord) {
      return NextResponse.json(
        { success: false, message: "OTP not found. Request a new OTP." },
        { status: 404 },
      );
    }
    if (otpRecord.expiresAt <= new Date()) {
      await PasswordResetOtp.deleteOne({ _id: otpRecord._id });

      return NextResponse.json(
        { success: false, message: "OTP has expired. Request a new OTP." },
        { status: 400 },
      );
    }
    if (otpRecord.verified) {
      return NextResponse.json(
        { success: false, message: "OTP has already been verified" },
        { status: 400 },
      );
    }
    if (otpRecord.attempts >= 5) {
      await PasswordResetOtp.deleteOne({ _id: otpRecord._id });

      return NextResponse.json(
        {
          success: false,
          message: "Too many incorrect attempts. Request a new OTP.",
        },
        { status: 429 },
      );
    }
    const isOtpValid = await bcrypt.compare(otp.trim(), otpRecord.otpHash);
    if (!isOtpValid) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return NextResponse.json(
        { success: false, message: "Incorrect OTP" },
        { status: 400 },
      );
    }
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    const resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    otpRecord.verified = true;
    otpRecord.resetTokenHash = resetTokenHash;
    otpRecord.resetTokenExpiresAt = resetTokenExpiresAt;
    otpRecord.expiresAt = resetTokenExpiresAt;

    await otpRecord.save();
    return NextResponse.json(
      {
        success: true,
        message: "OTP verified successfully",
        resetToken,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("OTP verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify OTP",
      },
      { status: 500 },
    );
  }
}
