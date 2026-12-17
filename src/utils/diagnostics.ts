// Only static operation labels and recognized error codes may cross this boundary.
// Never serialize a driver error, options, SQL, message, stack, nested cause or URL.
export function logFailure(operation: string, error: unknown): void {
  const code = error && typeof error === "object" && "code" in error ? error.code : undefined;
  const safe = typeof code === "string" &&
    /^(?:P\d{4}|ER_ACCESS_DENIED_ERROR|ER_BAD_DB_ERROR|ER_NO_SUCH_TABLE|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|ECONNRESET)$/.test(code);
  console.error(operation, safe ? code : "ERROR");
}

