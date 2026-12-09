/**
 * Centralized API Client for Storefront
 * Automatically attaches Authorization headers and credentials
 */

export class ApiClient {
  private static getHeaders(customHeaders: Record<string, string> = {}): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders,
    };

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      let sessionId = localStorage.getItem('nexus_session_id');
      if (!sessionId) {
        sessionId = 'session_' + Math.random().toString(36).substring(2, 12);
        localStorage.setItem('nexus_session_id', sessionId);
      }
      headers['x-session-id'] = sessionId;
    }

    return headers;
  }

  static async get<T = any>(url: string): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(),
        credentials: 'include',
      });
      return await res.json();
    } catch (error: any) {
      return { success: false, error: { message: error.message || 'Network request failed' } };
    }
  }

  static async post<T = any>(url: string, body?: any): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: this.getHeaders(),
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return await res.json();
    } catch (error: any) {
      return { success: false, error: { message: error.message || 'Network request failed' } };
    }
  }

  static async put<T = any>(url: string, body?: any): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers: this.getHeaders(),
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return await res.json();
    } catch (error: any) {
      return { success: false, error: { message: error.message || 'Network request failed' } };
    }
  }

  static async patch<T = any>(url: string, body?: any): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const res = await fetch(url, {
        method: 'PATCH',
        headers: this.getHeaders(),
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return await res.json();
    } catch (error: any) {
      return { success: false, error: { message: error.message || 'Network request failed' } };
    }
  }

  static async delete<T = any>(url: string, body?: any): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const res = await fetch(url, {
        method: 'DELETE',
        headers: this.getHeaders(),
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return await res.json();
    } catch (error: any) {
      return { success: false, error: { message: error.message || 'Network request failed' } };
    }
  }
}
