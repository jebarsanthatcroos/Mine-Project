/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import Doctor from '@/models/Doctor';
import User from '@/models/User';
import Appointment from '@/models/Appointment';
import { authOptions } from '@/app/api/auth/[...nextauth]/option';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;

    const doctor = await Doctor.findById(id)
      .populate('user', 'name email phone image')
      .lean();

    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    // Get appointment count
    const appointmentCount = await Appointment.countDocuments({
      doctor: (doctor.user as any)._id,
      isActive: true,
    });

    // Get unique patient count
    const uniquePatients = await Appointment.distinct('patient', {
      doctor: (doctor.user as any)._id,
      isActive: true,
    });

    return NextResponse.json({
      success: true,
      data: {
        id: (doctor._id as any).toString(),
        user: doctor.user,
        profile: doctor.profile,
        appointments: doctor.appointments,
        patients: doctor.patients,
        schedules: doctor.schedules,
        createdAt: doctor.createdAt,
        updatedAt: doctor.updatedAt,
        stats: {
          totalAppointments: appointmentCount,
          totalPatients: uniquePatients.length,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching doctor:', error);
    return NextResponse.json(
      { error: 'Failed to fetch doctor' },
      { status: 500 }
    );
  }
}

export async function PUT(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await _request.json();

    // Check if doctor exists
    const existingDoctor = await Doctor.findById(id);
    if (!existingDoctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    // Check permissions - only admin or the doctor themselves can update
    const currentUser = await User.findById(session.user.id);
    if (
      !currentUser ||
      (currentUser.role !== 'ADMIN' &&
        existingDoctor.user.toString() !== session.user.id)
    ) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Update profile fields
    if (body.profile) {
      Object.keys(body.profile).forEach(key => {
        if (body.profile[key] !== undefined) {
          (existingDoctor.profile as any)[key] = body.profile[key];
        }
      });
    }

    // Update other fields if provided
    if (body.appointments) existingDoctor.appointments = body.appointments;
    if (body.patients) existingDoctor.patients = body.patients;
    if (body.schedules) existingDoctor.schedules = body.schedules;

    await existingDoctor.save();

    // Populate user data
    await existingDoctor.populate('user', 'name email phone image');

    return NextResponse.json({
      success: true,
      data: {
        id: existingDoctor._id.toString(),
        user: existingDoctor.user,
        profile: existingDoctor.profile,
        appointments: existingDoctor.appointments,
        patients: existingDoctor.patients,
        schedules: existingDoctor.schedules,
        createdAt: existingDoctor.createdAt,
        updatedAt: existingDoctor.updatedAt,
      },
    });
  } catch (error: any) {
    console.error('Error updating doctor:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => err.message);
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update doctor' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;

    // Check if user is admin
    const currentUser = await User.findById(session.user.id);
    if (!currentUser || currentUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const doctor = await Doctor.findByIdAndDelete(id);

    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    // Update user role back to USER
    await User.findByIdAndUpdate(doctor.user, { role: 'USER' });

    return NextResponse.json({
      success: true,
      message: 'Doctor profile deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting doctor:', error);
    return NextResponse.json(
      { error: 'Failed to delete doctor' },
      { status: 500 }
    );
  }
}
