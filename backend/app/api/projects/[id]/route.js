import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { verifyAuth } from "@/lib/auth";
import Project from "@/models/Projects";
import Employee from "@/models/Employee";

export async function GET(request, { params }) {
  try {
    const { user, error } = verifyAuth(request);
    if (error) return error;

    if (user.role !== "Admin") {
      return NextResponse.json(
        { success: false, message: "Access denied. Admins only" },
        { status: 403 },
      );
    }
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID" },
        { status: 400 },
      );
    }
    await connectDB();
    const project = await Project.findById(id)
      .populate(
        "assignedEmployees",
        "name email employeeId designation department",
      )
      .lean();

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      {
        success: true,
        message: "Project fetched successfully",
        project,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get single project error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}

// PUT - Update project

export async function PUT(request, { params }) {
  try {
    const { user, error } = verifyAuth(request);
    if (error) return error;

    if (user.role !== "Admin") {
      return NextResponse.json(
        { success: false, message: "Access denied. Admins only" },
        { status: 403 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID" },
        { status: 400 },
      );
    }

    await connectDB();

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body" },
        { status: 400 },
      );
    }

    const project = await Project.findById(id);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 },
      );
    }

    const {
      projectName,
      description,
      startDate,
      endDate,
      assignedEmployees,
      stages,
    } = body || {};

    if (projectName !== undefined) {
      if (typeof projectName !== "string" || !projectName.trim()) {
        return NextResponse.json(
          { success: false, message: "Valid project name is required" },
          { status: 400 },
        );
      }
      project.projectName = projectName.trim();
    }
    if (description !== undefined) {
      if (typeof description !== "string") {
        return NextResponse.json(
          { success: false, message: "Invalid project description" },
          { status: 400 },
        );
      }

      project.description = description.trim();
    }
    if (startDate !== undefined) {
      const date = startDate ? new Date(startDate) : null;

      if (date && Number.isNaN(date.getTime())) {
        return NextResponse.json(
          { success: false, message: "Invalid start date" },
          { status: 400 },
        );
      }

      project.startDate = date;
    }
    if (endDate !== undefined) {
      const date = endDate ? new Date(endDate) : null;

      if (date && Number.isNaN(date.getTime())) {
        return NextResponse.json(
          { success: false, message: "Invalid end date" },
          { status: 400 },
        );
      }

      project.endDate = date;
    }
    if (
      project.startDate &&
      project.endDate &&
      project.endDate < project.startDate
    ) {
      return NextResponse.json(
        { success: false, message: "End date cannot be before start date" },
        { status: 400 },
      );
    }

    if (assignedEmployees !== undefined) {
      if (!Array.isArray(assignedEmployees)) {
        return NextResponse.json(
          { success: false, message: "Assigned employees must be an array" },
          { status: 400 },
        );
      }
      const uniqueIds = [...new Set(assignedEmployees)];
      if (
        uniqueIds.some(
          (employeeId) =>
            typeof employeeId !== "string" ||
            !mongoose.Types.ObjectId.isValid(employeeId),
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid employee ID" },
          { status: 400 },
        );
      }

      const employees = await Employee.find({
        _id: { $in: uniqueIds },
        role: "Employee",
        isActive: true,
      }).select("_id");

      if (employees.length !== uniqueIds.length) {
        return NextResponse.json(
          {
            success: false,
            message: "One or more employees are invalid or inactive",
          },
          { status: 400 },
        );
      }

      project.assignedEmployees = employees.map((employee) => employee._id);
    }
    if (stages !== undefined) {
      if (!Array.isArray(stages)) {
        return NextResponse.json(
          { success: false, message: "Stages must be an array" },
          { status: 400 },
        );
      }
      const updatedStages = stages.map((stage) => {
        const name = typeof stage === "string" ? stage : stage?.name;

        if (typeof name !== "string" || !name.trim()) {
          return null;
        }

        return {
          name: name.trim(),
          isCompleted:
            typeof stage === "object" && stage !== null
              ? stage.isCompleted === true
              : false,
        };
      });

      if (updatedStages.some((stage) => stage === null)) {
        return NextResponse.json(
          { success: false, message: "Every stage must have a valid name" },
          { status: 400 },
        );
      }

      project.stages = updatedStages;
    }

    // Recalculate progress and status
    const totalStages = project.stages.length;

    const completedStages = project.stages.filter(
      (stage) => stage.isCompleted,
    ).length;

    project.progress =
      totalStages === 0 ? 0 : Math.round((completedStages / totalStages) * 100);

    project.status =
      totalStages > 0 && project.progress === 100
        ? "Completed"
        : project.progress > 0
          ? "Active"
          : "Pending";

    await project.save();

    const updatedProject = await Project.findById(id)
      .populate(
        "assignedEmployees",
        "name email employeeId designation department",
      )
      .lean();

    return NextResponse.json(
      {
        success: true,
        message: "Project updated successfully",
        project: updatedProject,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update project error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}

// DELETE - Delete project
export async function DELETE(request, { params }) {
  try {
    const { user, error } = verifyAuth(request);
    if (error) return error;

    if (user.role !== "Admin") {
      return NextResponse.json(
        { success: false, message: "Access denied. Admins only" },
        { status: 403 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid project ID" },
        { status: 400 },
      );
    }

    await connectDB();

    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Project deleted successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete project error:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
