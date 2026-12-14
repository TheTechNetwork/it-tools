import type { McpTool } from './mcp.types';
import { mcpTools as asciiTextDrawer } from '@/tools/ascii-text-drawer/ascii-text-drawer.mcp';
import { mcpTools as base64StringConverter } from '@/tools/base64-string-converter/base64-string-converter.mcp';
import { mcpTools as basicAuthGenerator } from '@/tools/basic-auth-generator/basic-auth-generator.mcp';
import { mcpTools as bip39Generator } from '@/tools/bip39-generator/bip39-generator.mcp';
import { mcpTools as caseConverter } from '@/tools/case-converter/case-converter.mcp';
import { mcpTools as chmodCalculator } from '@/tools/chmod-calculator/chmod-calculator.mcp';
import { mcpTools as colorContrastChecker } from '@/tools/color-contrast-checker/color-contrast-checker.mcp';
import { mcpTools as colorConverter } from '@/tools/color-converter/color-converter.mcp';
import { mcpTools as crontabGenerator } from '@/tools/crontab-generator/crontab-generator.mcp';
import { mcpTools as cssUnitConverter } from '@/tools/css-unit-converter/css-unit-converter.mcp';
import { mcpTools as csvToJson } from '@/tools/csv-to-json/csv-to-json.mcp';
import { mcpTools as dataStorageConverter } from '@/tools/data-storage-converter/data-storage-converter.mcp';
import { mcpTools as dateTimeConverter } from '@/tools/date-time-converter/date-time-converter.mcp';
import { mcpTools as dockerRunToDockerComposeConverter } from '@/tools/docker-run-to-docker-compose-converter/docker-run-to-docker-compose-converter.mcp';
import { mcpTools as durationConverter } from '@/tools/duration-converter/duration-converter.mcp';
import { mcpTools as emailNormalizer } from '@/tools/email-normalizer/email-normalizer.mcp';
import { mcpTools as emojiPicker } from '@/tools/emoji-picker/emoji-picker.mcp';
import { mcpTools as encryption } from '@/tools/encryption/encryption.mcp';
import { mcpTools as etaCalculator } from '@/tools/eta-calculator/eta-calculator.mcp';
import { mcpTools as hashText } from '@/tools/hash-text/hash-text.mcp';
import { mcpTools as hmacGenerator } from '@/tools/hmac-generator/hmac-generator.mcp';
import { mcpTools as htmlEntities } from '@/tools/html-entities/html-entities.mcp';
import { mcpTools as httpStatusCodes } from '@/tools/http-status-codes/http-status-codes.mcp';
import { mcpTools as ibanValidatorAndParser } from '@/tools/iban-validator-and-parser/iban-validator-and-parser.mcp';
import { mcpTools as integerBaseConverter } from '@/tools/integer-base-converter/integer-base-converter.mcp';
import { mcpTools as ipv4AddressConverter } from '@/tools/ipv4-address-converter/ipv4-address-converter.mcp';
import { mcpTools as ipv4RangeExpander } from '@/tools/ipv4-range-expander/ipv4-range-expander.mcp';
import { mcpTools as ipv4SubnetCalculator } from '@/tools/ipv4-subnet-calculator/ipv4-subnet-calculator.mcp';
import { mcpTools as ipv6UlaGenerator } from '@/tools/ipv6-ula-generator/ipv6-ula-generator.mcp';
import { mcpTools as jsonDiff } from '@/tools/json-diff/json-diff.mcp';
import { mcpTools as jsonMinify } from '@/tools/json-minify/json-minify.mcp';
import { mcpTools as jsonSortKeys } from '@/tools/json-sort-keys/json-sort-keys.mcp';
import { mcpTools as jsonToCsv } from '@/tools/json-to-csv/json-to-csv.mcp';
import { mcpTools as jsonToToml } from '@/tools/json-to-toml/json-to-toml.mcp';
import { mcpTools as jsonToTypescript } from '@/tools/json-to-typescript/json-to-typescript.mcp';
import { mcpTools as jsonToXml } from '@/tools/json-to-xml/json-to-xml.mcp';
import { mcpTools as jsonToYamlConverter } from '@/tools/json-to-yaml-converter/json-to-yaml-converter.mcp';
import { mcpTools as jsonViewer } from '@/tools/json-viewer/json-viewer.mcp';
import { mcpTools as jsonpathQuery } from '@/tools/jsonpath-query/jsonpath-query.mcp';
import { mcpTools as jwtParser } from '@/tools/jwt-parser/jwt-parser.mcp';
import { mcpTools as listConverter } from '@/tools/list-converter/list-converter.mcp';
import { mcpTools as loremIpsumGenerator } from '@/tools/lorem-ipsum-generator/lorem-ipsum-generator.mcp';
import { mcpTools as macAddressGenerator } from '@/tools/mac-address-generator/mac-address-generator.mcp';
import { mcpTools as macAddressLookup } from '@/tools/mac-address-lookup/mac-address-lookup.mcp';
import { mcpTools as markdownTocGenerator } from '@/tools/markdown-toc-generator/markdown-toc-generator.mcp';
import { mcpTools as metaTagGenerator } from '@/tools/meta-tag-generator/meta-tag-generator.mcp';
import { mcpTools as mimeTypes } from '@/tools/mime-types/mime-types.mcp';
import { mcpTools as numberToWords } from '@/tools/number-to-words/number-to-words.mcp';
import { mcpTools as numeronymGenerator } from '@/tools/numeronym-generator/numeronym-generator.mcp';
import { mcpTools as otpCodeGeneratorAndValidator } from '@/tools/otp-code-generator-and-validator/otp-code-generator-and-validator.mcp';
import { mcpTools as passwordStrengthAnalyser } from '@/tools/password-strength-analyser/password-strength-analyser.mcp';
import { mcpTools as percentageCalculator } from '@/tools/percentage-calculator/percentage-calculator.mcp';
import { mcpTools as phoneParserAndFormatter } from '@/tools/phone-parser-and-formatter/phone-parser-and-formatter.mcp';
import { mcpTools as randomPortGenerator } from '@/tools/random-port-generator/random-port-generator.mcp';
import { mcpTools as romanNumeralConverter } from '@/tools/roman-numeral-converter/roman-numeral-converter.mcp';
import { mcpTools as safelinkDecoder } from '@/tools/safelink-decoder/safelink-decoder.mcp';
import { mcpTools as slugifyString } from '@/tools/slugify-string/slugify-string.mcp';
import { mcpTools as stringEscape } from '@/tools/string-escape/string-escape.mcp';
import { mcpTools as stringObfuscator } from '@/tools/string-obfuscator/string-obfuscator.mcp';
import { mcpTools as svgPlaceholderGenerator } from '@/tools/svg-placeholder-generator/svg-placeholder-generator.mcp';
import { mcpTools as temperatureConverter } from '@/tools/temperature-converter/temperature-converter.mcp';
import { mcpTools as textLineTools } from '@/tools/text-line-tools/text-line-tools.mcp';
import { mcpTools as textStatistics } from '@/tools/text-statistics/text-statistics.mcp';
import { mcpTools as textToBinary } from '@/tools/text-to-binary/text-to-binary.mcp';
import { mcpTools as textToNatoAlphabet } from '@/tools/text-to-nato-alphabet/text-to-nato-alphabet.mcp';
import { mcpTools as textToUnicode } from '@/tools/text-to-unicode/text-to-unicode.mcp';
import { mcpTools as tokenGenerator } from '@/tools/token-generator/token-generator.mcp';
import { mcpTools as tomlToJson } from '@/tools/toml-to-json/toml-to-json.mcp';
import { mcpTools as tomlToYaml } from '@/tools/toml-to-yaml/toml-to-yaml.mcp';
import { mcpTools as ulidGenerator } from '@/tools/ulid-generator/ulid-generator.mcp';
import { mcpTools as unicodeInspector } from '@/tools/unicode-inspector/unicode-inspector.mcp';
import { mcpTools as urlEncoder } from '@/tools/url-encoder/url-encoder.mcp';
import { mcpTools as urlParser } from '@/tools/url-parser/url-parser.mcp';
import { mcpTools as userAgentParser } from '@/tools/user-agent-parser/user-agent-parser.mcp';
import { mcpTools as uuidGenerator } from '@/tools/uuid-generator/uuid-generator.mcp';
import { mcpTools as wifiQrCodeGenerator } from '@/tools/wifi-qr-code-generator/wifi-qr-code-generator.mcp';
import { mcpTools as xmlFormatter } from '@/tools/xml-formatter/xml-formatter.mcp';
import { mcpTools as xmlToJson } from '@/tools/xml-to-json/xml-to-json.mcp';
import { mcpTools as yamlToJsonConverter } from '@/tools/yaml-to-json-converter/yaml-to-json-converter.mcp';
import { mcpTools as yamlToToml } from '@/tools/yaml-to-toml/yaml-to-toml.mcp';
import { mcpTools as yamlViewer } from '@/tools/yaml-viewer/yaml-viewer.mcp';

// Opt-in: a tool is exposed over MCP only when its `.mcp.ts` is listed here.
// Only pure computations belong in this list; see docs/mcp.md before adding one.
export const mcpCatalog: McpTool[] = [
  asciiTextDrawer,
  base64StringConverter,
  basicAuthGenerator,
  bip39Generator,
  caseConverter,
  chmodCalculator,
  colorContrastChecker,
  colorConverter,
  crontabGenerator,
  cssUnitConverter,
  csvToJson,
  dataStorageConverter,
  dateTimeConverter,
  dockerRunToDockerComposeConverter,
  durationConverter,
  emailNormalizer,
  emojiPicker,
  encryption,
  etaCalculator,
  hashText,
  hmacGenerator,
  htmlEntities,
  httpStatusCodes,
  ibanValidatorAndParser,
  integerBaseConverter,
  ipv4AddressConverter,
  ipv4RangeExpander,
  ipv4SubnetCalculator,
  ipv6UlaGenerator,
  jsonDiff,
  jsonMinify,
  jsonpathQuery,
  jsonViewer,
  jsonSortKeys,
  jsonToCsv,
  jsonToToml,
  jsonToTypescript,
  jsonToXml,
  jsonToYamlConverter,
  jwtParser,
  listConverter,
  loremIpsumGenerator,
  macAddressGenerator,
  macAddressLookup,
  markdownTocGenerator,
  metaTagGenerator,
  mimeTypes,
  numberToWords,
  numeronymGenerator,
  otpCodeGeneratorAndValidator,
  passwordStrengthAnalyser,
  percentageCalculator,
  phoneParserAndFormatter,
  randomPortGenerator,
  romanNumeralConverter,
  safelinkDecoder,
  slugifyString,
  stringEscape,
  stringObfuscator,
  svgPlaceholderGenerator,
  temperatureConverter,
  textLineTools,
  textStatistics,
  textToBinary,
  textToNatoAlphabet,
  textToUnicode,
  tokenGenerator,
  tomlToJson,
  tomlToYaml,
  ulidGenerator,
  unicodeInspector,
  urlEncoder,
  urlParser,
  userAgentParser,
  uuidGenerator,
  wifiQrCodeGenerator,
  xmlFormatter,
  xmlToJson,
  yamlToJsonConverter,
  yamlViewer,
  yamlToToml,
].flat();
