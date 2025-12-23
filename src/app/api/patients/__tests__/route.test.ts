/* eslint-disable @typescript-eslint/no-require-imports */
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/patients/route';
import Patient from '@/models/Patient';


const mockExec = jest.fn();
const mockChain: any = {
  populate: jest.fn().mockReturnThis(),
  sort: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  lean: jest.fn().mockReturnThis(),
  exec: mockExec,
};
mockChain.then = (resolve: any, reject: any) =>
  mockExec().then(resolve, reject);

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
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    countDocuments: jest.fn(),
    aggregate: jest.fn(),
    getPatientStats: jest.fn(),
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
  
  (Patient.find as jest.Mock).mockReturnValue(mockChain);
  (Patient.countDocuments as jest.Mock).mockResolvedValue(0);
  (Patient.aggregate as jest.Mock).mockResolvedValue([]);
  
  const User = require('@/models/User').default;
  (User.findOne as jest.Mock).mockResolvedValue({
    _id: '1',
    email: 'admin@test.com',
    role: 'ADMIN',
  });
});

describe('GET /api/patients', () => {
  it('should return patients with pagination', async () => {
    // Mock data
    const mockPatients = [
      { _id: '1', firstName: 'Alice', lastName: 'Smith', email: 'alice@test.com', isActive: true },
      { _id: '2', firstName: 'Bob', lastName: 'Johnson', email: 'bob@test.com', isActive: true },
    ];
    
    mockExec.mockResolvedValue(mockPatients);
    (Patient.countDocuments as jest.Mock).mockResolvedValue(2);
    (Patient.aggregate as jest.Mock).mockResolvedValue([
      {
        totalCount: 2,
        activeCount: 2,
        maleCount: 1,
        femaleCount: 1,
        otherGenderCount: 0,
      },
    ]);

    // Create request
    const req = new NextRequest('http://localhost:3000/api/patients');
    
    // Call endpoint
    const res = await GET(req);
    const data = await res.json();

    // Assertions
    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toHaveLength(2);
    expect(data.data[0].firstName).toBe('Alice');
    expect(data.pagination.total).toBe(2);
    expect(data.pagination.currentPage).toBe(1);
    expect(data.pagination.pageSize).toBe(10);
    expect(data.pagination.totalPages).toBe(1);
  });

  it('should handle search query', async () => {
    const mockPatients = [{ _id: '1', firstName: 'Alice', email: 'alice@test.com' }];
    mockExec.mockResolvedValue(mockPatients);
    (Patient.countDocuments as jest.Mock).mockResolvedValue(1);

    const req = new NextRequest('http://localhost:3000/api/patients?search=Alice');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data[0].firstName).toBe('Alice');
  });

  it('should handle page and limit parameters', async () => {
    mockExec.mockResolvedValue([]);
    (Patient.countDocuments as jest.Mock).mockResolvedValue(50);

    const req = new NextRequest('http://localhost:3000/api/patients?page=2&limit=20');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.pagination.currentPage).toBe(2);
    expect(data.pagination.pageSize).toBe(20);
    expect(data.pagination.totalPages).toBe(3);
  });

  it('should return 401 when not authenticated', async () => {
    const { getServerSession } = require('next-auth');
    getServerSession.mockResolvedValueOnce(null);

    const req = new NextRequest('http://localhost:3000/api/patients');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Unauthorized');
  });

  it('should return 403 when not admin', async () => {
    const User = require('@/models/User').default;
    (User.findOne as jest.Mock).mockResolvedValue({
      _id: '1',
      email: 'user@test.com',
      role: 'USER',
    });

    const req = new NextRequest('http://localhost:3000/api/patients');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(403);
    expect(data.success).toBe(false);
    expect(data.message).toBe('Forbidden: Admin access required');
  });
});