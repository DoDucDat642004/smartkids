import { Test, TestingModule } from '@nestjs/testing';
import { AuditController } from './audit.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('AuditController', () => {
  let controller: AuditController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuditController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<AuditController>(AuditController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
