import { UseFormSetError } from 'react-hook-form';

/**
 * Interface for API validation error details
 */
export interface ValidationErrorDetail {
  type: string;
  value?: any;
  msg: string;
  path: string;
  location: string;
}

/**
 * Interface for API validation error response
 */
export interface ValidationErrorResponse {
  message: string;
  details?: ValidationErrorDetail[];
}

/**
 * Processes validation errors from API and sets them on form fields
 * @param error - The error object from the API
 * @param setError - React Hook Form's setError function
 * @returns true if validation errors were processed, false otherwise
 */
export function processValidationErrors<T extends Record<string, any>>(
  error: any,
  setError: UseFormSetError<T>
): boolean {
  // Check if this is a validation error response
  const errorData = error?.response?.data;
  
  if (!errorData || errorData.message !== 'Validation failed' || !errorData.details) {
    return false;
  }

  const validationResponse = errorData as ValidationErrorResponse;
  
  if (!validationResponse.details || !Array.isArray(validationResponse.details)) {
    return false;
  }

  // Process each validation error detail
  validationResponse.details.forEach((detail: ValidationErrorDetail) => {
    if (detail.path && detail.msg) {
      // Convert nested paths like "preferences.preferred_categories" to form field paths
      const fieldPath = detail.path as any;
      setError(fieldPath, {
        type: 'server',
        message: detail.msg,
      });
    }
  });

  return true;
}

