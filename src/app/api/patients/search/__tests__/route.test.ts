/* eslint-disable @typescript-eslint/no-require-imports */
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/patients/search/route';
import Patient from '@/models/Patient';

// Mock setup
const mockExec = jest.fn();
const mockChain: any = {
  select: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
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
    email: 'admin@test.com',
    role: 'ADMIN',
  });
});

describe('GET /api/patients/search', () => {
  it('should search patient by NIC and return result', async () => {
    const mockPatient = {
      _id: 'patient123',
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@test.com',
      nic: '200121901656',
      isActive: true,
      toObject: () => ({
        _id: 'patient123',
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice@test.com',
        nic: '200121901656',
        isActive: true,
      }),
    };
    
    mockExec.mockResolvedValue(mockPatient);

    const req = new NextRequest('http://localhost:3000/api/patients/search?q=200121901656');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data._id).toBe('patient123');
    expect(data.data.nic).toBe('200121901656');
    expect(data.data.firstName).toBe('Alice');
  });

  it('should search patient by email and return result', async () => {
    const mockPatient = {
      _id: 'patient123',
      firstName: 'Bob',
      lastName: 'Johnson',
      email: 'bob@test.com',
      nic: '200121901657',
      isActive: true,
      toObject: () => ({
        _id: 'patient123',
        firstName: 'Bob',
        lastName: 'Johnson',
        email: 'bob@test.com',
        nic: '200121901657',
        isActive: true,
      }),
    };
    
    mockExec.mockResolvedValue(mockPatient);

    const req = new NextRequest('http://localhost:3000/api/patients/search?q=bob@test.com');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.email).toBe('bob@test.com');
    expect(data.data.firstName).toBe('Bob');
  });

  it('should search patient by phone and return result', async () => {
    const mockPatient = {
      _id: 'patient123',
      firstName: 'Charlie',
      lastName: 'Brown',
      email: 'charlie@test.com',
      phone: '0712345678',
      nic: '200121901658',
      isActive: true,
      toObject: () => ({
        _id: 'patient123',
        firstName: 'Charlie',
        lastName: 'Brown',
        email: 'charlie@test.com',
        phone: '0712345678',
        nic: '200121901658',
        isActive: true,
      }),
    };
    
    mockExec.mockResolvedValue(mockPatient);

    const req = new NextRequest('http://localhost:3000/api/patients/search?q=0712345678');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.phone).toBe('0712345678');
    expect(data.data.firstName).toBe('Charlie');
  });

  it('should return null if patient not found', async () => {
    mockExec.mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/patients/search?q=nonexistent');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toBeNull();
  });

  it('should return 400 if no search query provided', async () => {
    const req = new NextRequest('http://localhost:3000/api/patients/search');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Search query is required');
  });

  it('should return 401 when not authenticated', async () => {
    const { getServerSession } = require('next-auth');
    getServerSession.mockResolvedValueOnce(null);

    const req = new NextRequest('http://localhost:3000/api/patients/search?q=test');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Unauthorized');
  });

  it('should limit results to 5 by default', async () => {
    const mockPatient = {
      _id: 'patient123',
      firstName: 'Test',
      toObject: () => ({ _id: 'patient123', firstName: 'Test' }),
    };
    
    mockExec.mockResolvedValue(mockPatient);

    const req = new NextRequest('http://localhost:3000/api/patients/search?q=test');
    await GET(req);

    expect(mockChain.limit).toHaveBeenCalledWith(5);
  });

  it('should respect custom limit parameter', async () => {
    const mockPatient = {
      _id: 'patient123',
      firstName: 'Test',
      toObject: () => ({ _id: 'patient123', firstName: 'Test' }),
    };
    
    mockExec.mockResolvedValue(mockPatient);

    const req = new NextRequest('http://localhost:3000/api/patients/search?q=test&limit=10');
    await GET(req);

    expect(mockChain.limit).toHaveBeenCalledWith(10);
  });
});