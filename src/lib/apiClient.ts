export class Api {
  static handleAuthError(response: Response) {
    if (response.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
    }
    return response;
  }

  static async get<T = unknown>(endpoint: string, requireAuth = false): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (requireAuth && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const response = await fetch(`/api${endpoint}`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });
    Api.handleAuthError(response);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    return (await response.json()) as T;
  }

  static async post(endpoint: string, data: unknown, requireAuth = false): Promise<Response> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (requireAuth && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    const response = await fetch(`/api${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    return Api.handleAuthError(response);
  }

  static async put(endpoint: string, data: unknown, requireAuth = false): Promise<Response> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (requireAuth && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    const response = await fetch(`/api${endpoint}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });
    return Api.handleAuthError(response);
  }

  static async patch(endpoint: string, data: unknown = null, requireAuth = false): Promise<Response> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (requireAuth && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    const response = await fetch(`/api${endpoint}`, {
      method: 'PATCH',
      headers,
      body: data ? JSON.stringify(data) : null,
    });
    return Api.handleAuthError(response);
  }

  static async delete(endpoint: string, requireAuth = false): Promise<Response> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (requireAuth && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    const response = await fetch(`/api${endpoint}`, {
      method: 'DELETE',
      headers,
    });
    return Api.handleAuthError(response);
  }
}
