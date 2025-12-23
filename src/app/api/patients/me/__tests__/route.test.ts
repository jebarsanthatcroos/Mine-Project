/* eslint-disable @typescript-eslint/no-require-imports */
import { GET } from '@/app/api/patients/me/route';
import Patient from '@/models/Patient';


const mockExec = jest.fn();
const mockChain: any = {
  select: jest.fn().mockReturnThis(),
  populate: jest.fn().mockReturnThis(),
  exec: mockExec,
};

jest.mock('next/server', () => {
  return {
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
  mockExec.mockResolvedValue(null);
  (Patient.findOne as jest.Mock).mockReturnValue(mockChain);
  
  const User = require('@/models/User').default;
  (User.findOne as jest.Mock).mockResolvedValue({
    _id: '1',
    email: 'jebarsanthatcroos@gmail.com',
    role: 'PATIENT',
  });
});

describe('GET /api/patients/me', () => {
  it('should return current patient profile', async () => {
    const mockPatient = {
      _id: 'patient123',
      firstName: 'Jebarsan',
      lastName: 'Thatcroos',
      email: 'jebarsanthatcroos@gmail.com',
      phone: '0712345678',
      nic: '200121901656',
      dateOfBirth: '2001-01-01',
      gender: 'MALE',
      address: '123 Main St',
      isActive: true,
      user: {
        _id: 'user123',
        name: 'Jebarsan Thatcroos',
        email: 'jebarsanthatcroos@gmail.com',
        role: 'PATIENT',
      },
      toObject: () => ({
        _id: 'patient123',
        firstName: 'Jebarsan',
        lastName: 'Thatcroos',
        email: 'jebarsanthatcroos@gmail.com',
        phone: '0712345678',
        nic: '200121901656',
        dateOfBirth: '2001-01-01',
        gender: 'MALE',
        address: '123 Main St',
        isActive: true,
        user: {
          _id: 'user123',
          name: 'Jebarsan Thatcroos',
          email: 'jebarsanthatcroos@gmail.com',
          role: 'PATIENT',
        },
      }),
    };
    
    mockExec.mockResolvedValue(mockPatient);

    // Call GET without any parameters
    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.firstName).toBe('Jebarsan');
    expect(data.data.lastName).toBe('Thatcroos');
    expect(data.data.email).toBe('jebarsanthatcroos@gmail.com');
    expect(data.data.nic).toBe('200121901656');
    expect(data.data.user.role).toBe('PATIENT');
  });

  it('should return 404 if patient profile not found', async () => {
    mockExec.mockResolvedValue(null);

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Patient profile not found');
  });

  it('should return 401 when not authenticated', async () => {
    const { getServerSession } = require('next-auth');
    getServerSession.mockResolvedValueOnce(null);

    const res = await GET();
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

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(403);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Access denied: Patient only');
  });

  it('should exclude sensitive fields', async () => {
    const mockPatient = {
      _id: 'patient123',
      firstName: 'Jebarsan',
      email: 'jebarsanthatcroos@gmail.com',
      medicalHistory: 'Sensitive data',
      insuranceInfo: 'Confidential',
      toObject: () => ({
        _id: 'patient123',
        firstName: 'Jebarsan',
        email: 'jebarsanthatcroos@gmail.com',
        medicalHistory: 'Sensitive data',
        insuranceInfo: 'Confidential',
      }),
    };
    
    mockExec.mockResolvedValue(mockPatient);

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.data.medicalHistory).toBeUndefined();
    expect(data.data.insuranceInfo).toBeUndefined();
  });

  it('should handle database errors', async () => {
    mockExec.mockRejectedValue(new Error('Database error'));

    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Failed to fetch patient profile');
  });
});