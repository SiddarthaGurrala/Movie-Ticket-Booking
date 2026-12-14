export function readDemoCollection<T>(key: string, initialValue: T[]): T[] {
  const storedValue = localStorage.getItem(key);
  if (!storedValue) {
    return initialValue;
  }

  try {
    const parsed: unknown = JSON.parse(storedValue);
    if (!Array.isArray(parsed)) {
      throw new Error(`Demo data for "${key}" is not a list.`);
    }
    return parsed as T[];
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Demo data for "${key}" is invalid JSON.`, { cause: error });
    }
    throw error;
  }
}

export function writeDemoCollection<T>(key: string, items: T[]): void {
  localStorage.setItem(key, JSON.stringify(items));
}

export function nextDemoId(items: Array<{ id: number }>): number {
  return items.reduce((largest, item) => Math.max(largest, item.id), 0) + 1;
}
