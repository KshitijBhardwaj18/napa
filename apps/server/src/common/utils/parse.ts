import { jsonrepair } from 'jsonrepair';

export const safeParseJson = <T>(input: string): T => {
  try {
    return JSON.parse(input) as T;
  } catch {
    try {
      const repairedJson = jsonrepair(input);
      return JSON.parse(repairedJson) as T;
    } catch {
      throw new Error(`Invalid JSON: ${input}`);
    }
  }
};

export const roundTo = (value: number, precision = 2) => {
  const factor = 10 ** precision;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};
