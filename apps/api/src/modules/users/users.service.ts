import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditService } from '../audit/audit.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './users.repository';

export type JwtUser = {
  id?: string;
  sub?: string;
  email: string;
  role: string;
};

@Injectable()
export class UsersService {
  constructor(
    private usersRepository: UsersRepository,
    private events: EventEmitter2,
    private auditService: AuditService,
  ) {}

  getMe(userId: string) {
    return this.usersRepository.findById(userId);
  }

  getAll(query: { role?: string; page?: number; limit?: number }) {
    return this.usersRepository.findAll({
      role: query.role,
      page: query.page ?? 1,
      limit: query.limit ?? 20,
    });
  }

  async create(data: CreateUserDto, actor: JwtUser) {
    const existingUser = await this.usersRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const user = await this.usersRepository.create(data);
    await this.auditService.log({
      actorId: this.actorId(actor),
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: user.id,
      newValues: this.auditUser(user),
    });

    return user;
  }

  async update(id: string, data: UpdateUserDto, actor: JwtUser) {
    const user = await this.usersRepository.findById(id);
    const oldValues = this.auditUser(user);
    const updatedUser = await this.usersRepository.update(id, data);

    await this.auditService.log({
      actorId: this.actorId(actor),
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: id,
      oldValues,
      newValues: this.auditUser(updatedUser),
    });

    return updatedUser;
  }

  async deactivate(id: string, actor: JwtUser) {
    const user = await this.usersRepository.findById(id);
    if (id === this.actorId(actor)) {
      throw new BadRequestException('You cannot deactivate your own account');
    }

    if (user.role === 'PNC') {
      const pncCount = await this.usersRepository.countByRole('PNC');
      if (pncCount === 1) {
        throw new BadRequestException('Cannot deactivate the last PNC account');
      }
    }

    await this.usersRepository.softDelete(id);
    this.events.emit('user.deactivated', { userId: id, actorId: this.actorId(actor) });
    await this.auditService.log({
      actorId: this.actorId(actor),
      action: 'USER_DEACTIVATED',
      entityType: 'User',
      entityId: id,
      oldValues: this.auditUser(user),
    });

    return { message: 'User deactivated successfully' };
  }

  private actorId(actor: JwtUser) {
    return actor.sub ?? actor.id;
  }

  private auditUser(user: { email: string; name: string; role: string }): Prisma.InputJsonObject {
    return {
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }
}
