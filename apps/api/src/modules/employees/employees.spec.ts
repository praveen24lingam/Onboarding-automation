import { ConflictException, ForbiddenException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from '../audit/audit.service';
import { EmployeesRepository } from './employees.repository';
import { EmployeesService } from './employees.service';

const mockEmployeesRepository = {
  findAll: jest.fn(),
  findById: jest.fn(),
  findByWorkEmail: jest.fn(),
  findByPersonalEmail: jest.fn(),
  create: jest.fn(),
  updateProfile: jest.fn(),
  updatePersonalDetails: jest.fn(),
  softDeleteEmployee: jest.fn(),
  assignTasks: jest.fn(),
};

const mockAuditService = {
  log: jest.fn(),
};

const mockEvents = {
  emit: jest.fn(),
};

describe('EmployeesService', () => {
  let service: EmployeesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmployeesService,
        { provide: EmployeesRepository, useValue: mockEmployeesRepository },
        { provide: AuditService, useValue: mockAuditService },
        { provide: EventEmitter2, useValue: mockEvents },
      ],
    }).compile();

    service = module.get(EmployeesService);
    jest.clearAllMocks();
  });

  it('create employee checks duplicate work email', async () => {
    mockEmployeesRepository.findByWorkEmail.mockResolvedValue({ id: 'u1' });
    await expect(service.create({
      name: 'Test',
      workEmail: 'test@test.com',
      personalEmail: 'personal@test.com',
      dateOfJoining: '2026-06-10',
    } as any, { sub: 'pnc-1', email: 'p@test.com', role: 'PNC' })).rejects.toThrow(ConflictException);
  });

  it('assignScope blocks wrong manager', () => {
    expect(() => service.assertScope({ managerId: 'mgr-2', userId: 'u1' }, { sub: 'mgr-1', email: 'm@test.com', role: 'MANAGER' }))
      .toThrow(ForbiddenException);
  });

  it('PNC passes assertScope', () => {
    expect(() => service.assertScope({ managerId: 'mgr-2', userId: 'u1' }, { sub: 'pnc-1', email: 'p@test.com', role: 'PNC' }))
      .not.toThrow();
  });
});
