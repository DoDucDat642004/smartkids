import { ConfigService } from '@nestjs/config';

export function createMockMongooseModel() {
  const exec = jest.fn().mockResolvedValue(null);
  const queryChain: Record<string, jest.Mock> = {};
  const chainMethods = [
    'find',
    'findOne',
    'findById',
    'findByIdAndUpdate',
    'findByIdAndDelete',
    'sort',
    'skip',
    'limit',
    'populate',
    'select',
    'lean',
  ];
  for (const method of chainMethods) {
    queryChain[method] = jest.fn(() => queryChain);
  }
  queryChain.exec = exec;

  const modelFn: any = jest.fn((doc: any) => ({
    ...doc,
    save: jest.fn().mockResolvedValue(doc),
  }));
  Object.assign(modelFn, queryChain, {
    create: jest.fn().mockResolvedValue({}),
    insertMany: jest.fn().mockResolvedValue([]),
    countDocuments: jest.fn().mockResolvedValue(0),
    aggregate: jest.fn().mockResolvedValue([]),
    updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
    updateMany: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
    deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 }),
    deleteMany: jest.fn().mockResolvedValue({ deletedCount: 1 }),
  });
  return modelFn;
}

export function createSmartKidsMocker() {
  return (token: unknown) => {
    if (token === ConfigService) {
      return { get: jest.fn().mockReturnValue(undefined) };
    }
    if (typeof token === 'string' && token.endsWith('Model')) {
      return createMockMongooseModel();
    }
    return new Proxy(
      {},
      {
        get: (target: Record<string | symbol, unknown>, prop) => {
          if (prop === 'then') return undefined;
          if (!(prop in target)) {
            target[prop] = jest.fn();
          }
          return target[prop];
        },
      },
    );
  };
}
