import ts from "typescript";

/**
 * The one normalisation shared by the checker and `stripTypes`, so both accept the same inputs.
 * When the code is one expression followed only by `;`, empty statements, whitespace and
 * comments, that trailing text is cut off and the expression is returned. Everything before
 * the end of the expression is kept, so every line and column the model wrote stays put.
 * Any other code is returned unchanged.
 */
export function normaliseCode(code: string): string {
  const file = ts.createSourceFile("model.ts", code, ts.ScriptTarget.ES2022, false);
  const first = file.statements[0];
  if (!first || !ts.isExpressionStatement(first)) return code;
  const end = first.expression.end;
  const scanner = ts.createScanner(ts.ScriptTarget.ES2022, true, ts.LanguageVariant.Standard);
  scanner.setText(code, end, code.length - end);
  for (;;) {
    const token = scanner.scan();
    if (token === ts.SyntaxKind.EndOfFileToken) return code.slice(0, end);
    if (token !== ts.SyntaxKind.SemicolonToken) return code;
  }
}

/**
 * Remove TypeScript syntax from model code, leaving JavaScript with the same behavior.
 * The code is normalised first (see `normaliseCode`). When it is one expression (the
 * `async () => { … }` form), the result is that expression alone, so the caller can wrap
 * it in parentheses.
 */
export function stripTypes(code: string): string {
  const { outputText } = ts.transpileModule(normaliseCode(code), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    reportDiagnostics: false,
  });
  const file = ts.createSourceFile("strip.js", outputText, ts.ScriptTarget.ES2022, true);
  const only = file.statements.length === 1 ? file.statements[0] : undefined;
  if (only && ts.isExpressionStatement(only)) return only.expression.getText(file);
  return outputText.trimEnd();
}
