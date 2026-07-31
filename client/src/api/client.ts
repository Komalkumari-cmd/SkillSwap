const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export type User = {
  id: number;
  email: string;
  name: string;
  role: string;
  active?: boolean;
  academicBackground?: string;
  skills?: string[];
  strengths?: string[];
};

export type Doubt = {
  id: number;
  title: string;
  body: string;
  course: string;
  category?: string;
  tags?: string[];
  status: string;
  createdById: number;
  createdByName: string;
  upvotes: number;
  reportCount?: number;
  reportReason?: string;
};

export type Answer = {
  id: number;
  doubtId: number;
  authorId: number;
  authorName: string;
  body?: string;
  videoUrl?: string;
  upvotes: number;
  usefulVotes?: number;
  notUsefulVotes?: number;
  reportCount?: number;
};

export type AssistanceRequest = {
  id: number;
  doubtId: number;
  requesterId: number;
  requesterName: string;
  helperId?: number;
  helperName?: string;
  message: string;
  availability?: string;
  helperAvailability?: string;
  status: string;
};

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<T>(path: string, method: HttpMethod, body?: unknown): Promise<T> {
  const token = localStorage.getItem('skillswap_token');
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

async function uploadForm<T>(path: string, method: HttpMethod, formData: FormData): Promise<T> {
  const token = localStorage.getItem('skillswap_token');
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) => request<{ token: string; user: User; message: string }>('/api/auth/login', 'POST', { email, password }),
  signup: (payload: Record<string, unknown>) => request<{ token: string; user: User; message: string }>('/api/auth/register', 'POST', payload),

  listDoubts: (params?: { q?: string; status?: string; contributionUserId?: number }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.status) query.set('status', params.status);
    if (params?.contributionUserId) query.set('contributionUserId', String(params.contributionUserId));
    const suffix = query.toString() ? `?${query}` : '';
    return request<Doubt[]>(`/api/doubts${suffix}`, 'GET');
  },
  getDoubt: (id: string | number) => request<Doubt>(`/api/doubts/${id}`, 'GET'),
  createDoubt: (payload: Record<string, unknown>) => request<Doubt>('/api/doubts', 'POST', payload),
  upvoteDoubt: (id: number) => request<Doubt>(`/api/doubts/${id}/upvote`, 'PUT'),
  reportDoubt: (id: number, reason: string) => request<Doubt>(`/api/doubts/${id}/report?reason=${encodeURIComponent(reason)}`, 'PUT'),
  updateDoubtStatus: (id: number, status: string) => request<Doubt>(`/api/doubts/${id}/status?status=${encodeURIComponent(status)}`, 'PUT'),

  listAnswers: (doubtId: number) => request<Answer[]>(`/api/answers?doubtId=${doubtId}`, 'GET'),
  createAnswer: (payload: Record<string, unknown>, userId: number) => request<Answer>(`/api/answers?userId=${userId}`, 'POST', payload),
  uploadVideoAnswer: (doubtId: number, userId: number, body: string, file: File) => {
    const form = new FormData();
    form.append('doubtId', String(doubtId));
    form.append('userId', String(userId));
    if (body) {
      form.append('body', body);
    }
    form.append('file', file);
    return uploadForm<Answer>('/api/answers/upload', 'POST', form);
  },
  upvoteAnswer: (id: number) => request<Answer>(`/api/answers/${id}/upvote`, 'PUT'),
  usefulAnswer: (id: number) => request<Answer>(`/api/answers/${id}/useful`, 'PUT'),
  notUsefulAnswer: (id: number) => request<Answer>(`/api/answers/${id}/not-useful`, 'PUT'),
  reportAnswer: (id: number, reason: string) => request<Answer>(`/api/answers/${id}/report?reason=${encodeURIComponent(reason)}`, 'PUT'),

  getUser: (id: number) => request<User>(`/api/users/${id}`, 'GET'),
  updateUser: (id: number, payload: Record<string, unknown>) => request<User>(`/api/users/${id}`, 'PUT', payload),

  createAssistance: (payload: Record<string, unknown>) => request<AssistanceRequest>('/api/assistance', 'POST', payload),
  listAssistanceByDoubt: (doubtId: number) => request<AssistanceRequest[]>(`/api/assistance?doubtId=${doubtId}`, 'GET'),
  listAssistanceByHelper: (helperId: number) => request<AssistanceRequest[]>(`/api/assistance?helperId=${helperId}`, 'GET'),
  respondAssistance: (id: number, helperId: number, status: string, helperAvailability?: string) => {
    const query = new URLSearchParams({ helperId: String(helperId), status });
    if (helperAvailability) {
      query.set('helperAvailability', helperAvailability);
    }
    return request<AssistanceRequest>(`/api/assistance/${id}/respond?${query.toString()}`, 'PUT');
  },

  reportedDoubts: () => request<Doubt[]>('/api/admin/reports/doubts', 'GET'),
  reportedAnswers: () => request<Answer[]>('/api/admin/reports/answers', 'GET'),
  clearDoubtReport: (id: number) => request<Doubt>(`/api/admin/reports/doubts/${id}/clear`, 'PUT'),
  clearAnswerReport: (id: number) => request<Answer>(`/api/admin/reports/answers/${id}/clear`, 'PUT'),
  deleteDoubt: (id: number) => request<void>(`/api/admin/doubts/${id}`, 'DELETE'),
  deleteAnswer: (id: number) => request<void>(`/api/admin/answers/${id}`, 'DELETE'),
  listUsers: (q?: string) => request<User[]>(`/api/admin/users${q ? `?q=${encodeURIComponent(q)}` : ''}`, 'GET'),
  setUserActive: (id: number, active: boolean) => request<User>(`/api/admin/users/${id}/active?active=${active}`, 'PUT'),
  setUserRole: (id: number, role: string) => request<User>(`/api/admin/users/${id}/role?role=${encodeURIComponent(role)}`, 'PUT'),
  deleteUser: (id: number) => request<void>(`/api/admin/users/${id}`, 'DELETE'),
};
