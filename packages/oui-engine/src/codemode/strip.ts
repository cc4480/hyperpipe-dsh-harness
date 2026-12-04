import ts from "typescript";

/**
 * Remove TypeScript syntax from model code, leaving JavaScript with the same behavior.
 * When the code is one expression (the `async () => { … }` form), the result is that
 * expression alone, without the `;` and comments around it that `transpileModule` keeps,
 * so the caller can wrap it in parentheses.
 */
export function stripTypes(code: string): string {
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    reportDiagnostics: false,
  });
  const file = ts.createSourceFile("strip.js", outputText, ts.ScriptTarget.ES2022, true);
  const only = file.statements.length === 1 ? file.statements[0] : undefined;
  if (only && ts.isExpressionStatement(only)) return only.expression.getText(file);
  return outputText.trimEnd();
}
