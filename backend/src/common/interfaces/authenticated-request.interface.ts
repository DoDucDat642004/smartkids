export interface JwtUserPayload {
  _id?: string;
  userId?: string;
  sub?: string;
  email?: string;
  role?: string;
  fullName?: string;
  [key: string]: unknown;
}

export interface AuthenticatedRequest {
  user?: JwtUserPayload;
  protocol?: string;
  ip?: string;
  headers?: Record<string, string | string[] | undefined>;
  get?: (name: string) => string | string[] | undefined;
  cookies?: Record<string, string | undefined>;
  params?: Record<string, string | undefined>;
  body?: unknown;
}

export type QueryParams = Record<string, string | number | boolean | undefined>;
export type PayloadRecord = Record<string, unknown>;

export function getActorId(req?: AuthenticatedRequest): string {
  return req?.user?._id ?? req?.user?.userId ?? req?.user?.sub ?? '';
}
