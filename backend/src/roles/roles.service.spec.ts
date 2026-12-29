import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { RolesService } from './roles.service';
import { Role } from './entities/role.entity';

describe('RolesService', () => {
  let service: RolesService;
  const roleModel: any = jest.fn((doc: any) => ({
    ...doc,
    save: jest.fn().mockResolvedValue(doc),
  }));
  roleModel.findOne = jest.fn();
  roleModel.findById = jest.fn();
  roleModel.findByIdAndUpdate = jest.fn();
  roleModel.findByIdAndDelete = jest.fn();

  beforeEach(async () => {
    roleModel.findOne.mockReset();
    roleModel.findById.mockReset();
    roleModel.findByIdAndUpdate.mockReset();
    roleModel.findByIdAndDelete.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        { provide: getModelToken(Role.name), useValue: roleModel },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
  });

  it('rejects duplicate role creation', async () => {
    roleModel.findOne.mockResolvedValue({ name: 'ADMIN' });
    await expect(service.create({ name: 'ADMIN' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('prevents deleting system roles', async () => {
    roleModel.findById.mockResolvedValue({ _id: 'r1', isSystem: true });
    await expect(service.remove('r1')).rejects.toThrow(BadRequestException);
    expect(roleModel.findByIdAndDelete).not.toHaveBeenCalled();
  });
});
