import { IconVocabulary as Vocabulary } from '@tabler/icons-vue';
import { translate } from '@/plugins/i18n.plugin';
import { defineTool } from '../tool';

export const tool = defineTool({
  name: translate('tools.number-to-words.title'),
  path: '/number-to-words',
  description: translate('tools.number-to-words.description'),
  keywords: ['number', 'words', 'spell', 'english', 'french', 'german', 'spanish', 'portuguese', 'norwegian', 'ukrainian', 'vietnamese', 'chinese', 'text', 'convert', 'cardinal', 'humanize', 'cheque', 'check'],
  component: () => import('./number-to-words.vue'),
  icon: Vocabulary,
  createdAt: new Date('2026-07-24'),
});
