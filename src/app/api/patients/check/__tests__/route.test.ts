import { NextRequest } from 'next/server';
import { GET } from '@/app/api/patients/check/route';
import Patient from '@/models/Patient';

// Mock setup
const mockExec = jest.fn();
const mockChain: any = {
  select: jest.fn().mockReturnThis(),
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

jest.mock('@/models/Patient', () => ({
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
});

describe('GET /api/patients/check', () => {
  it('should check email and return exists: true', async () => {
    const mockPatient = {
      _id: 'patient123',
      email: 'test@example.com',
    };
    
    mockExec.mockResolvedValue(mockPatient);

    const req = new NextRequest('http://localhost:3000/api/patients/check?email=test@example.com');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.exists).toBe(true);
    expect(data.patient.email).toBe('test@example.com');
  });

  it('should check email and return exists: false', async () => {
    mockExec.mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/patients/check?email=nonexistent@example.com');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.exists).toBe(false);
  });

  it('should check NIC and return exists: true', async () => {
    const mockPatient = {
      _id: 'patient123',
      nic: '200121901656',
    };
    
    mockExec.mockResolvedValue(mockPatient);

    const req = new NextRequest('http://localhost:3000/api/patients/check?nic=200121901656');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.exists).toBe(true);
    expect(data.patient.nic).toBe('200121901656');
  });

  it('should return 400 if no query parameters provided', async () => {
    const req = new NextRequest('http://localhost:3000/api/patients/check');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Email or NIC parameter is required');
  });

  it('should return 400 if invalid query parameter', async () => {
    const req = new NextRequest('http://localhost:3000/api/patients/check?invalid=param');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Email or NIC parameter is required');
  });

  it('should handle database errors', async () => {
    mockExec.mockRejectedValue(new Error('Database error'));

    const req = new NextRequest('http://localhost:3000/api/patients/check?email=test@example.com');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Failed to check patient');
  });
});