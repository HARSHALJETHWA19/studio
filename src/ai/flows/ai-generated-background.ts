'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating AI-powered background themes based on the mood or content of a user's mood board.
 *
 * - generateBackground - A function that generates a background image based on the mood board's content.
 * - GenerateBackgroundInput - The input type for the generateBackground function, including mood board content.
 * - GenerateBackgroundOutput - The return type for the generateBackground function, providing the generated image data URI.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBackgroundInputSchema = z.object({
  moodBoardContent: z
    .string()
    .describe(
      'A description of the mood board content, including text, themes, and any associated emotions.'
    ),
});
export type GenerateBackgroundInput = z.infer<typeof GenerateBackgroundInputSchema>;

const GenerateBackgroundOutputSchema = z.object({
  backgroundImageDataUri: z
    .string()
    .describe(
      'The generated background image as a data URI (e.g., data:image/png;base64,...)'
    ),
});
export type GenerateBackgroundOutput = z.infer<typeof GenerateBackgroundOutputSchema>;

export async function generateBackground(
  input: GenerateBackgroundInput
): Promise<GenerateBackgroundOutput> {
  return generateBackgroundFlow(input);
}

const generateBackgroundFlow = ai.defineFlow(
  {
    name: 'generateBackgroundFlow',
    inputSchema: GenerateBackgroundInputSchema,
    outputSchema: GenerateBackgroundOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `Generate a background image that visually complements the following content: "${input.moodBoardContent}". The image should be aesthetically pleasing but not distracting.`,
    });
    if (!media) {
      throw new Error('No media was generated from the prompt.');
    }
    return {backgroundImageDataUri: media.url};
  }
);
