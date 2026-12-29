import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from 'src/users/users.service';
import { GamificationService } from 'src/gamification/gamification.service';

describe('AuthService', () => {
  let service: AuthService;
  const usersService = { findByEmail: jest.fn() };
  const jwtService = { signAsync: jest.fn() };
  const gamificationService = { trackProgress: jest.fn() };

  beforeEach(async () => {
    usersService.findByEmail.mockReset();
    jwtService.signAsync.mockReset();
    gamificationService.trackProgress.mockReset().mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: GamificationService, useValue: gamificationService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('throws UnauthorizedException when email does not exist', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    await expect(
      service.login({ email: 'missing@example.com', password: 'secret' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('returns accessToken and strips password on valid login', async () => {
    const hashed = await bcrypt.hash('correct-pass', 4);
    const userDoc = {
      _id: 'u-123',
      email: 'kid@example.com',
      role: 'STUDENT',
      password: hashed,
      toObject: () => ({
        _id: 'u-123',
        email: 'kid@example.com',
        role: 'STUDENT',
        password: hashed,
      }),
    };
    usersService.findByEmail.mockResolvedValue(userDoc);
    jwtService.signAsync.mockResolvedValue('jwt-token-123');

    const result = await service.login({
      email: 'kid@example.com',
      password: 'correct-pass',
    });

    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 'u-123',
      email: 'kid@example.com',
      role: 'STUDENT',
    });
    expect(result.accessToken).toBe('jwt-token-123');
    expect((result.user as any).password).toBeUndefined();
    expect(gamificationService.trackProgress).toHaveBeenCalledWith(
      'u-123',
      'LOGIN',
      1,
    );
  });
});
