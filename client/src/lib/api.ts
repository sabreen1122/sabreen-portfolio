import type { ContactPayload, FieldErrors, Project } from '../types';

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;

  constructor(message: string, status: number, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface ErrorBody {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0);
  }

  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const err: ErrorBody = isRecord(body) ? (body as ErrorBody) : {};
    const fieldErrors: FieldErrors = {};
    for (const key of ['name', 'email', 'message'] as const) {
      const first = err.fieldErrors?.[key]?.[0];
      if (first) fieldErrors[key] = first;
    }
    throw new ApiError(err.error ?? `Request failed (${res.status}).`, res.status, fieldErrors);
  }
  return body as T;
}

/** Turns a server-relative path (like a project's case-study link) into a full URL. */
export function serverUrl(path: string): string {
  return /^https?:\/\//.test(path) ? path : `${BASE}${path}`;
}

export function fetchProjects(signal?: AbortSignal): Promise<Project[]> {
  return request<{ projects: Project[] }>('/api/projects', { signal }).then((d) => d.projects);
}

export function sendContact(payload: ContactPayload): Promise<{ ok: true }> {
  return request<{ ok: true }>('/api/contact', { method: 'POST', body: JSON.stringify(payload) });
}
