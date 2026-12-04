import ts from "typescript";
import type { Diagnostic } from "./diagnostic";
import { TS_LIBS } from "./ts-libs.generated";

export type { Diagnostic } from "./diagnostic";

/** The message given when the model's code is not one function expression. */
export const NOT_A_FUNCTION_MESSAGE = "Write the code as `async () => { … }`";

const LIB_DIR = "/oui-lib/";
const DECLARATIONS_FILE = "/oui/declarations.d.ts";
const RUN_FILE = "/oui/run.ts";
const RUN_NAME = "__oui_run";
/** The wrapper adds one line before the model's code, so model line N is wrapped line N + 1. */
const WRAPPER_PREFIX = `const ${RUN_NAME}: () => Promise<unknown> = (\n`;
const WRAPPER_SUFFIX = "\n);\n";

const OPTIONS: ts.CompilerOptions = {
  lib: ["lib.es2022.d.ts"],
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  strict: true,
  noEmit: true,
  types: [],
  noLib: false,
  // The lib files are trusted and unchanged, so skip checking them. The declarations file is
  // still checked, so a clash in it (for example a second `console`) surfaces as a diagnostic.
  skipDefaultLibCheck: true,
  skipLibCheck: false,
};

export interface Checker {
  check(code: string, declarations: string): Diagnostic[];
}

function isFunctionLike(node: ts.Expression): boolean {
  return ts.isArrowFunction(node) || ts.isFunctionExpression(node);
}

/** The model's expression inside the wrapper, or undefined when the wrapper did not survive. */
function modelExpression(file: ts.SourceFile): ts.Expression | undefined {
  const first = file.statements[0];
  if (!first || !ts.isVariableStatement(first)) return undefined;
  // A second declarator would mean the code closed the wrapper early: `…), b = (…`.
  if (first.declarationList.declarations.length !== 1) return undefined;
  const decl = first.declarationList.declarations[0];
  if (!decl || !ts.isIdentifier(decl.name) || decl.name.text !== RUN_NAME) return undefined;
  const init = decl.initializer;
  if (!init || !ts.isParenthesizedExpression(init)) return undefined;
  return init.expression;
}

/** Where a diagnostic outside the model's code came from, for example " (tool declarations, line 4)". */
function origin(d: ts.Diagnostic): string {
  if (!d.file || d.start === undefined) return "";
  const name = d.file.fileName === DECLARATIONS_FILE ? "tool declarations" : d.file.fileName;
  return ` (${name}, line ${d.file.getLineAndCharacterOfPosition(d.start).line + 1})`;
}

/**
 * Type-check model code in memory against tool declarations and the embedded es2022 lib.
 * The `ts.Program` is reused through `oldProgram`, and parsed lib files are kept, so later
 * checks only re-parse what changed.
 */
export function createChecker(): Checker {
  const libFiles = new Map<string, ts.SourceFile>();
  let declarationsFile: ts.SourceFile | undefined;
  let runFile: ts.SourceFile | undefined;
  let program: ts.Program | undefined;

  function libFile(fileName: string): ts.SourceFile | undefined {
    const cached = libFiles.get(fileName);
    if (cached) return cached;
    const text = TS_LIBS[fileName.slice(LIB_DIR.length)];
    if (fileName.startsWith(LIB_DIR) && text !== undefined) {
      const file = ts.createSourceFile(fileName, text, ts.ScriptTarget.ES2022, true);
      libFiles.set(fileName, file);
      return file;
    }
    return undefined;
  }

  function readFile(fileName: string): string | undefined {
    if (fileName === DECLARATIONS_FILE) return declarationsFile?.text;
    if (fileName === RUN_FILE) return runFile?.text;
    return fileName.startsWith(LIB_DIR) ? TS_LIBS[fileName.slice(LIB_DIR.length)] : undefined;
  }

  const host: ts.CompilerHost = {
    getSourceFile: (fileName) => {
      if (fileName === DECLARATIONS_FILE) return declarationsFile;
      if (fileName === RUN_FILE) return runFile;
      return libFile(fileName);
    },
    getDefaultLibFileName: () => `${LIB_DIR}lib.es2022.d.ts`,
    getDefaultLibLocation: () => LIB_DIR,
    writeFile: () => {},
    getCurrentDirectory: () => "/oui/",
    getCanonicalFileName: (fileName) => fileName,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (fileName) => readFile(fileName) !== undefined,
    readFile,
    directoryExists: (dir) => dir === "/oui" || dir === "/oui/" || dir.startsWith("/oui-lib"),
    getDirectories: () => [],
  };

  function toModel(d: ts.Diagnostic, lineCount: number): Diagnostic {
    const message = ts.flattenDiagnosticMessageText(d.messageText, "\n");
    if (d.file?.fileName !== RUN_FILE || d.start === undefined) {
      // Not in the model's code: report it at the start, and say where it came from.
      return { line: 1, column: 1, message: `${message}${origin(d)}` };
    }
    const pos = d.file.getLineAndCharacterOfPosition(d.start);
    // Wrapped line L (0-based) is model line L (1-based), since the wrapper adds one line.
    const line = pos.line;
    if (line < 1) return { line: 1, column: 1, message };
    if (line > lineCount) return { line: lineCount, column: 1, message };
    return { line, column: pos.character + 1, message };
  }

  function check(code: string, declarations: string): Diagnostic[] {
    if (declarationsFile?.text !== declarations) {
      declarationsFile = ts.createSourceFile(
        DECLARATIONS_FILE,
        declarations,
        ts.ScriptTarget.ES2022,
        true,
      );
    }
    // A trailing `;` after the expression is harmless, so drop it rather than report it.
    // Only trailing text goes, so every line and column the model wrote stays where it was.
    const body = code.replace(/[\s;]+$/, "");
    runFile = ts.createSourceFile(
      RUN_FILE,
      `${WRAPPER_PREFIX}${body}${WRAPPER_SUFFIX}`,
      ts.ScriptTarget.ES2022,
      true,
    );
    const lineCount = body.split("\n").length;
    const notAFunction = [{ line: 1, column: 1, message: NOT_A_FUNCTION_MESSAGE }];

    const expression = modelExpression(runFile);
    if (!expression || !isFunctionLike(expression)) return notAFunction;

    program = ts.createProgram({
      rootNames: [DECLARATIONS_FILE, RUN_FILE],
      options: OPTIONS,
      host,
      oldProgram: program,
    });
    const syntactic = program.getSyntacticDiagnostics(runFile);
    if (syntactic.length > 0) return syntactic.map((d) => toModel(d, lineCount));
    // Code that closes the wrapper early adds statements after it: reject that, too.
    if (runFile.statements.length !== 1) return notAFunction;

    const diagnostics = [
      ...program.getOptionsDiagnostics(),
      ...program.getGlobalDiagnostics(),
      ...program.getSyntacticDiagnostics(),
      ...program.getSemanticDiagnostics(),
    ];
    return diagnostics.map((d) => toModel(d, lineCount));
  }

  return { check };
}
