import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: ['error', 'warn'],
    });
  }

  async onModuleInit() {
    // Connect will be handled when the Nest application starts
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // Returns a Prisma Client instance extended with automatic soft delete filters
  getExtendedClient() {
    return this.$extends({
      query: {
        $allOperations({ model, operation, args, query }) {
          // Check if the model has a deletedAt field in its schema
          // We apply the soft delete filter for read operations on models that support soft deletes
          if (
            model &&
            ['User'].includes(model) &&
            ['findMany', 'findFirst', 'findUnique', 'count'].includes(operation)
          ) {
            args.where = args.where || {};
            if (args.where.deletedAt === undefined) {
              args.where.deletedAt = null;
            }
          }
          return query(args);
        },
      },
    });
  }
}
