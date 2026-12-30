import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel, GenerateVideosOperation } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser with large limit for handling base64 images/audio/video
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Helper to initialize GoogleGenAI safely
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set. Configure it in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 1. General Text Generation & Low Latency Endpoint
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const {
      prompt,
      model = "gemini-3.5-flash",
      systemInstruction,
      thinkingLevel,
      useSearch = false,
      useMaps = false,
    } = req.body;

    const ai = getAI();
    const config: any = {};

    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }

    if (thinkingLevel && (model.startsWith("gemini-3") || model.includes("pro"))) {
      if (thinkingLevel === "HIGH") config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      else if (thinkingLevel === "LOW") config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      else if (thinkingLevel === "MINIMAL") config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
    }

    if (useSearch) {
      config.tools = [{ googleSearch: {} }];
    } else if (useMaps) {
      config.tools = [{ googleMaps: {} }];
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config,
    });

    res.json({
      text: response.text,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata || null,
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/generate:", error);
    res.status(500).json({ error: error.message || "Failed to generate text" });
  }
});

// 2. Multi-Turn Chatbot
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const {
      messages, // Array of { role: 'user' | 'model', text: string }
      model = "gemini-3.5-flash",
      systemInstruction = "You are Structura AI, an elite construction architect, structural engineer, and site manager.",
      thinkingLevel,
      useSearch = false,
      useMaps = false,
    } = req.body;

    const ai = getAI();
    const config: any = {
      systemInstruction,
    };

    if (thinkingLevel && (model.startsWith("gemini-3") || model.includes("pro"))) {
      if (thinkingLevel === "HIGH") config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      else if (thinkingLevel === "LOW") config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      else if (thinkingLevel === "MINIMAL") config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
    }

    if (useSearch) {
      config.tools = [{ googleSearch: {} }];
    } else if (useMaps) {
      config.tools = [{ googleMaps: {} }];
    }

    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" || m.role === "model" ? "model" : "user",
      parts: [{ text: m.text }],
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config,
    });

    res.json({
      text: response.text,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata || null,
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/chat:", error);
    res.status(500).json({ error: error.message || "Failed to generate chat response" });
  }
});

// 3. Image Analysis (gemini-3.1-pro-preview with High Thinking)
app.post("/api/gemini/analyze-image", async (req, res) => {
  try {
    const {
      base64Image,
      mimeType = "image/png",
      prompt = "Analyze this construction site photo thoroughly. Identify structural elements, progress status, safety compliance (OSHA/protective gear/scaffolding), and potential defect risks.",
      thinkingLevel = "HIGH",
    } = req.body;

    const ai = getAI();
    const cleanBase64 = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        thinkingConfig: {
          thinkingLevel: thinkingLevel === "HIGH" ? ThinkingLevel.HIGH : ThinkingLevel.LOW,
        },
      },
    });

    res.json({
      text: response.text,
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/analyze-image:", error);
    res.status(500).json({ error: error.message || "Failed to analyze image" });
  }
});

// 4. Video Analysis (gemini-3.1-pro-preview)
app.post("/api/gemini/analyze-video", async (req, res) => {
  try {
    const {
      base64Video,
      mimeType = "video/mp4",
      prompt = "Examine this construction walkthrough/site footage. Provide a timestamped breakdown of key equipment, worker safety practices, structural completion stages, and notable site conditions.",
    } = req.body;

    const ai = getAI();
    const cleanBase64 = base64Video.includes(",") ? base64Video.split(",")[1] : base64Video;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        systemInstruction: "You are an expert construction video intelligence analyst. Provide clear, structured, chronological observations.",
      },
    });

    res.json({
      text: response.text,
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/analyze-video:", error);
    res.status(500).json({ error: error.message || "Failed to analyze video" });
  }
});

// 5. Audio Transcription (gemini-3.5-flash)
app.post("/api/gemini/transcribe-audio", async (req, res) => {
  try {
    const { base64Audio, mimeType = "audio/webm", prompt = "Transcribe this audio recording accurately with proper punctuation and construction terminology." } = req.body;

    const ai = getAI();
    const cleanBase64 = base64Audio.includes(",") ? base64Audio.split(",")[1] : base64Audio;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        systemInstruction: "You are an accurate audio transcriber specialized in engineering, architecture, and construction industry terminology.",
      },
    });

    res.json({
      text: response.text,
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/transcribe-audio:", error);
    res.status(500).json({ error: error.message || "Failed to transcribe audio" });
  }
});

// 6. Blueprint Takeoff & Structural Element Detection (High Thinking with gemini-3.1-pro-preview)
app.post("/api/gemini/detect-blueprint", async (req, res) => {
  try {
    const { base64Image, mimeType = "image/png" } = req.body;
    const ai = getAI();
    const cleanBase64 = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text: "Perform a comprehensive architectural takeoff. Identify the overall exterior footprint, every single room, all doors, all windows, fireplaces, and structural beams. Extract exact dimensions for EVERY item if visible on the blueprint (e.g. 14'x12', 36\" door). If dimensions are missing, estimate based on standard construction sizes but prefix with '~'.",
          },
        ],
      },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        systemInstruction: "You are an expert Chief Estimator and Architect. Perform an exhaustive takeoff of the blueprint. Return a valid JSON array.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Unique ID like 'room-1', 'door-1'" },
              label: { type: Type.STRING, description: "Name of the element (e.g. 'Master Bedroom', 'Front Door')" },
              type: {
                type: Type.STRING,
                description: "exterior, room, door, window, fireplace, beam, wall, or other",
              },
              bbox: {
                type: Type.ARRAY,
                items: { type: Type.NUMBER },
                description: "[ymin, xmin, ymax, xmax] in normalized coordinates (0-1000)",
              },
              dimensions: { type: Type.STRING, description: "Extracted or estimated dimensions" },
            },
            required: ["id", "label", "type", "bbox", "dimensions"],
          },
        },
      },
    });

    let elements = [];
    try {
      elements = JSON.parse(response.text || "[]");
    } catch (err) {
      console.warn("Failed to parse JSON response for takeoff:", response.text);
    }

    res.json({ elements, rawText: response.text });
  } catch (error: any) {
    console.error("Error in /api/gemini/detect-blueprint:", error);
    res.status(500).json({ error: error.message || "Failed to detect blueprint elements" });
  }
});

// 7. Materials List Matching
app.post("/api/gemini/process-materials", async (req, res) => {
  try {
    const { base64Data, mimeType = "image/png", elements = [] } = req.body;
    const ai = getAI();
    const cleanBase64 = base64Data.includes(",") ? base64Data.split(",")[1] : base64Data;

    const elementsJson = JSON.stringify(
      elements.map((e: any) => ({ id: e.id, label: e.label, type: e.type, dimensions: e.dimensions }))
    );

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        systemInstruction: "You are an expert construction project manager. Map materials from the document to these identified project elements based on standard construction practices.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              elementId: { type: Type.STRING },
              materials: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["elementId", "materials"],
          },
        },
      },
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            { text: `Here are the project elements: ${elementsJson}. Map the materials from the document to these elements.` },
          ],
        },
      ],
    });

    let mappings = [];
    try {
      mappings = JSON.parse(response.text || "[]");
    } catch (e) {
      console.warn("Failed to parse materials mapping JSON:", response.text);
    }

    res.json({ mappings });
  } catch (error: any) {
    console.error("Error in /api/gemini/process-materials:", error);
    res.status(500).json({ error: error.message || "Failed to process materials" });
  }
});

// 8. Image Generation (Aspect Ratio & Resolution Control: 1K, 2K, 4K, 1:1, 16:9, 9:16, 21:9, etc.)
app.post("/api/gemini/generate-image", async (req, res) => {
  try {
    const {
      prompt,
      model = "gemini-3.1-flash-image", // or "gemini-3-pro-image"
      aspectRatio = "1:1",
      imageSize = "1K", // "512px", "1K", "2K", "4K"
      useSearch = false,
    } = req.body;

    const ai = getAI();
    const config: any = {
      imageConfig: {
        aspectRatio,
        imageSize,
      },
    };

    if (useSearch && (model === "gemini-3.1-flash-image" || model === "gemini-3-pro-image")) {
      config.tools = [
        {
          googleSearch: {
            searchTypes: {
              webSearch: {},
              ...(model === "gemini-3.1-flash-image" ? { imageSearch: {} } : {}),
            },
          },
        },
      ];
    }

    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: prompt }],
      },
      config,
    });

    let imageUrl = "";
    let textDescription = "";

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      } else if (part.text) {
        textDescription += part.text + " ";
      }
    }

    if (!imageUrl) {
      return res.status(400).json({ error: "No image was returned by the model", text: textDescription });
    }

    res.json({ imageUrl, text: textDescription });
  } catch (error: any) {
    console.error("Error in /api/gemini/generate-image:", error);
    res.status(500).json({ error: error.message || "Failed to generate image" });
  }
});

// 9. Image Editing & Highlighting (gemini-3.1-flash-image)
app.post("/api/gemini/edit-image", async (req, res) => {
  try {
    const {
      base64Image,
      prompt,
      isBlueprint = false,
      editColor = "red",
      aspectRatio = "1:1",
      imageSize = "1K",
    } = req.body;

    const ai = getAI();
    const cleanBase64 = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;
    const targetColor = (editColor || "red").toUpperCase();

    let systemPrompt = `Edit this construction site image based on this request: ${prompt}.
CRITICAL: Render ALL new additions, modifications, or removed elements highlighted in a distinct ${targetColor} color to clearly emphasize the changes for the user.
Maintain realistic lighting and structural geometry.`;

    if (isBlueprint) {
      systemPrompt = `You are an expert architectural drafter. Edit this blueprint based on the request: "${prompt}".
CRITICAL: The output MUST remain a crisp technical blueprint/schematic. Maintain identical line weight style and drafting background.
Draw all modified, new, or inspected elements in vivid ${targetColor} lines to clearly mark the change.`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png",
              data: cleanBase64,
            },
          },
          { text: systemPrompt },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize,
        },
      },
    });

    let imageUrl = "";
    let text = "";
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      } else if (part.text) {
        text += part.text;
      }
    }

    res.json({ imageUrl, text });
  } catch (error: any) {
    console.error("Error in /api/gemini/edit-image:", error);
    res.status(500).json({ error: error.message || "Failed to edit image" });
  }
});

// 10. Veo Video Generation (Text-to-Video & Image-to-Video Animation)
app.post("/api/gemini/generate-video", async (req, res) => {
  try {
    const {
      prompt,
      base64Image,
      aspectRatio = "16:9", // '16:9' or '9:16'
      resolution = "720p", // '720p', '1080p', or '4k'
      model = "veo-3.1-generate-preview",
    } = req.body;

    const ai = getAI();
    const params: any = {
      model,
      prompt: prompt || "A cinematic architectural walkthrough animation showing dynamic construction and lighting",
      config: {
        numberOfVideos: 1,
        resolution,
        aspectRatio,
      },
    };

    if (base64Image) {
      const cleanBase64 = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;
      params.image = {
        imageBytes: cleanBase64,
        mimeType: "image/png",
      };
    }

    const operation = await ai.models.generateVideos(params);
    res.json({ operationName: operation.name });
  } catch (error: any) {
    console.error("Error in /api/gemini/generate-video:", error);
    res.status(500).json({ error: error.message || "Failed to start video generation" });
  }
});

// 11. Poll Video Status
app.post("/api/gemini/video-status", async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) return res.status(400).json({ error: "operationName is required" });

    const ai = getAI();
    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });
    res.json({
      done: Boolean(updated.done),
      error: updated.error || null,
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/video-status:", error);
    res.status(500).json({ error: error.message || "Failed to check video status" });
  }
});

// 12. Download Video Stream
app.post("/api/gemini/video-download", async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) return res.status(400).json({ error: "operationName is required" });

    const ai = getAI();
    const op = new GenerateVideosOperation();
    op.name = operationName;

    const updated = await ai.operations.getVideosOperation({ operation: op });
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;

    if (!uri) {
      return res.status(404).json({ error: "Video URI not found or video generation not yet completed" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const videoRes = await fetch(uri, {
      headers: { "x-goog-api-key": apiKey || "" },
    });

    if (!videoRes.ok) {
      return res.status(videoRes.status).json({ error: `Failed to fetch video stream: ${videoRes.statusText}` });
    }

    res.setHeader("Content-Type", "video/mp4");
    if (videoRes.body) {
      const reader = videoRes.body.getReader();
      const pump = async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(value);
        }
        res.end();
      };
      await pump();
    } else {
      res.end();
    }
  } catch (error: any) {
    console.error("Error in /api/gemini/video-download:", error);
    res.status(500).json({ error: error.message || "Failed to download video" });
  }
});

// Setup Vite middleware in dev or static files in production
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Structura AI server running on http://0.0.0.0:${PORT}`);
  });
}

start();
