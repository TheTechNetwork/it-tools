import type { McpTool } from '@/mcp/mcp.types';
import { generateLoremIpsum } from './lorem-ipsum-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_lorem_ipsum',
    title: 'Generate lorem ipsum text',
    description: 'Generate random lorem ipsum placeholder text with the requested number of paragraphs, sentences per paragraph and words per sentence. Paragraphs are separated by a blank line, or wrapped in <p> tags.',
    keywords: ['lorem', 'ipsum', 'placeholder', 'dummy', 'text', 'filler'],
    input: {
      properties: {
        paragraphs: { type: 'integer', description: 'Number of paragraphs.', minimum: 1, maximum: 20, default: 1 },
        sentencesPerParagraph: { type: 'integer', description: 'Sentences in each paragraph.', minimum: 1, maximum: 20, default: 3 },
        wordsPerSentence: { type: 'integer', description: 'Words in each sentence.', minimum: 1, maximum: 50, default: 10 },
        startWithLoremIpsum: { type: 'boolean', description: 'Begin with the classic "Lorem ipsum dolor sit amet..." sentence.', default: true },
        asHtml: { type: 'boolean', description: 'Wrap each paragraph in <p> tags.', default: false },
      },
    },
    run: (args: { paragraphs: number; sentencesPerParagraph: number; wordsPerSentence: number; startWithLoremIpsum: boolean; asHtml: boolean }) =>
      generateLoremIpsum({
        paragraphCount: args.paragraphs,
        sentencePerParagraph: args.sentencesPerParagraph,
        wordCount: args.wordsPerSentence,
        startWithLoremIpsum: args.startWithLoremIpsum,
        asHTML: args.asHtml,
      }),
  },
];
