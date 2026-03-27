import { GoogleGenAI } from "@google/genai";
import { localToonify, localRemoveBackground } from './localAiService';

// Preference for Local vs Cloud AI
const USE_LOCAL_AI = true;

export async function transformImage(base64Image: string, stylePrompt: string, mimeType: string = "image/png", styleId: string = "classic-toon") {
  if (USE_LOCAL_AI) {
    console.log("Using Local AI Engine for transformation...");
    return await localToonify(base64Image, styleId);
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: stylePrompt,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Image transformation failed, falling back to local:", error);
    return await localToonify(base64Image, styleId);
  }
}

export async function removeBackground(base64Image: string, mimeType: string = "image/png") {
  if (USE_LOCAL_AI) {
    console.log("Using Local AI Engine for background removal...");
    return await localRemoveBackground(base64Image);
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1] || base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: "Remove the background from this image and return the subject on a transparent or solid white background.",
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Background removal failed");
  } catch (error) {
    console.error("Background removal failed, falling back to local:", error);
    return await localRemoveBackground(base64Image);
  }
}

export async function transformVideo(videoPrompt: string, imageBase64?: string) {
  // Video generation (Veo) is extremely heavy and cannot run locally in a browser.
  // We will provide a "Local Flipbook" simulation if no key is present.
  const apiKey = (process.env as any).API_KEY || process.env.GEMINI_API_KEY || "";
  
  if (!apiKey) {
    throw new Error("Local Video AI is not supported yet. Please use the 'Free AI Animation' (Flipbook) feature which runs locally on your frames.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: videoPrompt,
      image: imageBase64 ? {
        imageBytes: imageBase64.split(',')[1] || imageBase64,
        mimeType: 'image/png',
      } : undefined,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed - no download link received");

    const response = await fetch(downloadLink, {
      method: 'GET',
      headers: {
        'x-goog-api-key': apiKey,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 403) {
        throw new Error("API Key issue: Permission Denied (403). Please ensure your selected API key is from a Google Cloud project with billing enabled and has access to Veo.");
      }
      throw new Error(`Failed to fetch generated video: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error: any) {
    console.error("Video transformation failed:", error);
    throw error;
  }
}
