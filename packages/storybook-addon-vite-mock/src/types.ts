import type { Program } from 'acorn';

export type AddonOptions = {
  include?: ({ id, code }: { id: string; code: string }) => boolean | undefined;
  exclude?: ({ id, code }: { id: string; code: string }) => boolean | undefined;
  excludeFromAst?: ({
    id,
    code,
    ast,
  }: {
    id: string;
    code: string;
    ast: Program;
  }) => boolean | undefined;
  debugPath?: string;
  nodeInfo?: boolean;
};
