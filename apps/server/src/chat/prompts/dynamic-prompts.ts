import type { RequestHint } from '@repo/shared-types/types';

export const getTemporalContextPrompt = (requestHints?: RequestHint) => {
  const currentUtc = new Date().toISOString();
  const prompt = `\n\n### Temporal Context
  The current real-world date and time (UTC) is: ${currentUtc}.
  Always use this value for any time or date-related reasoning or calculations.
  Ignore any internal or prior knowledge about the current year or date from your training data.
  When interpreting user input related to "current time", treat "${currentUtc}" as now.
  `;

  // if (requestHints) {
  //   const { city, state, country, timezone, latitude, longitude } = requestHints;
  //   prompt += `\n\n## User's Current Location Information
  // City: ${city || 'unknown'}
  // State/Province: ${state || 'unknown'}
  // Country: ${country || 'unknown'}
  // Timezone: ${timezone || 'unknown'}
  // Latitude: ${latitude || 'unknown'}
  // Longitude: ${longitude || 'unknown'}

  // IMPORTANT: Only use this information when you need to reference the user's current location details in any context.`;
  // }

  return prompt;
};
