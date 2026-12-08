// 统一请求封装：自动携带 JWT，按后端统一响应体 { code, message, data } 解析
import { getToken, clearAuth } from './auth';

export async function request<T = unknown>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetch(url, { ...options, headers });
  const body = (await response.json().catch(() => null)) as {
    code: number;
    message: string;
    data: T;
  } | null;
  if (response.status === 401) {
    clearAuth();
    if (!location.pathname.startsWith('/login')) {
      location.href = '/login';
    }
    throw new Error(body?.message || '登录已过期，请重新登录');
  }
  if (!body || body.code !== 0) {
    throw new Error(body?.message || '请求失败');
  }
  return body.data;
}
