
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFreshAnimeList } from '@/lib/data-service';
import imagemin from 'imagemin';
import imageminWebp from 'imagemin-webp';

export const FindAnimeInputSchema = z.string();
export type FindAnimeInput = z.infer<typeof FindAnimeInputSchema>;

export const FindAnimeOutputSchema = z.object({
    titles: z.array(z.string()).describe('An array of exact anime titles from the list that match the user\'s query.'),
    generatedBanner: z.string().optional().describe('A data URI of a newly generated banner image that visually represents the user\'s original query. Should be in 16:9 aspect ratio.'),
});
export type FindAnimeOutput = z.infer<typeof FindAnimeOutputSchema>;

const findAnimeFlow = ai.defineFlow(
    {
        name: 'findAnimeFlow',
        inputSchema: FindAnimeInputSchema,
        outputSchema: FindAnimeOutputSchema,
    },
    async (query) => {
        const allAnime = await getFreshAnimeList();
        const animeTitles = allAnime.map(a => a.title);

        const [findTitlesResult, generateImageResult] = await Promise.all([
             // Task 1: Find matching titles
            ai.generate({
                model: 'googleai/gemini-1.5-pro-latest',
                prompt: `From the following list of anime titles, identify which ones are the best match for the user's query. Return only the titles that are highly relevant.

                User Query: "${query}"

                Available Anime Titles:
                ${animeTitles.join('\n')}
                `,
                output: {
                    schema: z.object({
                        titles: z.array(z.string()),
                    })
                },
                config: { temperature: 0.1 }
            }),
            // Task 2: Generate a banner image
            ai.generate({
                model: 'googleai/imagen-4.0-fast-generate-001',
                prompt: `Generate a visually stunning and artistic 16:9 banner image that captures the essence of this anime-related query: "${query}". Do not include any text in the image.`,
            })
        ]);
        
        let compressedBanner = null;
        if (generateImageResult.media?.url) {
            try {
                // The base64 string from the data URI
                const base64Image = generateImageResult.media.url.split(';base64,').pop();
                if (base64Image) {
                    const imageBuffer = Buffer.from(base64Image, 'base64');
                    // Compress the image to WebP format for better performance
                    const compressedBuffer = await imagemin.buffer(imageBuffer, {
                        plugins: [
                            imageminWebp({quality: 75})
                        ]
                    });
                    compressedBanner = `data:image/webp;base64,${compressedBuffer.toString('base64')}`;
                }
            } catch (error) {
                console.error("Failed to compress generated image:", error);
                // Fallback to the original image if compression fails
                compressedBanner = generateImageResult.media.url;
            }
        }

        return {
            titles: findTitlesResult.output?.titles || [],
            generatedBanner: compressedBanner
        };
    }
);

export async function findAnime(query: FindAnimeInput): Promise<FindAnimeOutput> {
    return findAnimeFlow(query);
}
