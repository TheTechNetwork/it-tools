import type { McpTool } from '@/mcp/mcp.types';
import { convertDockerRunToDockerCompose } from './docker-run-to-docker-compose-converter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'docker_run_to_compose',
    title: 'Convert docker run to Docker Compose',
    description: 'Convert a "docker run" command line into a docker-compose.yml. Returns JSON with the compose file (yaml) and any messages about options that could not be translated.',
    keywords: ['docker', 'compose', 'docker-compose', 'container', 'convert'],
    input: { properties: { command: { type: 'string', description: 'The docker run command.' } }, required: ['command'] },
    run: ({ command }: { command: string }) => convertDockerRunToDockerCompose(command),
  },
];
