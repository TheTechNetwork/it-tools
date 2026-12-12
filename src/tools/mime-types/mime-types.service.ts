import mime from 'mime';
import otherTypes from 'mime/types/other.js';
import standardTypes from 'mime/types/standard.js';

const mimeTypeToExtensions = new Map<string, string[]>(Object.entries({ ...standardTypes, ...otherTypes }));

const extensions = [...new Set([...mimeTypeToExtensions.values()].flat())];

export function getMimeInfos(): { mimeType: string; extensions: string[] }[] {
  return [...mimeTypeToExtensions].map(([mimeType, extensions]) => ({ mimeType, extensions }));
}

export function getMimeTypeToExtensionOptions(): { label: string; value: string }[] {
  return [...mimeTypeToExtensions.keys()].map(label => ({ label, value: label }));
}

export function getExtensionToMimeTypeOptions(): { label: string; value: string }[] {
  return extensions.map(label => ({ label: `.${label}`, value: label }));
}

export function getExtensionsFromMimeType(mimeType: string): string[] {
  return mimeTypeToExtensions.get(mimeType) ?? [];
}

export function getMimeTypeFromExtension(extension: string): string | undefined {
  // getType also accepts a path; only a bare extension is a valid key here.
  if (!extension || /[./\\]/.test(extension)) {
    return undefined;
  }

  return mime.getType(extension) ?? undefined;
}
