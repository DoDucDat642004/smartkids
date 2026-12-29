import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';

const EPHEMERAL_TEST_SECRET = randomBytes(32).toString('hex');

export function resolveJwtSecret(configService?: ConfigService): string {
  const configured = (
    configService?.get<string>('JWT_SECRET') ||
    process.env.JWT_SECRET ||
    ''
  ).trim();

  if (configured) {
    return configured;
  }

  if (process.env.NODE_ENV === 'test') {
    return EPHEMERAL_TEST_SECRET;
  }

  throw new Error(
    'JWT_SECRET environment variable must be configured before starting SmartKids backend.',
  );
}
