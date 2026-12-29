import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { LiveService } from './live.service';

describe('LiveService', () => {
  let service: LiveService;
  const configGet = jest.fn();

  beforeEach(async () => {
    configGet.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LiveService,
        { provide: ConfigService, useValue: { get: configGet } },
      ],
    }).compile();

    service = module.get<LiveService>(LiveService);
  });

  it('throws when LiveKit credentials are missing', async () => {
    configGet.mockReturnValue(undefined);
    await expect(
      service.createRoomToken({ _id: 'u1', name: 'An' }, 'room-1'),
    ).rejects.toThrow('Missing LiveKit Keys');
  });

  it('generates a signed JWT room token when credentials are configured', async () => {
    configGet.mockImplementation((key: string) =>
      key === 'LIVEKIT_API_KEY'
        ? 'devkey'
        : key === 'LIVEKIT_API_SECRET'
          ? 'devsecret-with-sufficient-length-123456'
          : undefined,
    );
    const result = await service.createRoomToken(
      { _id: 'u1', name: 'An' },
      'room-1',
    );
    expect(result.roomId).toBe('room-1');
    expect(typeof result.token).toBe('string');
    expect(result.token.split('.')).toHaveLength(3);
  });
});
