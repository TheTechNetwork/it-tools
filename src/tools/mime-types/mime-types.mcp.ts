import type { McpTool } from '@/mcp/mcp.types';
import { getExtensionsFromMimeType, getMimeTypeFromExtension } from './mime-types.service';

const keywords = ['mime', 'media type', 'content-type', 'extension', 'file'];

export const mcpTools: McpTool[] = [
  {
    name: 'mime_type_to_extensions',
    title: 'File extensions for a MIME type',
    description: 'List the file extensions registered for a MIME type (e.g. "image/jpeg" gives jpg, jpeg, jpe). Returns a JSON array; fails if the type is unknown.',
    keywords,
    input: { properties: { mimeType: { type: 'string', description: 'MIME type, e.g. "application/pdf".', maxLength: 200 } }, required: ['mimeType'] },
    run: ({ mimeType }: { mimeType: string }) => {
      const extensions = getExtensionsFromMimeType(mimeType.trim().toLowerCase());
      if (extensions.length === 0) {
        throw new Error('Unknown MIME type.');
      }
      return extensions;
    },
  },
  {
    name: 'extension_to_mime_type',
    title: 'MIME type for a file extension',
    description: 'Find the MIME type for a file extension (e.g. "png" gives "image/png"). Pass the bare extension, without a dot or file name. Fails if the extension is unknown.',
    keywords,
    input: { properties: { extension: { type: 'string', description: 'File extension without the dot, e.g. "pdf".', maxLength: 50 } }, required: ['extension'] },
    run: ({ extension }: { extension: string }) => {
      const mimeType = getMimeTypeFromExtension(extension.trim().toLowerCase());
      if (!mimeType) {
        throw new Error('Unknown file extension. Pass it without a dot, e.g. "pdf".');
      }
      return mimeType;
    },
  },
];
