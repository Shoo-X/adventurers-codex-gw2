export type Gw2ApiErrorCode = "unauthorized" | "forbidden" | "not-found" | "rate-limited" | "unavailable" | "network" | "unknown";

export class Gw2ApiError extends Error {
  readonly code: Gw2ApiErrorCode;
  readonly status?: number;

  constructor(message: string, code: Gw2ApiErrorCode, status?: number) {
    super(message);
    this.name = "Gw2ApiError";
    this.code = code;
    this.status = status;
  }
}

export function toFriendlyGw2Error(error: unknown) {
  if (error instanceof Gw2ApiError) {
    return error.message;
  }

  return "Guild Wars 2 API data could not be loaded right now. You can try again or continue in mock mode.";
}
