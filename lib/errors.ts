export class ApiError extends Error {
  public statusCode: number;
  public serverMessage: string;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.serverMessage = message;
  }
}
