'use server';

/**
 * @fileOverview An AI agent that suggests moods, images, or quotes based on the text entered by the user.
 *
 * - moodAutoSuggest - A function that handles the mood suggestion process.
 * - MoodAutoSuggestInput - The input type for the moodAutoSuggest function.
 * - MoodAutoSuggestOutput - The return type for the moodAutoSuggest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MoodAutoSuggestInputSchema = z.object({
  text: z
    .string()
    .describe('The text from the user that the AI will use to determine moods, images, or quotes.'),
});
export type MoodAutoSuggestInput = z.infer<typeof MoodAutoSuggestInputSchema>;

const MoodAutoSuggestOutputSchema = z.object({
  moods: z.array(z.string()).describe('An array of suggested moods based on the text.'),
  images: z.array(z.string()).describe('An array of image URLs based on the text.'),
  quotes: z.array(z.string()).describe('An array of relevant quotes based on the text.'),
});
export type MoodAutoSuggestOutput = z.infer<typeof MoodAutoSuggestOutputSchema>;

export async function moodAutoSuggest(input: MoodAutoSuggestInput): Promise<MoodAutoSuggestOutput> {
  return moodAutoSuggestFlow(input);
}

const prompt = ai.definePrompt({
  name: 'moodAutoSuggestPrompt',
  input: {schema: MoodAutoSuggestInputSchema},
  output: {schema: MoodAutoSuggestOutputSchema},
  prompt: `Based on the following text: """{{{text}}}""", please provide:

- A list of suggested moods that reflect the content of the text.
- A list of image URLs that are relevant to the text.
- A list of inspiring or relevant quotes related to the text.

Please format your response as a JSON object with 'moods', 'images', and 'quotes' keys, each containing an array of strings.`,
});

const moodAutoSuggestFlow = ai.defineFlow(
  {
    name: 'moodAutoSuggestFlow',
    inputSchema: MoodAutoSuggestInputSchema,
    outputSchema: MoodAutoSuggestOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
