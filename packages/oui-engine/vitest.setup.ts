// Test-only: node:sqlite prints an ExperimentalWarning on Node 22. Drop that one warning
// in the test worker so output stays clean. Library code never touches process warnings.
const original = process.emitWarning.bind(process);
process.emitWarning = ((warning: string | Error, ...rest: unknown[]) => {
  const message = typeof warning === "string" ? warning : warning.message;
  const type = typeof warning === "string" ? rest[0] : warning.name;
  const typeName = typeof type === "string" ? type : (type as { type?: string } | undefined)?.type;
  if (typeName === "ExperimentalWarning" && /SQLite/i.test(message)) return;
  return (original as (...a: unknown[]) => void)(warning, ...rest);
}) as typeof process.emitWarning;
