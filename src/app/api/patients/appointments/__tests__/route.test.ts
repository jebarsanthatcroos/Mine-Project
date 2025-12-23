/* eslint-disable @typescript-eslint/no-require-imports */
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/patients/appointments/route';
import Appointment from '@/models/Appointment';
import Patient from '@/models/Patient';

// Mock setup
const mockExec = jest.fn();
const mockChain: any = {
  populate: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  lean: jest.fn().mockReturnThis(),
  exec: mockExec,
};

jest.mock('next/server', () => {
  return {
    NextRequest: class {
      url: string;
      constructor(url: string) {
        this.url = url;
      }
    },
    NextResponse: {
      json: (data: any, init?: { status?: number }) => ({
        json: async () => data,
        status: init?.status || 200,
      }),
    },
  };
});

jest.mock('next-auth', () => ({
  __esModule: true,
  default: jest.fn(),
  getServerSession: jest.fn().mockResolvedValue({
    user: { id: '1', email: 'jebarsanthatcroos@gmail.com' },
  }),
}));

jest.mock('@/models/Appointment', () => ({
  __esModule: true,
  default: {
    find: jest.fn(),
    countDocuments: jest.fn(),
  },
}));

jest.mock('@/models/Patient', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
  },
}));

jest.mock('@/models/User', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
  },
}));

jest.mock('@/lib/mongodb', () => ({
  connectDB: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockExec.mockResolvedValue([]);
  
  (Appointment.find as jest.Mock).mockReturnValue(mockChain);
  (Appointment.countDocuments as jest.Mock).mockResolvedValue(0);
  
  const User = require('@/models/User').default;
  (User.findOne as jest.Mock).mockResolvedValue({
    _id: '1',
    email: 'jebarsanthatcroos@gmail.com',
    role: 'PATIENT',
  });
  
  (Patient.findOne as jest.Mock).mockResolvedValue({
    _id: 'patient123',
    user: '1',
  });
});

describe('GET /api/patients/appointments', () => {
  it('should return appointments for current patient', async () => {
    const mockAppointments = [
      {
        _id: 'appointment1',
        patient: 'patient123',
        doctor: {
          _id: 'doctor123',
          user: { 
            _id: 'user456',
            name: 'Dr. Sathuska',
            email: 'dr.sathuska@test.com'
          },
          profile: { 
            specialization: 'Cardiology',
            qualifications: ['MBBS', 'MD'],
            experience: 10
          }
        },
        appointmentDate: '2024-01-15T10:00:00.000Z',
        timeSlot: '10:00 AM - 10:30 AM',
        status: 'CONFIRMED',
        reason: 'Regular checkup',
        notes: 'Patient has mild symptoms',
        createdAt: '2024-01-01T09:00:00.000Z',
      },
      {
        _id: 'appointment2',
        patient: 'patient123',
        doctor: {
          _id: 'doctor456',
          user: { 
            _id: 'user789',
            name: 'Dr. Smith',
            email: 'dr.smith@test.com'
          },
          profile: { 
            specialization: 'Dermatology',
            qualifications: ['MBBS', 'DD'],
            experience: 8
          }
        },
        appointmentDate: '2024-01-20T14:00:00.000Z',
        timeSlot: '2:00 PM - 2:30 PM',
        status: 'PENDING',
        reason: 'Skin consultation',
        notes: '',
        createdAt: '2024-01-05T11:00:00.000Z',
      },
    ];

    mockExec.mockResolvedValue(mockAppointments);
    (Appointment.countDocuments as jest.Mock).mockResolvedValue(2);

    const req = new NextRequest('http://localhost:3000/api/patients/appointments');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.appointments).toHaveLength(2);
    
    // Check first appointment
    expect(data.data.appointments[0].id).toBe('appointment1');
    expect(data.data.appointments[0].doctor.id).toBe('doctor123');
    expect(data.data.appointments[0].doctor.name).toBe('Dr. Sathuska');
    expect(data.data.appointments[0].doctor.specialization).toBe('Cardiology');
    expect(data.data.appointments[0].status).toBe('CONFIRMED');
    
    // Check second appointment
    expect(data.data.appointments[1].id).toBe('appointment2');
    expect(data.data.appointments[1].doctor.specialization).toBe('Dermatology');
    expect(data.data.appointments[1].status).toBe('PENDING');
    
    // Check pagination
    expect(data.data.pagination.total).toBe(2);
    expect(data.data.pagination.totalPages).toBe(1);
  });

  it('should filter appointments by status', async () => {
    const mockAppointments = [
      {
        _id: 'appointment1',
        status: 'CONFIRMED',
        doctor: { user: { name: 'Dr. Test' }, profile: { specialization: 'Test' } },
        appointmentDate: new Date().toISOString(),
      },
    ];

    mockExec.mockResolvedValue(mockAppointments);
    (Appointment.countDocuments as jest.Mock).mockResolvedValue(1);

    const req = new NextRequest('http://localhost:3000/api/patients/appointments?status=CONFIRMED');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.appointments[0].status).toBe('CONFIRMED');
  });

  it('should handle upcoming appointments filter', async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    
    const mockAppointments = [
      {
        _id: 'appointment1',
        status: 'CONFIRMED',
        appointmentDate: futureDate.toISOString(),
        doctor: { user: { name: 'Dr. Future' }, profile: { specialization: 'Future' } },
      },
    ];

    mockExec.mockResolvedValue(mockAppointments);
    (Appointment.countDocuments as jest.Mock).mockResolvedValue(1);

    const req = new NextRequest('http://localhost:3000/api/patients/appointments?upcoming=true');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.appointments).toHaveLength(1);
  });

  it('should return empty array when no appointments found', async () => {
    mockExec.mockResolvedValue([]);
    (Appointment.countDocuments as jest.Mock).mockResolvedValue(0);

    const req = new NextRequest('http://localhost:3000/api/patients/appointments');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.appointments).toHaveLength(0);
    expect(data.data.pagination.total).toBe(0);
  });

  it('should return 404 if patient not found', async () => {
    (Patient.findOne as jest.Mock).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/patients/appointments');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Patient not found');
  });

  it('should return 401 when not authenticated', async () => {
    const { getServerSession } = require('next-auth');
    getServerSession.mockResolvedValueOnce(null);

    const req = new NextRequest('http://localhost:3000/api/patients/appointments');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Unauthorized');
  });

  it('should return 403 when user is not a patient', async () => {
    const User = require('@/models/User').default;
    (User.findOne as jest.Mock).mockResolvedValue({
      _id: '1',
      email: 'doctor@test.com',
      role: 'DOCTOR',
    });

    const req = new NextRequest('http://localhost:3000/api/patients/appointments');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(403);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Access denied: Patient only');
  });

  it('should handle pagination parameters', async () => {
    mockExec.mockResolvedValue([]);
    (Appointment.countDocuments as jest.Mock).mockResolvedValue(50);

    const req = new NextRequest('http://localhost:3000/api/patients/appointments?page=2&limit=20');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.data.pagination.currentPage).toBe(2);
    expect(data.data.pagination.pageSize).toBe(20);
    expect(data.data.pagination.totalPages).toBe(3);
  });

  it('should handle database errors', async () => {
    mockExec.mockRejectedValue(new Error('Database error'));

    const req = new NextRequest('http://localhost:3000/api/patients/appointments');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Failed to fetch appointments');
  });
});