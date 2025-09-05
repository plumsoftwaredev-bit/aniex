
import {genkit, GenerationCommonConfig} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import { AlwaysOnSampler, Dotprompt, GenkitMetric, Key, Telemetry, TraceStore } from '@genkit-ai/core';

// This is a server-only file.
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';


let geminiApiKey: string | undefined = undefined;

// This function is called ONCE when the server starts.
// It fetches the API key from Firestore and stores it in memory.
const initializeApiKey = async () => {
    if (geminiApiKey) return geminiApiKey;

    try {
        const docRef = doc(db, 'config', 'apiKeys');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data()?.gemini) {
            console.log("Gemini API Key loaded from Firestore.");
            geminiApiKey = docSnap.data().gemini;
        } else {
            console.log("No Gemini API Key found in Firestore. AI features will be disabled.");
            geminiApiKey = undefined;
        }
    } catch (error) {
        console.error("Failed to fetch Gemini API Key from Firestore:", error);
        geminiApiKey = undefined;
    }
    return geminiApiKey;
};

// We call this immediately to start the key fetching process.
// The `await` happens within the plugin configuration.
const apiKeyPromise = initializeApiKey();


export const ai = genkit({
  plugins: [
    googleAI({ 
        // The API key can be a string or a promise that resolves to a string.
        // This gracefully handles the async fetch from Firestore.
        apiKey: apiKeyPromise 
    }),
  ],
  // Log all traces to the local file system.
  traceStore: {
    type: 'file',
    options: {
      path: '.genkit-traces'
    }
  },
  // Use a simple file-based trace store for local development.
  // For production, you would use a cloud-based trace store.
  // OpenTelemetry is used to export metrics to a compatible backend.
  telemetry: {
    instrumentation: {
      type: 'openTelemetry',
      options: {
        // Here you would configure your OpenTelemetry exporter (e.g., to Google Cloud Trace)
      }
    },
    sampler: new AlwaysOnSampler(),
  },
  // Define a default model for convenience
  model: 'googleai/gemini-1.5-flash-latest',
  // You can define default generation config as well
  // generationConfig: {
  //   temperature: 0.7,
  // },
  // Set to true to disable telemetry and tracing.
  // Useful for production environments where you don't want to log every request.
  // developerMode: false,
});

    