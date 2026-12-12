import type { Group, GroupPermissions, Permissions } from './chmod-calculator.types';
import type { McpTool } from '@/mcp/mcp.types';
import { computeChmodOctalRepresentation, computeChmodSymbolicRepresentation } from './chmod-calculator.service';

function parseGroup(group: Group, flags: string): GroupPermissions {
  if (!/^[rwx-]{0,3}$/.test(flags)) {
    throw new Error(`"${group}" must only contain the letters r, w and x (for example "rw" or "r-x").`);
  }
  return { read: flags.includes('r'), write: flags.includes('w'), execute: flags.includes('x') };
}

const flags = (who: string) => ({ type: 'string', description: `Permissions for ${who}: any of the letters r, w, x (for example "rwx", "r-x" or "" for none).`, maxLength: 3, default: '' }) as const;

export const mcpTools: McpTool[] = [
  {
    name: 'compute_chmod',
    title: 'Compute chmod permissions',
    description: 'Turn read/write/execute permissions for owner, group and others into chmod notation. Returns JSON with the octal (e.g. "754") and symbolic (e.g. "rwxr-xr--") forms.',
    keywords: ['chmod', 'permissions', 'unix', 'octal', 'file mode'],
    input: { properties: { owner: flags('the owner'), group: flags('the group'), public: flags('everyone else') } },
    run: (args: Record<Group, string>) => {
      const permissions: Permissions = { owner: parseGroup('owner', args.owner), group: parseGroup('group', args.group), public: parseGroup('public', args.public) };
      return { octal: computeChmodOctalRepresentation({ permissions }), symbolic: computeChmodSymbolicRepresentation({ permissions }) };
    },
  },
];
