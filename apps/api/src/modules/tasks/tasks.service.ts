import { Injectable } from '@nestjs/common';
import { TasksRepository } from './tasks.repository';

@Injectable()
export class TasksService {
  constructor(private tasksRepository: TasksRepository) {}

  getAll(query: any) {
    return this.tasksRepository.findAll({ ...query, page: Number(query.page ?? 1), limit: Number(query.limit ?? 20) });
  }

  create(dto: any) {
    return this.tasksRepository.create(dto);
  }

  update(id: string, dto: any) {
    return this.tasksRepository.update(id, dto);
  }

  async toggle(id: string) {
    const task = await this.tasksRepository.findById(id);
    return this.tasksRepository.update(id, { isActive: !task.isActive });
  }
}
