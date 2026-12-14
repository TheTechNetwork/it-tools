import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';
import { diff } from '../json-diff.models';
import { DiffRootViewer } from './diff-viewer.models';

const { copied } = vi.hoisted(() => ({ copied: [] as string[] }));

vi.mock('@/composable/copy', () => ({
  useCopy: ({ source }: { source: string }) => ({ copy: () => copied.push(source) }),
}));

const left = { foo: 'bar', arr: [1, { x: null }], n: { deep: true } };
const right = { foo: 'buz', baz: 'qux', arr: [1, { x: 2 }, 3], n: { deep: true } };

function render(options: { onlyShowDifferences?: boolean } = {}) {
  return mount(defineComponent({ render: () => DiffRootViewer({ diff: diff(left, right, options) }) }));
}

// The expected HTML was captured in a browser from the tool as it was written
// in JSX, before it moved to render functions: the markup must not change.
describe('diff-viewer', () => {
  it('renders every difference', () => {
    expect(render().element.outerHTML).toBe('<div class="diffs-viewer"><ul><li><div class="object children-updated" style="display: inline-block;"><!---->{<ul><li class="updated-line"><span class="key">foo</span>: <span class="value removed">"bar"</span><span class="value added">"buz"</span>,</li><li><div class="array children-updated" style="display: inline-block;"><span class="key">arr</span>: [<ul><li><span class="unchanged result"><!----><span class="value unchanged">1</span></span>,</li><li><div class="object children-updated" style="display: inline-block;"><!---->{<ul><li class="updated-line"><span class="key">x</span>: <span class="value removed">null</span><span class="value added">2</span>,</li></ul>},</div></li><li><span class="added result"><!----><span class="value added">3</span></span>,</li></ul>],</div></li><li><div class="object unchanged" style="display: inline-block;"><span class="key">n</span>: {<ul><li><span class="unchanged result"><span class="key">deep</span>: <span class="value unchanged">true</span></span>,</li></ul>},</div></li><li><span class="added result"><span class="key">baz</span>: <span class="value added">"qux"</span></span>,</li></ul>},</div></li></ul></div>');
  });

  it('renders only the differences when asked', () => {
    expect(render({ onlyShowDifferences: true }).element.outerHTML).toBe('<div class="diffs-viewer"><ul><li><div class="object children-updated" style="display: inline-block;"><!---->{<ul><li class="updated-line"><span class="key">foo</span>: <span class="value removed">"bar"</span><span class="value added">"buz"</span>,</li><li><div class="array children-updated" style="display: inline-block;"><span class="key">arr</span>: [<ul><li><div class="object children-updated" style="display: inline-block;"><!---->{<ul><li class="updated-line"><span class="key">x</span>: <span class="value removed">null</span><span class="value added">2</span>,</li></ul>},</div></li><li><span class="added result"><!----><span class="value added">3</span></span>,</li></ul>],</div></li><li><span class="added result"><span class="key">baz</span>: <span class="value added">"qux"</span></span>,</li></ul>},</div></li></ul></div>');
  });

  it('shows the old value of a removed key', () => {
    const html = mount(defineComponent({ render: () => DiffRootViewer({ diff: diff({ gone: 1, kept: 2 }, { kept: 2 }) }) })).html();

    expect(html).toContain('<span class="value removed">1</span>');
  });

  it('copies a value when it is clicked', async () => {
    await render().find('.value.added').trigger('click');

    expect(copied).toEqual(['"buz"']);
  });
});
