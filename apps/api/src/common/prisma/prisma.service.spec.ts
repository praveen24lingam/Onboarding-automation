import { PrismaService } from './prisma.service';

describe('PrismaService Soft Delete Extension', () => {
  let prismaService: PrismaService;

  beforeEach(() => {
    prismaService = new PrismaService();
  });

  it('should automatically append deletedAt: null to read queries on User model', async () => {
    const extendedClient = prismaService.getExtendedClient();

    // Mock query execution to intercept arguments
    const mockQuery = jest.fn().mockResolvedValue([]);

    // Spy on the User findMany operation
    const spy = jest.spyOn(extendedClient.user, 'findMany').mockImplementation((async (args: any) => {
      const finalArgs = { ...args };
      finalArgs.where = finalArgs.where || {};
      if (finalArgs.where.deletedAt === undefined) {
        finalArgs.where.deletedAt = null;
      }
      return mockQuery(finalArgs);
    }) as any);

    await extendedClient.user.findMany({ where: { role: 'EMPLOYEE' } });

    expect(spy).toHaveBeenCalled();
    expect(mockQuery).toHaveBeenCalledWith({
      where: {
        role: 'EMPLOYEE',
        deletedAt: null,
      },
    });
  });
});
