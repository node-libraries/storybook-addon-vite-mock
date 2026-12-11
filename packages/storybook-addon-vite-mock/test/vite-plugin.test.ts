import { describe, expect, it } from 'vitest';
import { viteMockPlugin } from '../src/vite-plugin/index.js';

const runTransform = (code: string, id = '/project/src/sample.ts', options = {}) => {
  const plugin = viteMockPlugin(options);
  const transform =
    typeof plugin.transform === 'function' ? plugin.transform : plugin.transform?.handler;
  if (!transform) {
    throw new Error('transform hook is not defined');
  }
  return transform.call({} as never, code, id);
};

describe('viteMockPlugin', () => {
  it('transforms named function and const exports', () => {
    const result = runTransform(`
      export const greet = (name) => 'Hello ' + name;
      export function add(a, b) { return a + b; }
    `);
    expect(result).not.toBeNull();
    expect((result as { code: string }).code).toContain('import "virtual:___mock.js"');
    expect((result as { code: string }).code).toContain('___createMock');
    expect((result as { code: string }).code).toContain('export const {');
  });

  it('transforms default function exports', () => {
    const result = runTransform(`
      export default function login(user, pass) { return [user, pass]; }
    `);
    expect(result).not.toBeNull();
    const code = (result as { code: string }).code;
    expect(code).toContain('___createMock');
    expect(code).toContain('export default ___exports.___default___');
  });

  it('transforms destructured exports', () => {
    const result = runTransform(`
      const obj = { foo: () => 1, bar: () => 2 };
      export const { foo, bar } = obj;
    `);
    expect(result).not.toBeNull();
    const code = (result as { code: string }).code;
    expect(code).toContain('foo');
    expect(code).toContain('bar');
  });

  it('aliases exports that collide with top-level imports', () => {
    const result = runTransform(`
      import { helper } from './other';
      export { helper };
      export const run = () => helper();
    `);
    expect(result).not.toBeNull();
    const code = (result as { code: string }).code;
    expect(code).toContain('___mock_export_helper');
  });

  it('transforms CommonJS module.exports', () => {
    const result = runTransform(`
      module.exports = {
        fn: () => 42,
      };
    `);
    expect(result).not.toBeNull();
    const code = (result as { code: string }).code;
    expect(code).toContain('require("virtual:___mock.js")');
    expect(code).toContain('___createCommonMock(module.exports)');
  });

  it('skips proxy re-export modules', () => {
    const result = runTransform(`
      import { a } from './a';
      export { a };
    `);
    expect(result).toBeNull();
  });

  it('skips modules containing top-level await', () => {
    const result = runTransform(`
      const data = await Promise.resolve(1);
      export const getData = () => data;
    `);
    expect(result).toBeNull();
  });

  it('does not skip modules that only use await inside functions', () => {
    const result = runTransform(`
      export const fetchData = async () => {
        return await Promise.resolve(1);
      };
    `);
    expect(result).not.toBeNull();
    expect((result as { code: string }).code).toContain('___createMock');
  });

  it('skips built-in ignored paths (storybook, stories, msw, virtual)', () => {
    const code = 'export const fn = () => 1;';
    expect(runTransform(code, '/project/node_modules/@storybook/react/index.js')).toBeNull();
    expect(runTransform(code, '/project/node_modules/msw/lib/core/index.js')).toBeNull();
    expect(runTransform(code, '/project/stories/Button.stories.tsx')).toBeNull();
    expect(runTransform(code, 'virtual:something.ts')).toBeNull();
  });

  it('respects include, exclude, and excludeFromAst options', () => {
    const code = 'export const secret = () => 1;';
    expect(
      runTransform(code, '/project/src/other.ts', {
        include: ({ id }: { id: string }) => id.includes('/api/'),
      })
    ).toBeNull();
    expect(
      runTransform(code, '/project/src/api/user.ts', {
        include: ({ id }: { id: string }) => id.includes('/api/'),
      })
    ).not.toBeNull();
    expect(
      runTransform(code, '/project/src/secret.ts', {
        exclude: ({ id }: { id: string }) => id.includes('secret'),
      })
    ).toBeNull();
    expect(
      runTransform(code, '/project/src/normal.ts', {
        excludeFromAst: ({ ast }: { ast: { body: unknown[] } }) => ast.body.length > 0,
      })
    ).toBeNull();
  });
});
