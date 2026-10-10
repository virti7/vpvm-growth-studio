export class HttpError extends Error {
  public readonly status: number;
  public readonly errors?: string[];

  constructor(status: number, message: string, errors?: string[]) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.errors = errors;
    Object.setPrototypeOf(this, HttpError.prototype);
  }
}

export const badRequest = (message: string, errors?: string[]) =>
  new HttpError(400, message, errors);

export const unauthorized = (message = "Unauthorized") =>
  new HttpError(401, message);

export const forbidden = (message = "Forbidden") => new HttpError(403, message);

export const notFound = (message = "Resource not found") =>
  new HttpError(404, message);

export const conflict = (message: string) => new HttpError(409, message);
