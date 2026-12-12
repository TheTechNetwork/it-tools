import type { Language } from './bip39-generator.service';
import type { McpTool } from '@/mcp/mcp.types';
import { convertEntropyToMnemonic, convertMnemonicToEntropy, generateRandomEntropy, isEntropyHexadecimal, isEntropyLengthValid, languages } from './bip39-generator.service';

const language = { type: 'string', description: 'Word list language.', enum: Object.keys(languages), default: 'English' } as const;
const keywords = ['bip39', 'mnemonic', 'seed phrase', 'passphrase', 'wallet', 'entropy'];

export const mcpTools: McpTool[] = [
  {
    name: 'generate_bip39_mnemonic',
    title: 'Generate a BIP39 mnemonic',
    description: 'Create a BIP39 mnemonic phrase, either from fresh random entropy or from entropy you supply. Returns JSON with the entropy (hex) and the mnemonic. The phrase passes through this conversation, so do not use it to protect real funds.',
    keywords,
    input: {
      properties: {
        entropy: { type: 'string', description: 'Entropy as hexadecimal: 32 to 64 characters, a multiple of 8. Leave empty to generate 128 random bits.', maxLength: 64, default: '' },
        language,
      },
    },
    run: ({ entropy: given, language }: { entropy: string; language: Language }) => {
      const entropy = given === '' ? generateRandomEntropy() : given;
      if (!isEntropyHexadecimal(entropy) || !isEntropyLengthValid(entropy)) {
        throw new Error('Entropy must be hexadecimal, 32 to 64 characters long and a multiple of 8 characters.');
      }
      return { entropy, mnemonic: convertEntropyToMnemonic({ entropy, language }) };
    },
  },
  {
    name: 'bip39_mnemonic_to_entropy',
    title: 'Convert a BIP39 mnemonic to entropy',
    description: 'Validate a BIP39 mnemonic phrase (word list and checksum) and return the entropy it encodes as hexadecimal. Fails if a word is not in the list or the checksum is wrong.',
    keywords,
    input: { properties: { mnemonic: { type: 'string', description: 'The mnemonic phrase, words separated by spaces.', maxLength: 1000 }, language }, required: ['mnemonic'] },
    run: ({ mnemonic, language }: { mnemonic: string; language: Language }) => convertMnemonicToEntropy({ mnemonic, language }),
  },
];
