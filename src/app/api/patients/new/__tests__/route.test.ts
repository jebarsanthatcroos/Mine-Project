/* eslint-disable @typescript-eslint/no-require-imports */
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/patients/new/route';
import Patient from '@/models/Patient';

const mockExec = jest.fn();

jest.mock('next/server', () => {
  return {
    NextRequest: class {
      url: string;
      method: string;
      body: any;
      constructor(url: string, init?: any) {
        this.url = url;
        this.method = init?.method || 'GET';
        this.body = init?.body;
      }
      async json() {
        return this.body ? JSON.parse(this.body) : {};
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

jest.mock('@/models/Patient', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
    create: jest.fn(),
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

  const User = require('@/models/User').default;
  (User.findOne as jest.Mock).mockResolvedValue({
    _id: '1',
    email: 'admin@test.com',
    role: 'ADMIN',
  });
});

describe('POST /api/patients/new', () => {
  it('should create a new patient successfully', async () => {
    const newPatientData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '0712345678',
      nic: '200121901656',
      dateOfBirth: '2001-01-01',
      gender: 'MALE',
      address: '123 Main St',
    };

    // Mock no existing patient
    (Patient.findOne as jest.Mock).mockResolvedValue(null);

    // Mock successful creation
    (Patient.create as jest.Mock).mockResolvedValue({
      _id: 'generated_id_123',
      ...newPatientData,
      isActive: true,
      toObject: () => ({
        _id: 'generated_id_123',
        ...newPatientData,
        isActive: true,
      }),
    });

    const req = new NextRequest('http://localhost:3000/api/patients/new', {
      method: 'POST',
      body: JSON.stringify(newPatientData),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.patient.firstName).toBe('John');
    expect(data.patient.lastName).toBe('Doe');
    expect(data.patient.email).toBe('john.doe@example.com');
    expect(data.message).toBe('Patient created successfully');
  });

  it('should return 409 for duplicate email', async () => {
    const newPatientData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'existing@example.com',
      phone: '0712345678',
      nic: '200121901656',
      dateOfBirth: '2001-01-01',
      gender: 'MALE',
    };

    // Mock existing patient with same email
    (Patient.findOne as jest.Mock).mockResolvedValue({
      _id: 'existing_id',
      email: 'existing@example.com',
    });

    const req = new NextRequest('http://localhost:3000/api/patients/new', {
      method: 'POST',
      body: JSON.stringify(newPatientData),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(409);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Email already exists');
  });

  it('should return 409 for duplicate NIC', async () => {
    const newPatientData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'new@example.com',
      phone: '0712345678',
      nic: '200121901656', // Duplicate NIC
      dateOfBirth: '2001-01-01',
      gender: 'MALE',
    };

    // Mock existing patient with same NIC
    (Patient.findOne as jest.Mock)
      .mockResolvedValueOnce(null) // First call for email check
      .mockResolvedValueOnce({
        // Second call for NIC check
        _id: 'existing_id',
        nic: '200121901656',
      });

    const req = new NextRequest('http://localhost:3000/api/patients/new', {
      method: 'POST',
      body: JSON.stringify(newPatientData),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(409);
    expect(data.success).toBe(false);
    expect(data.message).toBe('NIC already exists');
  });

  it('should return 400 for invalid data', async () => {
    const invalidPatientData = {
      firstName: 'J', // Too short
      lastName: 'D',
      email: 'invalid-email',
      phone: '123', // Invalid phone
      nic: 'invalid',
      dateOfBirth: 'invalid-date',
      gender: 'INVALID',
    };

    const req = new NextRequest('http://localhost:3000/api/patients/new', {
      method: 'POST',
      body: JSON.stringify(invalidPatientData),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.errors).toBeDefined();
  });

  it('should handle database errors', async () => {
    const newPatientData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '0712345678',
      nic: '200121901656',
      dateOfBirth: '2001-01-01',
      gender: 'MALE',
    };

    (Patient.findOne as jest.Mock).mockResolvedValue(null);
    (Patient.create as jest.Mock).mockRejectedValue(
      new Error('Database error')
    );

    const req = new NextRequest('http://localhost:3000/api/patients/new', {
      method: 'POST',
      body: JSON.stringify(newPatientData),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Failed to create patient');
  });
});
