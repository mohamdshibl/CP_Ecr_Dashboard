/** Error envelope returned by the ECR API for every non-2xx response. */
export interface ApiErrorBody {
  success: false;
  statusCode: number;
  error: string;
  message: string;
  errors?: ApiFieldError[];
  path?: string;
  timestamp?: string;
}

export interface ApiFieldError {
  path: string;
  message: string;
}
