import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const firstname = String(body.firstname || '').trim();
    const lastname = String(body.lastname || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = body.password;
    const phone = String(body.phone || '').trim();
    const userType = body.userType || 'customer';

    // Validate required fields
    if (
      !firstname ||
      firstname.length > 80 ||
      !lastname ||
      lastname.length > 80 ||
      !email ||
      email.length > 254 ||
      typeof password !== 'string' ||
      !phone ||
      phone.length > 32
    ) {
      return NextResponse.json(
        { 
          success: false, 
          message: "First name, last name, email, password and phone are required",
          missingFields: {
            firstname: !firstname,
            lastname: !lastname,
            email: !email,
            password: typeof password !== 'string' || !password,
            phone: !phone
          }
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { success: false, message: "Password must be between 8 and 128 characters" },
        { status: 400 }
      );
    }

    // Validate userType
    if (!['customer', 'technician'].includes(userType)) {
      return NextResponse.json(
        { success: false, message: "Invalid user type" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true }
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user data
    const userData = {
      firstname,
      lastname,
      email,
      password: hashedPassword,
      phone,
      role: userType,
      address: "",
      lat: 0.0,
      lng: 0.0,
      rating: userType === 'technician' ? 0 : null
    };

    // Create user
    const user = await prisma.user.create({
      data: userData,
      select: {
        id: true,
        firstname: true,
        lastname: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true
      }
    });

    // Return response
    return NextResponse.json(
      {
        success: true,
        message: "Registration successful",
        data: {
          id: user.id,
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          phone: user.phone,
          role: user.role,
          createdAt: user.createdAt
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Registration failed",
      },
      { status: 500 }
    );
  }
}