/**
 * Convert any value to a readable string representation
 * - Objects: Pretty JSON format
 * - Arrays: JSON format
 * - Primitives: Direct string conversion
 * - Handles circular references and BigInt
 */
export function formatValue(value: any): string {
  if (value === null || value === undefined) {
    return 'null';
  }

  // For primitives
  if (typeof value !== 'object') {
    return String(value);
  }

  // For objects and arrays - use JSON.stringify with replacer
  try {
    // Custom replacer to handle BigInt and other non-serializable types
    const replacer = (key: string, val: any) => {
      // Handle BigInt
      if (typeof val === 'bigint') {
        return val.toString() + 'n';
      }
      // Handle functions
      if (typeof val === 'function') {
        return '[Function]';
      }
      // Handle Symbol
      if (typeof val === 'symbol') {
        return val.toString();
      }
      return val;
    };

    // Create a Set to track circular references
    const seen = new WeakSet();
    const circularReplacer = (key: string, val: any) => {
      if (typeof val === 'object' && val !== null) {
        if (seen.has(val)) {
          return '[Circular]';
        }
        seen.add(val);
      }
      return replacer(key, val);
    };

    return JSON.stringify(value, circularReplacer, 2);
  } catch (e) {
    // If stringify still fails, try to extract useful info
    try {
      const keys = Object.keys(value);
      const info = `Object with ${keys.length} keys: ${keys.slice(0, 5).join(', ')}${keys.length > 5 ? '...' : ''}`;
      return info;
    } catch {
      return '[Unable to stringify - See console for more info]';
    }
  }
}

/**
 * Get type information for display
 */
export function getTypeInfo(value: any): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return `Array[${value.length}]`;
  if (typeof value === 'object') {
    const keys = Object.keys(value);
    return `Object (${keys.length} keys)`;
  }
  return typeof value;
}

/**
 * Extract nested value from object
 * Example: getNestedValue(obj, 'user.address.street')
 */
export function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, part) => current?.[part], obj);
}
