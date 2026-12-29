import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { AuditService } from './audit.service';
import { AuditLog } from './entities/audit.entity';

describe('AuditService', () => {
  let service: AuditService;
  const exec = jest.fn();
  const limit = jest.fn(() => ({ exec }));
  const skip = jest.fn(() => ({ limit }));
  const sort = jest.fn(() => ({ skip }));
  const auditModel: any = jest.fn((doc: any) => ({
    ...doc,
    save: jest.fn().mockResolvedValue(doc),
  }));
  auditModel.find = jest.fn(() => ({ sort }));
  auditModel.countDocuments = jest.fn();

  beforeEach(async () => {
    exec.mockReset();
    auditModel.find.mockClear();
    auditModel.countDocuments.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        { provide: getModelToken(AuditLog.name), useValue: auditModel },
      ],
    }).compile();

    service = module.get<AuditService>(AuditService);
  });

  it('filters by module and search query with pagination', async () => {
    exec.mockResolvedValue([{ action: 'CREATE' }]);
    auditModel.countDocuments.mockResolvedValue(1);

    const res = await service.findAll({
      page: 2,
      limit: 10,
      module: 'USERS',
      search: 'admin',
    });

    expect(auditModel.find).toHaveBeenCalledWith({
      module: 'USERS',
      $or: [
        { actorName: { $regex: 'admin', $options: 'i' } },
        { target: { $regex: 'admin', $options: 'i' } },
      ],
    });
    expect(skip).toHaveBeenCalledWith(10);
    expect(limit).toHaveBeenCalledWith(10);
    expect(res).toEqual({ data: [{ action: 'CREATE' }], total: 1, page: 2, limit: 10 });
  });
});
