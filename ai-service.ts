/**
 * Shared Context - Carries data between agents
 */

export class Context {
  private store = new Map<string, any>();

  constructor(initial?: Record<string, any>) {
    if (initial) {
      Object.entries(initial).forEach(([k, v]) => this.store.set(k, v));
    }
  }

  get<T = any>(key: string): T {
    return this.store.get(key) as T;
  }

  set(key: string, value: any): void {
    this.store.set(key, value);
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  toJSON(): Record<string, any> {
    return Object.fromEntries(this.store);
  }
}
