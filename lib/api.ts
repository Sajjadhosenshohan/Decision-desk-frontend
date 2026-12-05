import type { Meta } from "./types";

const BASE = "/api/v1";

export class ApiClientError extends Error {
  status: number;
  code?: string;
  fieldErrors: { path: string | number; message: string }[];

  constructor(status: number, message: string, code?: string, fieldErrors: ApiClientError["fieldErrors"] = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

// Session values live here so every request can read them without prop drilling.
// The AuthProvider is the only writer.
const session: {
  token: string | null;
  tenantId: string | null;
  onUnauthorized: (() => void) | null;
  onFeatureDenied: (() => void) | null;
} = { token: null, tenantId: null, onUnauthorized: null, onFeatureDenied: null };

export const apiSession = session;

type Query = Record<string, string | number | undefined | null>;
type Options = { method?: string; body?: unknown; query?: Query };

const buildUrl = (path: string, query?: Query) => {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  });
  const qs = params.toString();
  return `${BASE}${path}${qs ? `?${qs}` : ""}`;
};

const buildHeaders = (hasBody: boolean) => {
  const headers: Record<string, string> = {};
  if (hasBody) headers["Content-Type"] = "application/json";
  if (session.token) headers.Authorization = `Bearer ${session.token}`;
  // A Super Admin looking into one workspace. The server accepts it for reads only.
  if (session.tenantId) headers["X-Tenant-Id"] = session.tenantId;
  return headers;
};

async function send(path: string, options: Options): Promise<Response> {
  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      headers: buildHeaders(options.body !== undefined),
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiClientError(0, "Cannot reach the server. Check your connection and try again.");
  }
}

async function toError(res: Response): Promise<ApiClientError> {
  const body = await res.json().catch(() => null);
  const error = new ApiClientError(res.status, body?.message ?? "Something went wrong", body?.code, body?.errorMessages ?? []);
  if (res.status === 401) session.onUnauthorized?.();
  if (error.code === "FEATURE_NOT_IN_PLAN") session.onFeatureDenied?.();
  return error;
}

export async function api<T>(path: string, options: Options = {}): Promise<{ result: T; meta: Meta | null }> {
  const res = await send(path, options);
  if (!res.ok) throw await toError(res);
  const body = await res.json();
  return { result: body.result as T, meta: body.meta ?? null };
}

export async function apiData<T>(path: string, options: Options = {}): Promise<T> {
  return (await api<T>(path, options)).result;
}

export async function apiList<T>(path: string, query?: Query): Promise<{ items: T[]; meta: Meta }> {
  const { result, meta } = await api<T[]>(path, { query });
  return { items: result, meta: meta ?? { page: 1, limit: result.length, total: result.length } };
}

export async function apiDownload(path: string, query?: Query): Promise<Blob> {
  const res = await send(path, { query });
  if (!res.ok) throw await toError(res);
  return res.blob();
}
