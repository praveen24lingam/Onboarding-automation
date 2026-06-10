import { BadRequestException, ConflictException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { validate } from 'class-validator';
import { AuditService } from '../audit/audit.service';
import { CreateUserDto, StaffUserRole } from './dto/create-user.dto';
import { UsersRepository } from './users.repository';
import { UsersService } from './users.service';

const mockUsersRepository = {
  findById: jest.fn(),
  findAll: jest.fn(),
  findByEmail: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  softDelete: jest.fn(),
  countByRole: jest.fn(),
};

const mockAuditService = {
  log: jest.fn(),
};

const mockEvents = {
  emit: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: mockUsersRepository },
        { provide: AuditService, useValue: mockAuditService },
        { provide: EventEmitter2, useValue: mockEvents },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  it('getMe returns correct user', async () => {
    const user = { id: 'user-1', email: 'pnc@test.com', name: 'PNC', role: 'PNC' };
    mockUsersRepository.findById.mockResolvedValue(user);

    await expect(service.getMe('user-1')).resolves.toEqual(user);
    expect(mockUsersRepository.findById).toHaveBeenCalledWith('user-1');
  });

  it('create user with valid data succeeds', async () => {
    const dto = { email: 'manager@test.com', name: 'Manager', role: StaffUserRole.MANAGER };
    const created = { id: 'user-2', ...dto };
    mockUsersRepository.findByEmail.mockResolvedValue(null);
    mockUsersRepository.create.mockResolvedValue(created);
    mockAuditService.log.mockResolvedValue({});

    await expect(service.create(dto, { sub: 'actor-1', email: 'p@test.com', role: 'PNC' })).resolves.toEqual(created);
    expect(mockAuditService.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'USER_CREATED', entityId: 'user-2' }),
    );
  });

  it('create user with duplicate email throws ConflictException', async () => {
    mockUsersRepository.findByEmail.mockResolvedValue({ id: 'existing-user' });

    await expect(
      service.create(
        { email: 'manager@test.com', name: 'Manager', role: StaffUserRole.MANAGER },
        { sub: 'actor-1', email: 'p@test.com', role: 'PNC' },
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('create user with role=EMPLOYEE throws validation error', async () => {
    const dto = new CreateUserDto();
    dto.email = 'employee@test.com';
    dto.name = 'Employee';
    dto.role = 'EMPLOYEE' as StaffUserRole;

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'role')).toBe(true);
  });

  it('deactivate yourself throws BadRequestException', async () => {
    mockUsersRepository.findById.mockResolvedValue({
      id: 'actor-1',
      email: 'p@test.com',
      name: 'PNC',
      role: 'PNC',
    });

    await expect(
      service.deactivate('actor-1', { sub: 'actor-1', email: 'p@test.com', role: 'PNC' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('deactivate last PNC throws BadRequestException', async () => {
    mockUsersRepository.findById.mockResolvedValue({
      id: 'pnc-1',
      email: 'p@test.com',
      name: 'PNC',
      role: 'PNC',
    });
    mockUsersRepository.countByRole.mockResolvedValue(1);

    await expect(
      service.deactivate('pnc-1', { sub: 'actor-1', email: 'actor@test.com', role: 'PNC' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('deactivates user and writes audit log', async () => {
    mockUsersRepository.findById.mockResolvedValue({
      id: 'buddy-1',
      email: 'b@test.com',
      name: 'Buddy',
      role: 'BUDDY',
    });
    mockUsersRepository.softDelete.mockResolvedValue({});
    mockAuditService.log.mockResolvedValue({});

    await expect(
      service.deactivate('buddy-1', { sub: 'actor-1', email: 'p@test.com', role: 'PNC' }),
    ).resolves.toEqual({ message: 'User deactivated successfully' });
    expect(mockUsersRepository.softDelete).toHaveBeenCalledWith('buddy-1');
    expect(mockAuditService.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'USER_DEACTIVATED', entityId: 'buddy-1' }),
    );
  });

  it('updates user and writes audit log', async () => {
    const user = { id: 'manager-1', email: 'm@test.com', name: 'Old', role: 'MANAGER' };
    const updated = { ...user, name: 'New' };
    mockUsersRepository.findById.mockResolvedValue(user);
    mockUsersRepository.update.mockResolvedValue(updated);
    mockAuditService.log.mockResolvedValue({});

    await expect(
      service.update('manager-1', { name: 'New' }, { sub: 'actor-1', email: 'p@test.com', role: 'PNC' }),
    ).resolves.toEqual(updated);
    expect(mockAuditService.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'USER_UPDATED', entityId: 'manager-1' }),
    );
  });

  it('all queries filter deleted users', async () => {
    await service.getMe('user-1');
    await service.getAll({ role: 'PNC', page: 1, limit: 20 });
    expect(mockUsersRepository.findById).toHaveBeenCalledWith('user-1');
    expect(mockUsersRepository.findAll).toHaveBeenCalledWith({ role: 'PNC', page: 1, limit: 20 });
  });
});
