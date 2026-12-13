import { afterEach, describe, expect, it, vi } from 'vitest';
import { effectScope, nextTick } from 'vue';
import { isWebMcpSupported, useWebMcp, webMcpEnabled } from './use-webmcp';

function installModelContext(registerTool: (tool: { name: string }, options?: { signal?: AbortSignal }) => unknown) {
  Object.defineProperty(document, 'modelContext', { value: { registerTool }, configurable: true });
}

// Each test's watcher is stopped afterwards, as when the app unmounts.
let scope = effectScope();
function startWebMcp() {
  scope = effectScope();
  scope.run(() => useWebMcp());
}

afterEach(() => {
  scope.stop();
  webMcpEnabled.value = false;
  Reflect.deleteProperty(document, 'modelContext');
  vi.restoreAllMocks();
});

describe('useWebMcp', () => {
  it('is off by default', () => {
    expect(webMcpEnabled.value).toBe(false);
    expect(localStorage.getItem('ai--webmcp-enabled')).not.toBe('true');
  });

  it('reports whether the browser has WebMCP', () => {
    expect(isWebMcpSupported()).toBe(false);
    installModelContext(() => undefined);
    expect(isWebMcpSupported()).toBe(true);
  });

  it('registers the tools only while the setting is on', async () => {
    const signals: AbortSignal[] = [];
    const registerTool = vi.fn((_tool: { name: string }, options?: { signal?: AbortSignal }) => {
      signals.push(options!.signal!);
    });
    installModelContext(registerTool);

    startWebMcp();
    await nextTick();
    expect(registerTool).not.toHaveBeenCalled();

    webMcpEnabled.value = true;
    await vi.waitFor(() => expect(registerTool).toHaveBeenCalledTimes(2), { timeout: 30_000 });
    expect(registerTool.mock.calls.map(([tool]) => tool.name)).toEqual(['search_tools', 'run_tool']);
    expect(signals.every(signal => !signal.aborted)).toBe(true);

    webMcpEnabled.value = false;
    await nextTick();
    expect(signals.every(signal => signal.aborted)).toBe(true);
  }, 60_000);

  it('does nothing in a browser without WebMCP, even when turned on', async () => {
    startWebMcp();
    webMcpEnabled.value = true;
    await nextTick();
    expect(isWebMcpSupported()).toBe(false);
  });

  it('keeps the site working when the browser refuses the tools', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    installModelContext(() => Promise.reject(new DOMException('Blocked by permissions policy', 'NotAllowedError')));

    startWebMcp();
    webMcpEnabled.value = true;
    await vi.waitFor(() => expect(warn).toHaveBeenCalledOnce(), { timeout: 30_000 });
    expect(String(warn.mock.calls[0][0])).toContain('Could not offer the tools');
  }, 60_000);
});
