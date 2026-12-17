// Startup/configuration errors can carry the full connection URL even in .input.
export async function runLocal(task, operation) {
  try {
    await operation();
  } catch (error) {
    const code = error?.code;
    const known = typeof code === "string" &&
      /^(?:P\d{4}|ER_ACCESS_DENIED_ERROR|ER_BAD_DB_ERROR|ECONNREFUSED|ETIMEDOUT|ERR_ASSERTION)$/.test(code);
    console.error(task, known ? code : "ERROR");
    process.exitCode = 1;
  }
}
