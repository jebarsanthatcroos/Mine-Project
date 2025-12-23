// TEMPORARY VERSION - REMOVE AUTH CHECKS FOR DEVELOPMENT
// app/api/admin/doctor/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Doctor, { IDoctorModel } from '@/models/Doctor';
import User from '@/models/User';
// import { getServerSession } from 'next-auth';
// import { authOptions } from '@/lib/auth';

// ⚠️ WARNING: This version has NO AUTHENTICATION
// Only use for development/testing
// Re-enable auth before deploying to production!

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    console.log('🔍 Doctor API - GET request received');

    // TEMPORARILY BYPASS AUTH FOR TESTING
    // const session = await getServerSession(authOptions);
    // if (!session?.user?.id) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search');
    const specialization = searchParams.get('specialization');
    const department = searchParams.get('department');
    const isVerified = searchParams.get('isVerified');
    const day = searchParams.get('day');
    const topRated = searchParams.get('topRated');

    if (topRated === 'true') {
      const doctors = await (Doctor as IDoctorModel).findTopRated(limit);
      return NextResponse.json({
        success: true,
        count: doctors.length,
        data: doctors.map((doctor: any) => ({
          id: doctor._id.toString(),
          user: doctor.user,
          profile: doctor.profile,
          appointments: doctor.appointments,
          patients: doctor.patients,
          schedules: doctor.schedules,
          createdAt: doctor.createdAt,
          updatedAt: doctor.updatedAt,
        })),
      });
    }

    if (specialization) {
      const doctors = await (Doctor as IDoctorModel).findBySpecialization(
        specialization,
        limit
      );
      return NextResponse.json({
        success: true,
        count: doctors.length,
        data: doctors.map((doctor: any) => ({
          id: doctor._id.toString(),
          user: doctor.user,
          profile: doctor.profile,
          appointments: doctor.appointments,
          patients: doctor.patients,
          schedules: doctor.schedules,
          createdAt: doctor.createdAt,
          updatedAt: doctor.updatedAt,
        })),
      });
    }

    if (day) {
      const time = searchParams.get('time') || '09:00';
      const doctors = await (Doctor as IDoctorModel).findAvailableDoctors(
        day,
        time,
        limit
      );
      return NextResponse.json({
        success: true,
        count: doctors.length,
        data: doctors.map((doctor: any) => ({
          id: doctor._id.toString(),
          user: doctor.user,
          profile: doctor.profile,
          appointments: doctor.appointments,
          patients: doctor.patients,
          schedules: doctor.schedules,
          createdAt: doctor.createdAt,
          updatedAt: doctor.updatedAt,
        })),
      });
    }

    const query: any = {};

    if (search) {
      const users = await User.find({
        name: { $regex: search, $options: 'i' },
      }).select('_id');
      const userIds = users.map(u => u._id);
      query.user = { $in: userIds };
    }

    if (department) {
      query['profile.department'] = { $regex: department, $options: 'i' };
    }

    if (isVerified !== null && isVerified !== undefined) {
      query['profile.isVerified'] = isVerified === 'true';
    }

    const doctors = await Doctor.find(query)
      .populate('user', 'name email phone image')
      .limit(limit)
      .sort({ createdAt: -1 })
      .lean();

    console.log(`✅ Found ${doctors.length} doctors`);

    return NextResponse.json({
      success: true,
      count: doctors.length,
      data: doctors.map((doctor: any) => ({
        id: doctor._id.toString(),
        user: doctor.user,
        profile: doctor.profile,
        appointments: doctor.appointments,
        patients: doctor.patients,
        schedules: doctor.schedules,
        createdAt: doctor.createdAt,
        updatedAt: doctor.updatedAt,
      })),
    });
  } catch (error) {
    console.error('❌ Error fetching doctors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch doctors' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    console.log('🔍 Doctor API - POST request received');

    // TEMPORARILY BYPASS AUTH FOR TESTING
    // const session = await getServerSession(authOptions);
    // if (!session?.user?.id) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const body = await request.json();
    console.log('📋 Request body:', JSON.stringify(body, null, 2));

    const { userId, profile } = body;

    if (!userId || !profile) {
      return NextResponse.json(
        { error: 'Missing required fields: userId and profile are required' },
        { status: 400 }
      );
    }

    const {
      specialization,
      qualifications,
      experience,
      consultationFee,
      availability,
      department,
      licenseNumber,
      licenseExpiry,
      languages,
      services,
    } = profile;

    if (
      !specialization ||
      !qualifications ||
      experience === undefined ||
      consultationFee === undefined ||
      !availability ||
      !department ||
      !licenseNumber ||
      !licenseExpiry ||
      !languages ||
      !services
    ) {
      return NextResponse.json(
        {
          error:
            'Missing required profile fields: specialization, qualifications, experience, consultationFee, availability, department, licenseNumber, licenseExpiry, languages, and services are required',
        },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const existingDoctor = await Doctor.findOne({ user: userId });
    if (existingDoctor) {
      return NextResponse.json(
        { error: 'Doctor profile already exists for this user' },
        { status: 409 }
      );
    }

    const existingLicense = await Doctor.findOne({
      'profile.licenseNumber': licenseNumber.toUpperCase(),
    });
    if (existingLicense) {
      return NextResponse.json(
        { error: 'A doctor with this license number already exists' },
        { status: 409 }
      );
    }

    const doctor = new Doctor({
      user: userId,
      profile: {
        specialization,
        qualifications,
        experience,
        consultationFee,
        availability,
        hospitalAffiliation: profile.hospitalAffiliation,
        department,
        licenseNumber: licenseNumber.toUpperCase(),
        licenseExpiry: new Date(licenseExpiry),
        isVerified: false,
        languages,
        services,
        awards: profile.awards || [],
        publications: profile.publications || [],
        rating: {
          average: 0,
          count: 0,
        },
      },
      appointments: [],
      patients: [],
      schedules: [],
    });

    await doctor.save();
    await doctor.populate('user', 'name email phone image');

    console.log('✅ Doctor created successfully');

    return NextResponse.json(
      {
        success: true,
        data: {
          id: doctor._id.toString(),
          user: doctor.user,
          profile: doctor.profile,
          appointments: doctor.appointments,
          patients: doctor.patients,
          schedules: doctor.schedules,
          createdAt: doctor.createdAt,
          updatedAt: doctor.updatedAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('❌ Error creating doctor:', error);

    if (error.code === 11000) {
      if (error.keyPattern?.user) {
        return NextResponse.json(
          { error: 'Doctor profile already exists for this user' },
          { status: 409 }
        );
      }
      if (error.keyPattern?.['profile.licenseNumber']) {
        return NextResponse.json(
          { error: 'A doctor with this license number already exists' },
          { status: 409 }
        );
      }
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => err.message);
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create doctor profile', details: error.message },
      { status: 500 }
    );
  }
}
