// src/ai/flows/thematic-clustering.ts
'use server';

/**
 * @fileOverview A flow for clustering elements on a mood board into thematic groups.
 *
 * - thematicClustering - A function that clusters mood board elements into thematic groups.
 * - ThematicClusteringInput - The input type for the thematicClustering function.
 * - ThematicClusteringOutput - The return type for the thematicClustering function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ThematicClusteringInputSchema = z.object({
  elements: z.array(
    z.string().describe('A mood board element (text, image description, etc.).')
  ).describe('The elements to cluster thematically.'),
});
export type ThematicClusteringInput = z.infer<typeof ThematicClusteringInputSchema>;

const ThematicClusteringOutputSchema = z.object({
  clusters: z.array(
    z.object({
      theme: z.string().describe('The theme of the cluster.'),
      elements: z.array(
        z.string().describe('The mood board elements belonging to this theme.')
      ).describe('The mood board elements belonging to this theme.'),
    }).describe('A cluster of mood board elements based on a common theme.')
  ).describe('The thematic clusters of the mood board elements.'),
});
export type ThematicClusteringOutput = z.infer<typeof ThematicClusteringOutputSchema>;

export async function thematicClustering(input: ThematicClusteringInput): Promise<ThematicClusteringOutput> {
  return thematicClusteringFlow(input);
}

const prompt = ai.definePrompt({
  name: 'thematicClusteringPrompt',
  input: {schema: ThematicClusteringInputSchema},
  output: {schema: ThematicClusteringOutputSchema},
  prompt: `You are an AI assistant that clusters mood board elements into thematic groups.

Given the following mood board elements, identify common themes and group the elements accordingly.

Elements:
{{#each elements}}- {{{this}}}
{{/each}}

Return the clusters in a JSON format.

Example:
{
  "clusters": [
    {
      "theme": "Nature",
      "elements": [
        "Image of a forest",
        "Quote about trees",
        "Text about the color green"
      ]
    },
    {
      "theme": "Technology",
      "elements": [
        "Image of a circuit board",
        "Quote about AI",
        "Text about the future"
      ]
    }
  ]
}`,
});

const thematicClusteringFlow = ai.defineFlow(
  {
    name: 'thematicClusteringFlow',
    inputSchema: ThematicClusteringInputSchema,
    outputSchema: ThematicClusteringOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
