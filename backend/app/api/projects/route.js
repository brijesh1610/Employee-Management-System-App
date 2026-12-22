import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { verifyAuth } from "@/lib/auth";
import Project from "@/models/Projects";
import Employee from "@/models/Employee";

export async function POST(request) {
  try {
    // VERIFY JWT TOKEN
    const { user, error } = verifyAuth(request);

    if (error) return error;

    //  ALLOW ONLY ADMIN
    if (user.role !== "Admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied. Admins only",
        },
        { status: 403 },
      );
    }

    //  CONNECT TO MONGODB
    await connectDB();

    //  READ REQUEST BODY
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body",
        },
        { status: 400 },
      );
    }

    const {
      projectName,
      description,
      startDate,
      endDate,
      assignedEmployees = [],
      stages = [],
    } = body || {};

    //VALIDATE PROJECT NAME

    if (typeof projectName !== "string" || !projectName.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Project name is required",
        },
        { status: 400 },
      );
    }

    //VALIDATE EMPLOYEED AND STAGES

    if (!Array.isArray(assignedEmployees) || !Array.isArray(stages)) {
      return NextResponse.json(
        {
          success: false,
          message: "Employees and stages must be arrays",
        },
        { status: 400 },
      );
    }

    const validStages = stages.map((stage) => {
      const name = typeof stage === "string" ? stage : stage?.name;

      if (typeof name !== "string" || !name.trim()) {
        return null;
      }

      return {
        name: name.trim(),
        isCompleted: false,
      };
    });
    if (validStages.some((stage) => stage === null)) {
      return NextResponse.json(
        {
          success: false,
          message: "Every stage must have a valid name",
        },
        { status: 400 },
      );
    }
    //VALIDATE ASSIGNED EMPLOYESS
    const uniqueEmployeeIds = [...new Set(assignedEmployees)];

    if (
      uniqueEmployeeIds.some(
        (id) => typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id),
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID",
        },
        { status: 400 },
      );
    }

    const employees = await Employee.find({
      _id: { $in: uniqueEmployeeIds },
      role: "Employee",
      isActive: true,
    }).select("_id");

    if (employees.length !== uniqueEmployeeIds.length) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more employees are invalid or inactive",
        },
        { status: 400 },
      );
    }

    //VALIDATE DATES
    const parsedStartDate = startDate ? new Date(startDate) : null;
    const parsedEndDate = endDate ? new Date(endDate) : null;

    if (
      (startDate && Number.isNaN(parsedStartDate.getTime())) ||
      (endDate && Number.isNaN(parsedEndDate.getTime()))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid project date",
        },
        { status: 400 },
      );
    }
    if (parsedStartDate && parsedEndDate && parsedEndDate < parsedStartDate) {
      return NextResponse.json(
        {
          success: false,
          message: "End date cannot be before start date",
        },
        { status: 400 },
      );
    }

    //CALCULATE PROGRESS AND STATUS
    const progress =
      validStages.length === 0
        ? 0
        : Math.round(
            (validStages.filter((stage) => stage.isCompleted).length /
              validStages.length) *
              100,
          );
    const status =
      progress === 100 && validStages.length > 0
        ? "Completed"
        : progress > 0
          ? "Active"
          : "Pending";

    //CREATE PROJECT

    const project = await Project.create({
      projectName: projectName.trim(),
      description: typeof description === "string" ? description.trim() : "",
      startDate: parsedStartDate,
      endDate: parsedEndDate,
      assignedEmployees: employees.map((employee) => employee._id),
      stages: validStages,
      progress,
      status,
    });

    //  Return response
    const createdProject = await Project.findById(project._id)
      .populate(
        "assignedEmployees",
        "name email employeeId designation department",
      )
      .lean();

    return NextResponse.json(
      {
        success: true,
        message: "Project created successfully",
        project: createdProject,
      },
      { status: 201 },
    );
  } catch {
    error;
  }
  {
    console.error("Create project API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}

export async function GET(request) {
  try {
    // Verify authentication
    const { user, error } = verifyAuth(request);

    if (error) return error;

    // Only Admin can view all projects
    if (user.role !== "Admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied. Admins only",
        },
        { status: 403 },
      );
    }

    // Connect to MongoDB
    await connectDB();

    //FETCTH ALL PROJECTS
    const projects = await Project.find()
      .populate(
        "assignedEmployees",
        "name email employeeId designation department",
      )
      .sort({ createdAt: -1 })
      .lean();

    //RETURN RESPONSE
    return NextResponse.json(
      {
        success: true,
        message: "Projects fetched successfully",
        totalProjects: projects.length,
        projects,
      },
      { status: 200 },
    );
  } catch {
    error;
  }
  {
    console.error("Get projects API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
