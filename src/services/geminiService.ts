export interface ChatMessage {
  role: 'user' | 'model' | 'assistant';
  text: string;
}

export interface GroundingChunk {
  web?: { uri: string; title: string };
  maps?: { title: string; placeId?: string };
}

export interface GroundingMetadata {
  webSearchQueries?: string[];
  groundingChunks?: GroundingChunk[];
}

export interface ChatResponse {
  text: string;
  groundingMetadata?: GroundingMetadata | null;
}

export interface BlueprintElement {
  id: string;
  label: string;
  type: 'exterior' | 'room' | 'door' | 'window' | 'fireplace' | 'beam' | 'wall' | 'other';
  bbox: [number, number, number, number];
  dimensions: string;
}

// 1. Analyze Construction Photo (gemini-3.1-pro-preview with High Thinking)
export async function analyzeConstructionImage(
  base64Image: string,
  prompt: string,
  thinkingLevel: 'HIGH' | 'LOW' = 'HIGH'
): Promise<string> {
  const res = await fetch('/api/gemini/analyze-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Image, prompt, thinkingLevel }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Image analysis failed: ${res.statusText}`);
  }
  const data = await res.json();
  return data.text;
}

// 2. Comprehensive Blueprint Takeoff (gemini-3.1-pro-preview High Thinking)
export async function detectBlueprintElements(base64Image: string): Promise<BlueprintElement[]> {
  const res = await fetch('/api/gemini/detect-blueprint', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Image }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Blueprint detection failed: ${res.statusText}`);
  }
  const data = await res.json();
  return data.elements || [];
}

// 3. Process Materials List Document
export async function processMaterialsList(
  base64Data: string,
  mimeType: string,
  elements: any[]
): Promise<{ elementId: string; materials: string[] }[]> {
  const res = await fetch('/api/gemini/process-materials', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Data, mimeType, elements }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Materials mapping failed: ${res.statusText}`);
  }
  const data = await res.json();
  return data.mappings || [];
}

// 4. Room Dimensions Extraction
export async function getRoomDimensions(
  base64Image: string,
  roomLabel: string,
  bbox: number[]
): Promise<string> {
  const prompt = `Extract the exact dimensions for the room labeled '${roomLabel}' at normalized bbox [${bbox.join(', ')}]. Provide the result in a standard format like '12'-6" x 15'-0"'. Be extremely precise.`;
  const res = await fetch('/api/gemini/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      model: 'gemini-3.1-pro-preview',
      thinkingLevel: 'HIGH',
      systemInstruction: 'You are a precise architectural dimension extractor.',
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Dimension query failed: ${res.statusText}`);
  }
  const data = await res.json();
  return data.text;
}

// 5. Edit Construction Site or Blueprint with Highlight Lines
export async function editConstructionImage(
  base64Image: string,
  editPrompt: string,
  isBlueprint: boolean = false,
  editColor: string = 'red',
  aspectRatio: string = '1:1',
  imageSize: string = '1K'
): Promise<{ imageUrl: string; analysis?: string }> {
  const res = await fetch('/api/gemini/edit-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      base64Image,
      prompt: editPrompt,
      isBlueprint,
      editColor,
      aspectRatio,
      imageSize,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Image edit failed: ${res.statusText}`);
  }
  const data = await res.json();
  return {
    imageUrl: data.imageUrl,
    analysis: data.text,
  };
}

// 6. High-Quality Image Generation (gemini-3-pro-image or gemini-3.1-flash-image)
export async function generateStudioImage(
  prompt: string,
  model: 'gemini-3-pro-image' | 'gemini-3.1-flash-image' = 'gemini-3-pro-image',
  aspectRatio: string = '1:1',
  imageSize: '1K' | '2K' | '4K' | '512px' = '1K',
  useSearch: boolean = false
): Promise<{ imageUrl: string; text?: string }> {
  const res = await fetch('/api/gemini/generate-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      model,
      aspectRatio,
      imageSize,
      useSearch,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Image generation failed: ${res.statusText}`);
  }
  return await res.json();
}

// 7. Video Content Understanding & Analysis (gemini-3.1-pro-preview)
export async function analyzeVideoContent(
  base64Video: string,
  mimeType: string = 'video/mp4',
  prompt: string
): Promise<string> {
  const res = await fetch('/api/gemini/analyze-video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Video, mimeType, prompt }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Video analysis failed: ${res.statusText}`);
  }
  const data = await res.json();
  return data.text;
}

// 8. Audio Transcription (gemini-3.5-flash)
export async function transcribeAudio(
  base64Audio: string,
  mimeType: string = 'audio/webm',
  prompt?: string
): Promise<string> {
  const res = await fetch('/api/gemini/transcribe-audio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base64Audio, mimeType, prompt }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Audio transcription failed: ${res.statusText}`);
  }
  const data = await res.json();
  return data.text;
}

// 9. Multi-Turn Chat with Models, Roles & Search/Maps Grounding
export async function sendChatMessage(
  messages: ChatMessage[],
  options: {
    model?: 'gemini-3.1-pro-preview' | 'gemini-3.5-flash' | 'gemini-3.1-flash-lite';
    systemInstruction?: string;
    thinkingLevel?: 'HIGH' | 'LOW' | 'MINIMAL';
    useSearch?: boolean;
    useMaps?: boolean;
  } = {}
): Promise<ChatResponse> {
  const res = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      model: options.model || 'gemini-3.5-flash',
      systemInstruction: options.systemInstruction,
      thinkingLevel: options.thinkingLevel,
      useSearch: options.useSearch || false,
      useMaps: options.useMaps || false,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Chat request failed: ${res.statusText}`);
  }
  return await res.json();
}

// 10. Veo Video Generation & Polling (Text-to-Video & Image-to-Video)
export async function generateVeoVideo(
  prompt: string,
  options: {
    base64Image?: string;
    aspectRatio?: '16:9' | '9:16';
    resolution?: '720p' | '1080p' | '4k';
    onStatusUpdate?: (status: string) => void;
  } = {}
): Promise<string> {
  const { onStatusUpdate } = options;
  onStatusUpdate?.('Initializing Veo video generation pipeline...');

  // Start Generation
  const startRes = await fetch('/api/gemini/generate-video', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      base64Image: options.base64Image,
      aspectRatio: options.aspectRatio || '16:9',
      resolution: options.resolution || '720p',
    }),
  });

  if (!startRes.ok) {
    const err = await startRes.json().catch(() => ({}));
    throw new Error(err.error || `Failed to start video generation: ${startRes.statusText}`);
  }

  const { operationName } = await startRes.json();
  if (!operationName) {
    throw new Error('No operation identifier received for video generation');
  }

  // Poll Operation
  let attempts = 0;
  const maxAttempts = 60; // 5 minutes max
  while (attempts < maxAttempts) {
    attempts++;
    onStatusUpdate?.(`Rendering video frames with Veo AI... (Poll cycle ${attempts})`);
    await new Promise((r) => setTimeout(r, 5000));

    const pollRes = await fetch('/api/gemini/video-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operationName }),
    });

    if (!pollRes.ok) {
      continue;
    }

    const pollData = await pollRes.json();
    if (pollData.error) {
      throw new Error(`Video generation failed: ${JSON.stringify(pollData.error)}`);
    }

    if (pollData.done) {
      onStatusUpdate?.('Downloading completed high-definition video stream...');
      const downloadRes = await fetch('/api/gemini/video-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operationName }),
      });

      if (!downloadRes.ok) {
        throw new Error(`Failed to stream generated video: ${downloadRes.statusText}`);
      }

      const blob = await downloadRes.blob();
      return URL.createObjectURL(blob);
    }
  }

  throw new Error('Video generation timed out. Please try again with a shorter prompt.');
}
