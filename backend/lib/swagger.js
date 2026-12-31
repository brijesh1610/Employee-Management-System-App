const swaggerSpec = {
  openapi: "3.0.0",

  info: {
    title: "Employee Management System API",
    version: "1.0.0",
    description: "API documentation for Employee Management System",
  },

  servers: [
    {
      url: "http://localhost:8000",
      description: "Local development server",
    },
  ],

  tags: [
    {
      name: "Authentication",
      description: "Admin and Employee authentication APIs",
    },
    {
      name: "Employees",
      description: "Employee management APIs",
    },
    {
      name: "Attendance",
      description: "Employee attendance and GPS tracking APIs",
    },
    {
      name: "Projects",
      description: "Project management APIs",
    },
    {
      name: "Tracking",
      description: "Employee GPS location tracking APIs",
    },
  ],

  // JWT Authorization configuration
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },

  paths: {
    // ADMIN REGISTRATION
    "/api/auth/register-admin": {
      post: {
        tags: ["Authentication"],
        summary: "Register the first Admin",
        description: "Creates the initial Admin account.",

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: {
                    type: "string",
                    example: "Rahul Sharma",
                  },
                  email: {
                    type: "string",
                    example: "rahul@gmail.com",
                  },
                  password: {
                    type: "string",
                    example: "Rahul12345",
                  },
                },
              },
            },
          },
        },

        responses: {
          201: {
            description: "Admin registered successfully",
          },
          400: {
            description: "Invalid or missing input",
          },
          403: {
            description: "Admin account already exists",
          },
          409: {
            description: "Email already registered",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // ADMIN AND EMPLOYEE LOGIN
    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Admin and Employee Login",
        description: "Authenticates Admin or Employee and returns a JWT token.",

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password", "role"],
                properties: {
                  email: {
                    type: "string",
                    example: "admin@example.com",
                  },
                  password: {
                    type: "string",
                    example: "Admin12345",
                  },
                  role: {
                    type: "string",
                    enum: ["Admin", "Employee"],
                    example: "Admin",
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "Login successful. JWT token returned.",
          },
          400: {
            description: "Missing fields or invalid role",
          },
          401: {
            description: "Invalid email or password",
          },
          403: {
            description: "Account is inactive",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // FORGOT PASSWORD - SEND OTP
    "/api/auth/forgot-password": {
      post: {
        tags: ["Authentication"],
        summary: "Send Password Reset OTP",
        description:
          "Checks the employee's registered email and sends a 4-digit password reset OTP to the configured demo Gmail account.",

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "employee@example.com",
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "OTP sent successfully to demo Gmail account",
          },
          400: {
            description: "Email is required",
          },
          404: {
            description: "Employee email not found",
          },
          429: {
            description: "Please wait before requesting another OTP",
          },
          500: {
            description: "Unable to send OTP",
          },
        },
      },
    },

    // VERIFY PASSWORD RESET OTP
    "/api/auth/verify-otp": {
      post: {
        tags: ["Authentication"],
        summary: "Verify Password Reset OTP",
        description:
          "Verifies the 4-digit OTP sent to the configured demo Gmail account and returns a reset token.",

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "otp"],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "employee@example.com",
                  },
                  otp: {
                    type: "string",
                    example: "4829",
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "OTP verified successfully. Reset token returned.",
          },
          400: {
            description: "Invalid OTP, expired OTP or missing fields",
          },
          404: {
            description: "OTP not found",
          },
          429: {
            description: "Too many incorrect OTP attempts",
          },
          500: {
            description: "Unable to verify OTP",
          },
        },
      },
    },

    // RESET EMPLOYEE PASSWORD
    "/api/auth/reset-password": {
      post: {
        tags: ["Authentication"],
        summary: "Reset Employee Password",
        description:
          "Resets the employee password after successful OTP verification using the reset token.",

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "email",
                  "resetToken",
                  "newPassword",
                  "confirmPassword",
                ],
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "employee@example.com",
                  },
                  resetToken: {
                    type: "string",
                    example: "your_reset_token_from_verify_otp",
                  },
                  newPassword: {
                    type: "string",
                    example: "NewPassword123",
                  },
                  confirmPassword: {
                    type: "string",
                    example: "NewPassword123",
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "Password reset successfully",
          },
          400: {
            description: "Invalid reset token or password details",
          },
          404: {
            description: "Employee not found or inactive",
          },
          500: {
            description: "Unable to reset password",
          },
        },
      },
    },

    // EMPLOYEE LIST AND CREATE
    "/api/employees": {
      get: {
        tags: ["Employees"],
        summary: "Get all Employees",
        description: "Admin-only API. Fetches all employees from MongoDB.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Employees fetched successfully",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can access this API",
          },
          500: {
            description: "Internal server error",
          },
        },
      },

      post: {
        tags: ["Employees"],
        summary: "Create a new Employee",
        description:
          "Admin-only API. Creates an employee with an automatically generated Employee ID and temporary password.",

        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "designation", "department"],
                properties: {
                  name: {
                    type: "string",
                    example: "Amit Patel",
                  },
                  email: {
                    type: "string",
                    example: "amit@gmail.com",
                  },
                  designation: {
                    type: "string",
                    example: "Frontend Developer",
                  },
                  department: {
                    type: "string",
                    example: "Development",
                  },
                },
              },
            },
          },
        },

        responses: {
          201: {
            description: "Employee created successfully",
          },
          400: {
            description: "Invalid or missing input",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can create employees",
          },
          409: {
            description: "Email already registered",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // EMPLOYEE BY ID
    "/api/employees/{id}": {
      get: {
        tags: ["Employees"],
        summary: "Get Employee by ID",
        description:
          "Admin-only API. Fetches a single employee using MongoDB ID.",

        security: [{ bearerAuth: [] }],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB Employee ID",
            schema: {
              type: "string",
              example: "675abc123456789012345678",
            },
          },
        ],

        responses: {
          200: {
            description: "Employee details fetched successfully",
          },
          400: {
            description: "Invalid employee ID",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can access this API",
          },
          404: {
            description: "Employee not found",
          },
          500: {
            description: "Internal server error",
          },
        },
      },

      put: {
        tags: ["Employees"],
        summary: "Update Employee",
        description:
          "Admin-only API. Updates employee details using MongoDB ID.",

        security: [{ bearerAuth: [] }],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB Employee ID",
            schema: {
              type: "string",
              example: "6b224f24456fd16fc54ff146",
            },
          },
        ],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: [
                  "name",
                  "email",
                  "designation",
                  "department",
                  "isActive",
                ],
                properties: {
                  name: {
                    type: "string",
                    example: "Amit Patel",
                  },
                  email: {
                    type: "string",
                    example: "amit@gmail.com",
                  },
                  designation: {
                    type: "string",
                    example: "Senior Frontend Developer",
                  },
                  department: {
                    type: "string",
                    example: "Development",
                  },
                  isActive: {
                    type: "boolean",
                    example: true,
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "Employee updated successfully",
          },
          400: {
            description: "Invalid employee ID or input",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can update employees",
          },
          404: {
            description: "Employee not found",
          },
          409: {
            description: "Email already registered",
          },
          500: {
            description: "Internal server error",
          },
        },
      },

      delete: {
        tags: ["Employees"],
        summary: "Delete Employee",
        description:
          "Delete an employee using their MongoDB ID. Admin access required.",

        security: [{ bearerAuth: [] }],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB Employee ID",
            schema: {
              type: "string",
            },
            example: "6b224f24456fd16fc54ff146",
          },
        ],

        responses: {
          200: {
            description: "Employee deleted successfully",
          },
          400: {
            description: "Invalid employee ID",
          },
          401: {
            description: "Authentication token is missing or invalid",
          },
          403: {
            description: "Admin access required",
          },
          404: {
            description: "Employee not found",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // EMPLOYEE PROFILE
    "/api/employees/profile": {
      get: {
        tags: ["Employees"],
        summary: "Get Logged-in Employee Profile",
        description:
          "Fetch the profile of the employee authenticated with JWT.",

        security: [{ bearerAuth: [] }],

        responses: {
          200: {
            description: "Employee profile fetched successfully",
          },
          401: {
            description: "Authentication token is missing or invalid",
          },
          403: {
            description: "Employee access required",
          },
          404: {
            description: "Employee not found or inactive",
          },
          500: {
            description: "Internal server error",
          },
        },
      },

      put: {
        tags: ["Employees"],
        summary: "Update Employee Profile",
        description: "Allows a logged-in Employee to update their own profile.",

        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "designation", "department"],
                properties: {
                  name: {
                    type: "string",
                    example: "Amit Patel",
                  },
                  email: {
                    type: "string",
                    example: "amit@gmail.com",
                  },
                  designation: {
                    type: "string",
                    example: "Senior Frontend Developer",
                  },
                  department: {
                    type: "string",
                    example: "Development",
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "Profile updated successfully",
          },
          400: {
            description: "Invalid or missing input",
          },
          401: {
            description: "Authentication token is missing or invalid",
          },
          403: {
            description: "Only Employees can update their profile",
          },
          404: {
            description: "Employee not found or account inactive",
          },
          409: {
            description: "Email already exists",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // CHANGE PASSWORD
    "/api/employees/change-password": {
      post: {
        tags: ["Employees"],
        summary: "Change Employee Password",
        description:
          "Allows an authenticated Employee to change their password using their current password.",

        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["currentPassword", "newPassword", "confirmPassword"],
                properties: {
                  currentPassword: {
                    type: "string",
                    example: "Amit@12345",
                  },
                  newPassword: {
                    type: "string",
                    example: "NewAmit@12345",
                  },
                  confirmPassword: {
                    type: "string",
                    example: "NewAmit@12345",
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "Password changed successfully",
          },
          400: {
            description: "Invalid password or password confirmation mismatch",
          },
          401: {
            description: "Authentication token is missing or invalid",
          },
          403: {
            description: "Only Employees can change their password",
          },
          404: {
            description: "Employee not found or account inactive",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // PROJECT MANAGEMENT APIs
    "/api/projects": {
      get: {
        tags: ["Projects"],
        summary: "Get All Projects",
        description:
          "Admin-only API. Fetches all projects with assigned employee details.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Projects fetched successfully",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can access this API",
          },
          500: {
            description: "Internal server error",
          },
        },
      },

      post: {
        tags: ["Projects"],
        summary: "Create a New Project",
        description: "Admin-only API. Creates a project and assigns employees.",
        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["projectName"],
                properties: {
                  projectName: {
                    type: "string",
                    example: "Employee Management System",
                  },
                  description: {
                    type: "string",
                    example: "Develop an employee management application",
                  },
                  startDate: {
                    type: "string",
                    format: "date",
                    example: "2026-12-22",
                  },
                  endDate: {
                    type: "string",
                    format: "date",
                    example: "2027-02-22",
                  },
                  assignedEmployees: {
                    type: "array",
                    items: {
                      type: "string",
                    },
                    example: ["676a1234567890abcdef1234"],
                  },
                  stages: {
                    type: "array",
                    items: {
                      type: "object",
                      required: ["name"],
                      properties: {
                        name: {
                          type: "string",
                          example: "Frontend Development",
                        },
                      },
                    },
                    example: [
                      { name: "Planning" },
                      { name: "UI Design" },
                      { name: "Frontend Development" },
                      { name: "Backend Development" },
                      { name: "Testing" },
                    ],
                  },
                },
              },
            },
          },
        },

        responses: {
          201: {
            description: "Project created successfully",
          },
          400: {
            description: "Invalid or missing project details",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can create projects",
          },
          404: {
            description: "One or more employees not found",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    "/api/projects/{id}": {
      get: {
        tags: ["Projects"],
        summary: "Get Project by ID",
        description:
          "Admin-only API. Fetches a single project using MongoDB ID.",
        security: [{ bearerAuth: [] }],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB Project ID",
            schema: {
              type: "string",
              example: "676a1234567890abcdef1234",
            },
          },
        ],

        responses: {
          200: {
            description: "Project fetched successfully",
          },
          400: {
            description: "Invalid project ID",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can access this API",
          },
          404: {
            description: "Project not found",
          },
          500: {
            description: "Internal server error",
          },
        },
      },

      put: {
        tags: ["Projects"],
        summary: "Update Project",
        description:
          "Admin-only API. Updates project details and assigned employees.",
        security: [{ bearerAuth: [] }],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB Project ID",
            schema: {
              type: "string",
              example: "676a1234567890abcdef1234",
            },
          },
        ],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  projectName: {
                    type: "string",
                    example: "Updated Employee Management System",
                  },
                  description: {
                    type: "string",
                    example: "Updated project description",
                  },
                  startDate: {
                    type: "string",
                    format: "date",
                    example: "2026-12-22",
                  },
                  endDate: {
                    type: "string",
                    format: "date",
                    example: "2027-03-22",
                  },
                  assignedEmployees: {
                    type: "array",
                    items: {
                      type: "string",
                    },
                    example: ["676a1234567890abcdef1234"],
                  },
                  stages: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: {
                          type: "string",
                          example: "Frontend Development",
                        },
                        isCompleted: {
                          type: "boolean",
                          example: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "Project updated successfully",
          },
          400: {
            description: "Invalid project ID or input",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can update projects",
          },
          404: {
            description: "Project or employee not found",
          },
          500: {
            description: "Internal server error",
          },
        },
      },

      delete: {
        tags: ["Projects"],
        summary: "Delete Project",
        description: "Admin-only API. Deletes a project using MongoDB ID.",
        security: [{ bearerAuth: [] }],

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "MongoDB Project ID",
            schema: {
              type: "string",
              example: "676a1234567890abcdef1234",
            },
          },
        ],

        responses: {
          200: {
            description: "Project deleted successfully",
          },
          400: {
            description: "Invalid project ID",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only Admin can delete projects",
          },
          404: {
            description: "Project not found",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // EMPLOYEE CHECK-IN
    "/api/attendance/check-in": {
      post: {
        tags: ["Attendance"],
        summary: "Employee Check-In",
        description:
          "Allows an authenticated employee to mark daily attendance with GPS location.",

        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["latitude", "longitude"],
                properties: {
                  latitude: {
                    type: "number",
                    example: 23.0225,
                  },
                  longitude: {
                    type: "number",
                    example: 72.5714,
                  },
                },
              },
            },
          },
        },

        responses: {
          201: {
            description: "Check-in successful",
          },
          400: {
            description: "Invalid GPS coordinates",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only employees can mark attendance",
          },
          409: {
            description: "Attendance already marked for today",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // EMPLOYEE CHECK-OUT
    "/api/attendance/check-out": {
      post: {
        tags: ["Attendance"],
        summary: "Employee Check-Out",
        description:
          "Allows an authenticated employee to mark daily check-out with GPS location.",

        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["latitude", "longitude"],
                properties: {
                  latitude: {
                    type: "number",
                    example: 23.0225,
                  },
                  longitude: {
                    type: "number",
                    example: 72.5714,
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "Check-out successful",
          },
          400: {
            description: "Invalid GPS coordinates or check-in not found",
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only employees can mark attendance",
          },
          404: {
            description: "Today's attendance record not found",
          },
          409: {
            description: "Already checked out today",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // EMPLOYEE ATTENDANCE HISTORY
    "/api/attendance/history": {
      get: {
        tags: ["Attendance"],
        summary: "Get Employee Attendance History",
        description:
          "Fetches attendance history of the authenticated employee.",

        security: [{ bearerAuth: [] }],

        responses: {
          200: {
            description: "Attendance history fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: {
                      type: "boolean",
                      example: true,
                    },
                    message: {
                      type: "string",
                      example: "Attendance history fetched successfully",
                    },
                    totalRecords: {
                      type: "integer",
                      example: 5,
                    },
                    attendance: {
                      type: "array",
                      items: {
                        type: "object",
                      },
                    },
                  },
                },
              },
            },
          },
          401: {
            description: "Authentication required or invalid token",
          },
          403: {
            description: "Only employees can view attendance history",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    // ADMIN - GET ALL ATTENDANCE RECORDS
    "/api/attendance": {
      get: {
        tags: ["Attendance"],
        summary: "Get all attendance records",
        description:
          "Admin can fetch all employees' attendance records with employee details.",

        security: [{ bearerAuth: [] }],

        responses: {
          200: {
            description: "All attendance records fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: {
                      type: "boolean",
                      example: true,
                    },
                    message: {
                      type: "string",
                      example: "All attendance records fetched successfully",
                    },
                    totalRecords: {
                      type: "integer",
                      example: 2,
                    },
                    attendance: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          _id: {
                            type: "string",
                            example: "676a1234567890abcdef1234",
                          },
                          employee: {
                            type: "object",
                            properties: {
                              _id: {
                                type: "string",
                                example: "676a1234567890abcdef5678",
                              },
                              name: {
                                type: "string",
                                example: "Amit Patel",
                              },
                              email: {
                                type: "string",
                                example: "amit@gmail.com",
                              },
                              employeeId: {
                                type: "string",
                                example: "EMP001",
                              },
                              designation: {
                                type: "string",
                                example: "Frontend Developer",
                              },
                              department: {
                                type: "string",
                                example: "Development",
                              },
                            },
                          },
                          attendanceDate: {
                            type: "string",
                            example: "2026-12-21",
                          },
                          checkIn: {
                            type: "string",
                            format: "date-time",
                            nullable: true,
                            example: "2026-12-21T08:35:19.654Z",
                          },
                          checkOut: {
                            type: "string",
                            format: "date-time",
                            nullable: true,
                            example: "2026-12-21T08:36:16.155Z",
                          },
                          checkInLocation: {
                            type: "object",
                            properties: {
                              latitude: {
                                type: "number",
                                example: 23.0225,
                              },
                              longitude: {
                                type: "number",
                                example: 72.5714,
                              },
                            },
                          },
                          checkOutLocation: {
                            type: "object",
                            properties: {
                              latitude: {
                                type: "number",
                                example: 23.0225,
                              },
                              longitude: {
                                type: "number",
                                example: 72.5714,
                              },
                            },
                          },
                          status: {
                            type: "string",
                            enum: ["Present", "Absent", "Half-Day"],
                            example: "Present",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          401: {
            description: "Authentication token is missing or invalid",
          },
          403: {
            description: "Access denied. Admins only",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },

    "/api/tracking": {
      post: {
        tags: ["Tracking"],
        summary: "Update Employee GPS Location",
        description:
          "Allows an authenticated employee to save or update their latest GPS coordinates.",

        security: [{ bearerAuth: [] }],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["latitude", "longitude"],
                properties: {
                  latitude: {
                    type: "number",
                    minimum: -90,
                    maximum: 90,
                    example: 23.0225,
                  },
                  longitude: {
                    type: "number",
                    minimum: -180,
                    maximum: 180,
                    example: 72.5714,
                  },
                },
              },
            },
          },
        },

        responses: {
          200: {
            description: "Employee location updated successfully",
          },
          400: {
            description: "Invalid JSON or GPS coordinates",
          },
          401: {
            description: "Authentication token is missing or invalid",
          },
          403: {
            description: "Only employees can update their location",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
      get: {
        tags: ["Tracking"],
        summary: "Get All Employee Live Locations",
        description:
          "Admin-only API. Fetches the latest GPS location of all employees with their details.",

        security: [{ bearerAuth: [] }],

        responses: {
          200: {
            description: "Employee locations fetched successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: {
                      type: "boolean",
                      example: true,
                    },
                    message: {
                      type: "string",
                      example: "Employee locations fetched successfully",
                    },
                    totalRecords: {
                      type: "integer",
                      example: 2,
                    },
                    locations: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          _id: {
                            type: "string",
                            example: "676a1234567890abcdef1234",
                          },
                          employee: {
                            type: "object",
                            properties: {
                              _id: {
                                type: "string",
                                example: "676a1234567890abcdef5678",
                              },
                              name: {
                                type: "string",
                                example: "Amit Patel",
                              },
                              email: {
                                type: "string",
                                example: "amit@gmail.com",
                              },
                              employeeId: {
                                type: "string",
                                example: "EMP001",
                              },
                              designation: {
                                type: "string",
                                example: "Frontend Developer",
                              },
                              department: {
                                type: "string",
                                example: "Development",
                              },
                            },
                          },
                          latitude: {
                            type: "number",
                            example: 23.0225,
                          },
                          longitude: {
                            type: "number",
                            example: 72.5714,
                          },
                          lastUpdated: {
                            type: "string",
                            format: "date-time",
                            example: "2026-12-22T05:20:56.403Z",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },

          401: {
            description: "Authentication token is missing or invalid",
          },
          403: {
            description: "Access denied. Admins only",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },
  },
};

export default swaggerSpec;
