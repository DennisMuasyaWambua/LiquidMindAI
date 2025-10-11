'use server';

/**
 * @fileOverview A proxy for fetching data from the external dashboard API.
 * This flow is used to bypass CORS issues by making requests from the server.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DashboardProxyInputSchema = z.object({
  path: z.string().describe('The API path to fetch data from (e.g., /dashboard/summary/).'),
});
export type DashboardProxyInput = z.infer<typeof DashboardProxyInputSchema>;

// Using z.any() for the output schema as the response structure varies between endpoints.
const DashboardProxyOutputSchema = z.any();
export type DashboardProxyOutput = z.infer<typeof DashboardProxyOutputSchema>;


export async function proxyDashboardRequest(input: DashboardProxyInput): Promise<DashboardProxyOutput> {
    return dashboardProxyFlow(input);
}

const dashboardProxyFlow = ai.defineFlow(
  {
    name: 'dashboardProxyFlow',
    inputSchema: DashboardProxyInputSchema,
    outputSchema: DashboardProxyOutputSchema,
  },
  async (input) => {
    try {
      const response = await fetch(`https://whatsappinventoryragbot-production.up.railway.app/api${input.path}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error('API response was not ok.', response.status, response.statusText);
        // Throw an error or return a specific error structure
        throw new Error(`API request failed with status ${response.status}`);
      }

      return await response.json();

    } catch (error) {
      console.error("Error calling external dashboard API from flow:", error);
      // Re-throw the error to be handled by the calling component
      throw error;
    }
  }
);
