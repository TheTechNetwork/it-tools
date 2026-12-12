import type { McpTool } from '@/mcp/mcp.types';
import {
  convertCelsiusToKelvin,
  convertDelisleToKelvin,
  convertFahrenheitToKelvin,
  convertKelvinToCelsius,
  convertKelvinToDelisle,
  convertKelvinToFahrenheit,
  convertKelvinToNewton,
  convertKelvinToRankine,
  convertKelvinToReaumur,
  convertKelvinToRomer,
  convertNewtonToKelvin,
  convertRankineToKelvin,
  convertReaumurToKelvin,
  convertRomerToKelvin,
} from './temperature-converter.service';

type Convert = (temperature: number) => number;

const scales: Record<string, { toKelvin: Convert; fromKelvin: Convert }> = {
  kelvin: { toKelvin: value => value, fromKelvin: value => value },
  celsius: { toKelvin: convertCelsiusToKelvin, fromKelvin: convertKelvinToCelsius },
  fahrenheit: { toKelvin: convertFahrenheitToKelvin, fromKelvin: convertKelvinToFahrenheit },
  rankine: { toKelvin: convertRankineToKelvin, fromKelvin: convertKelvinToRankine },
  delisle: { toKelvin: convertDelisleToKelvin, fromKelvin: convertKelvinToDelisle },
  newton: { toKelvin: convertNewtonToKelvin, fromKelvin: convertKelvinToNewton },
  reaumur: { toKelvin: convertReaumurToKelvin, fromKelvin: convertKelvinToReaumur },
  romer: { toKelvin: convertRomerToKelvin, fromKelvin: convertKelvinToRomer },
};

const scale = (description: string) => ({ type: 'string', description, enum: Object.keys(scales) }) as const;

export const mcpTools: McpTool[] = [
  {
    name: 'convert_temperature',
    title: 'Convert a temperature',
    description: 'Convert a temperature between Kelvin, Celsius, Fahrenheit, Rankine, Delisle, Newton, Réaumur and Rømer. Returns the number, rounded to 2 decimals.',
    keywords: ['temperature', 'celsius', 'fahrenheit', 'kelvin', 'degrees', 'convert'],
    input: {
      properties: {
        value: { type: 'number', description: 'Temperature to convert.', minimum: -1e9, maximum: 1e9 },
        from: scale('Scale of the value.'),
        to: scale('Scale to convert to.'),
      },
      required: ['value', 'from', 'to'],
    },
    run: ({ value, from, to }: { value: number; from: string; to: string }) =>
      String(Math.round(scales[to].fromKelvin(scales[from].toKelvin(value)) * 100) / 100),
  },
];
