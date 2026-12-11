import { type AnyNode, type Program, parse } from 'acorn';
import { recursive, simple } from 'acorn-walk';

/**
 * Resets AST node locations to 0 for sourcemap generation.
 */
export function setAstZero(ast: Program): void {
  const zero = (node: { start: number; end: number }) => {
    node.start = node.end = 0;
  };
  simple(ast, {
    Identifier: zero,
    Literal: zero,
    Program: zero,
    FunctionDeclaration: zero,
    VariableDeclaration: zero,
    ClassDeclaration: zero,
    ImportDeclaration: zero,
    ExportNamedDeclaration: zero,
    ExportDefaultDeclaration: zero,
    ExportAllDeclaration: zero,
    MethodDefinition: zero,
  });
}

/**
 * Parses JavaScript/TypeScript output code into an acorn AST with zeroed positions.
 */
export function toAst(code: string, sourceFile?: string): Program {
  const ast = parse(code, {
    sourceType: 'module',
    ecmaVersion: 'latest',
    allowReturnOutsideFunction: true,
    allowImportExportEverywhere: true,
    locations: true,
    sourceFile,
  });
  setAstZero(ast);
  return ast;
}

/**
 * Checks if the AST imports `__esm` helper.
 */
export function isEsmImport(ast: Program): boolean {
  let hasEsm = false;
  simple(ast, {
    ImportDeclaration(node) {
      if (
        node.specifiers.some(
          (specifier) =>
            'imported' in specifier &&
            'name' in specifier.imported &&
            specifier.imported.name === '__esm'
        )
      ) {
        hasEsm = true;
      }
    },
  });
  return hasEsm;
}

/**
 * Checks if the module is simply re-exporting imported items (proxy module).
 */
export function isProxy(ast: Program): boolean {
  const importedLocals = new Set<string>();
  const exportedLocals = new Set<string>();

  simple(ast, {
    ImportSpecifier(node) {
      if ('name' in node.local) importedLocals.add(node.local.name);
    },
    ImportDefaultSpecifier(node) {
      if ('name' in node.local) importedLocals.add(node.local.name);
    },
    ImportNamespaceSpecifier(node) {
      if ('name' in node.local) importedLocals.add(node.local.name);
    },
    ExportNamedDeclaration(node) {
      if (node.source) {
        node.specifiers?.forEach((specifier) => {
          if ('name' in specifier.local) exportedLocals.add(specifier.local.name);
        });
        return;
      }
      if (node.declaration) {
        if ('declarations' in node.declaration) {
          node.declaration.declarations.forEach((decl) => {
            if ('name' in decl.id) exportedLocals.add(decl.id.name);
          });
        } else if (node.declaration.id && 'name' in node.declaration.id) {
          exportedLocals.add(node.declaration.id.name);
        }
      }
      if (node.specifiers) {
        node.specifiers.forEach((specifier) => {
          if ('name' in specifier.local) exportedLocals.add(specifier.local.name);
        });
      }
    },
  });

  return (
    exportedLocals.size > 0 && Array.from(exportedLocals).every((name) => importedLocals.has(name))
  );
}

/**
 * Returns all local variable names declared by top-level imports.
 */
export function getTopLevelImportNames(ast: Program): Set<string> {
  const names = new Set<string>();
  for (const node of ast.body) {
    if (node.type === 'ImportDeclaration') {
      for (const specifier of node.specifiers) {
        if ('name' in specifier.local) {
          names.add(specifier.local.name);
        }
      }
    }
  }
  return names;
}

/**
 * Checks if the module is a wrapped CommonJS module structure.
 */
export function isCommonJSWrap(ast: Program): boolean {
  const VariableDeclaration = ast.body[0];
  const ExportNamedDeclaration = ast.body[1];
  if (VariableDeclaration?.type === 'VariableDeclaration') {
    const declaration = VariableDeclaration.declarations[0];
    if (
      declaration?.init?.type === 'ObjectExpression' &&
      declaration.init.properties.length === 0
    ) {
      if (ExportNamedDeclaration?.type === 'ExportNamedDeclaration') {
        const specifier = ExportNamedDeclaration.specifiers[0];

        return (
          specifier?.exported.type === 'Identifier' &&
          (specifier.exported.name === '__exports' || specifier.exported.name === '__module')
        );
      }
    }
  }
  return false;
}

/**
 * Checks if the module contains top-level `await` (outside of any function boundary).
 */
export function hasTopLevelAwait(ast: Program): boolean {
  let found = false;
  const noop = () => {};
  recursive<unknown>(ast as AnyNode, undefined, {
    FunctionDeclaration: noop,
    FunctionExpression: noop,
    ArrowFunctionExpression: noop,
    AwaitExpression() {
      found = true;
    },
    ForOfStatement(node, state, c) {
      if (node.await) {
        found = true;
        return;
      }
      c(node.left, state);
      c(node.right, state);
      c(node.body, state);
    },
  });
  return found;
}
