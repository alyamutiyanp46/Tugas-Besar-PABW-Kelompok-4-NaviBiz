import type { ValidationError } from 'class-validator';

/**
 * Ubah error class-validator menjadi map field -> pesan,
 * sesuai format `fieldErrors` yang dibaca apiRequest di frontend.
 */
export function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const error of errors) {
    const path = parentPath ? `${parentPath}.${error.property}` : error.property;
    if (error.constraints) {
      const messages = Object.values(error.constraints);
      if (messages.length > 0) result[path] = messages[0];
    }
    if (error.children && error.children.length > 0) {
      Object.assign(result, flattenValidationErrors(error.children, path));
    }
  }
  return result;
}
