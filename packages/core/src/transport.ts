import type { PulseEvent, TransportAdapter } from './types';

export class HttpTransport implements TransportAdapter {
  private endpoint: string;
  private apiKey?: string;

  constructor(endpoint: string, apiKey?: string) {
    this.endpoint = endpoint;
    this.apiKey = apiKey;
  }

  async send(events: PulseEvent[]): Promise<boolean> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.apiKey) {
      headers['x-api-key'] = this.apiKey;
    }

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ events }),
      keepalive: true,
    });

    return response.ok;
  }
}
