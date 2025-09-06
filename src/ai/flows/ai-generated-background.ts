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

const prompt = ai.definePrompt({
  name: 'generateBackgroundPrompt',
  input: {schema: GenerateBackgroundInputSchema},
  output: {schema: GenerateBackgroundOutputSchema},
  prompt: `Based on the mood board content: "{{moodBoardContent}}", generate a background image that visually complements the content.  The image should enhance the overall aesthetic and create a cohesive visual experience for the user. The background should not be too distracting, and should subtly reflect the overall theme.

Ensure the output is a data URI representing the generated image.`, // Ensure clear instruction for data URI output
});

const generateBackgroundFlow = ai.defineFlow(
  {
    name: 'generateBackgroundFlow',
    inputSchema: GenerateBackgroundInputSchema,
    outputSchema: GenerateBackgroundOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: input.moodBoardContent,
    });
    if (!media) {
      throw new Error('No media was generated from the prompt.');
    }
    return {backgroundImageDataUri: media.url};
  }
);
