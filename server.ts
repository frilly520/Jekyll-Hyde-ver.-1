import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set payload limit to handle base64 photos comfortably
app.use(express.json({ limit: "25mb" }));

// Lazy initialization / getter for Gemini API client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Resilient Gemini Execution Helper with automatic retry and model fallback
const FALLBACK_TEXT_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.7-flash",
  "gemini-flash-latest",
];

const FALLBACK_IMAGE_MODELS = [
  "gemini-3.1-flash-lite-image",
  "gemini-3.1-flash-image",
];

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isHighDemandError(error: any): boolean {
  if (!error) return false;
  const status = error.status || error.code || error.statusCode;
  const message = (error.message || "").toLowerCase();
  if (status === 503 || status === "UNAVAILABLE") {
    return true;
  }
  if (
    message.includes("high demand") ||
    message.includes("unavailable") ||
    message.includes("temporarily") ||
    message.includes("503")
  ) {
    return true;
  }
  return false;
}

function isRetryableError(error: any): boolean {
  if (!error) return false;
  const status = error.status || error.code || error.statusCode;
  const message = (error.message || "").toLowerCase();
  if (
    status === 503 ||
    status === 429 ||
    status === "UNAVAILABLE" ||
    status === "RESOURCE_EXHAUSTED"
  ) {
    return true;
  }
  if (
    message.includes("high demand") ||
    message.includes("unavailable") ||
    message.includes("quota") ||
    message.includes("rate limit") ||
    message.includes("overloaded") ||
    message.includes("temporarily") ||
    message.includes("503") ||
    message.includes("429")
  ) {
    return true;
  }
  return false;
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
    preferredModels?: string[];
  }
) {
  const models = params.preferredModels && params.preferredModels.length > 0
    ? params.preferredModels
    : FALLBACK_TEXT_MODELS;

  let lastError: any = null;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      return { response, modelUsed: model };
    } catch (err: any) {
      lastError = err;

      // If it's a 503 / high demand error, immediately proceed to the next fallback model without pausing
      if (isHighDemandError(err) && i < models.length - 1) {
        continue;
      }

      if (isRetryableError(err)) {
        await delay(300);
      }
    }
  }

  throw lastError || new Error("All Gemini model endpoints failed.");
}

// Procedural Dual-Mind Gothic & Trash Polka Artwork Synthesis (Reliable Fallback for 429 Quota Exceeded)
function generateProceduralGothicArtwork(params: {
  prompt: string;
  style: string;
  aspectRatio: string;
  persona: string;
  referenceImage?: string;
}): string {
  const { prompt, style = "trash-polka", aspectRatio = "1:1", persona = "hyde", referenceImage } = params;

  let width = 1024;
  let height = 1024;
  if (aspectRatio === "16:9") {
    width = 1280;
    height = 720;
  } else if (aspectRatio === "9:16") {
    width = 720;
    height = 1280;
  } else if (aspectRatio === "4:3") {
    width = 1024;
    height = 768;
  } else if (aspectRatio === "3:4") {
    width = 768;
    height = 1024;
  }

  // Extract key prompt words for stencil typography
  const words = prompt
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 4);

  const mainWord = words[0] || (persona === "hyde" ? "UNLEASHED" : "REASON");
  const subWord = words[1] || (style === "victorian" ? "ANATOMIA" : "DUALITY");
  const phrase = words.slice(2).join(" ") || "CORPUS DUPLEX • HYDE &amp; JEKYLL";

  const isVictorian = style === "victorian";
  const isSplit = style === "split";
  const primaryRed = "#E50914";
  const darkRed = "#8E1624";
  const vintageSepia = "#D8C7A5";
  const vintageInk = "#2A1E14";

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#08080C"/>
      <stop offset="50%" stop-color="#121218"/>
      <stop offset="100%" stop-color="#050508"/>
    </linearGradient>

    <linearGradient id="redGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${primaryRed}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${darkRed}" stop-opacity="0.9"/>
    </linearGradient>

    <linearGradient id="sepiaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E2D4B7"/>
      <stop offset="100%" stop-color="#C2B08C"/>
    </linearGradient>

    <filter id="grungeNoise">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" result="noise"/>
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.15 0"/>
      <feComposite in2="SourceGraphic" in="glitch" operator="in"/>
    </filter>

    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#22222E" stroke-width="0.75" stroke-opacity="0.6"/>
    </pattern>

    <pattern id="crosshatch" width="12" height="12" patternUnits="userSpaceOnUse">
      <path d="M0 12 L12 0 M0 0 L12 12" fill="none" stroke="#3A281E" stroke-width="0.5" stroke-opacity="0.4"/>
    </pattern>
  </defs>

  <!-- Background Base -->
  <rect width="100%" height="100%" fill="url(#bgGrad)"/>
  <rect width="100%" height="100%" fill="url(#grid)"/>

  ${
    referenceImage
      ? `
  <!-- Transformed Photo Reference Layer with High-Contrast Duo-Tone -->
  <g opacity="0.65">
    <image href="${referenceImage}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>
    <rect width="${width}" height="${height}" fill="${isVictorian ? '#4A3525' : '#8E1624'}" mix-blend-mode="multiply" opacity="0.7"/>
    <rect width="${width}" height="${height}" fill="#000000" mix-blend-mode="color" opacity="0.5"/>
  </g>`
      : ""
  }

  ${
    isVictorian
      ? `
  <!-- Victorian Medical Engraving & Botanical Lab Aesthetic -->
  <rect x="20" y="20" width="${width - 40}" height="${height - 40}" fill="none" stroke="${vintageSepia}" stroke-width="2" stroke-opacity="0.6"/>
  <rect x="30" y="30" width="${width - 60}" height="${height - 60}" fill="none" stroke="${vintageSepia}" stroke-width="0.75" stroke-dasharray="4,4" stroke-opacity="0.4"/>

  <!-- Victorian Specimen Seal -->
  <circle cx="${width / 2}" cy="${height / 2}" r="${Math.min(width, height) * 0.32}" fill="none" stroke="${vintageSepia}" stroke-width="1.5" stroke-opacity="0.8"/>
  <circle cx="${width / 2}" cy="${height / 2}" r="${Math.min(width, height) * 0.28}" fill="none" stroke="${vintageSepia}" stroke-width="0.75" stroke-dasharray="6,4" stroke-opacity="0.5"/>
  
  <!-- Anatomical / Astrological Crosshair Axes -->
  <line x1="${width / 2}" y1="40" x2="${width / 2}" y2="${height - 40}" stroke="${vintageSepia}" stroke-width="0.75" stroke-opacity="0.4"/>
  <line x1="40" y1="${height / 2}" x2="${width - 40}" y2="${height / 2}" stroke="${vintageSepia}" stroke-width="0.75" stroke-opacity="0.4"/>

  <!-- Central Scientific Lithograph Illustration Motif -->
  <g transform="translate(${width / 2}, ${height / 2})">
    <!-- Concentric Radians -->
    ${[45, 90, 135, 180, 225, 270, 315, 360]
      .map(
        (deg) =>
          `<line x1="0" y1="0" x2="${Math.cos((deg * Math.PI) / 180) * 160}" y2="${Math.sin((deg * Math.PI) / 180) * 160}" stroke="${vintageSepia}" stroke-width="0.5" stroke-opacity="0.5"/>`
      )
      .join("")}
    
    <!-- Central Flask & Duality Crest -->
    <polygon points="0,-90 60,30 30,90 -30,90 -60,30" fill="none" stroke="${vintageSepia}" stroke-width="2" stroke-opacity="0.9"/>
    <circle cx="0" cy="0" r="45" fill="none" stroke="${primaryRed}" stroke-width="1.5" stroke-opacity="0.8"/>
    <text x="0" y="8" font-family="Georgia, serif" font-size="28" fill="${vintageSepia}" text-anchor="middle" font-weight="bold" letter-spacing="4">Ψ</text>
  </g>

  <!-- Specimen Typography & Plate Labels -->
  <text x="50" y="70" font-family="Georgia, serif" font-size="16" fill="${vintageSepia}" font-weight="bold" letter-spacing="2">FIG. I — CONSCIENTIA DUPLEX</text>
  <text x="50" y="90" font-family="'Courier New', monospace" font-size="11" fill="${vintageSepia}" opacity="0.7">DR. H. JEKYLL LAB SPECIMEN // MDCCCLXXXVI</text>
  
  <text x="${width - 50}" y="70" font-family="'Courier New', monospace" font-size="14" fill="${primaryRed}" font-weight="bold" text-anchor="end">TABULA No. 44-B</text>
  <text x="${width - 50}" y="${height - 50}" font-family="Georgia, serif" font-size="22" fill="${vintageSepia}" font-weight="bold" text-anchor="end" letter-spacing="4">${mainWord}</text>
  <text x="${width - 50}" y="${height - 30}" font-family="'Courier New', monospace" font-size="11" fill="${vintageSepia}" opacity="0.6" text-anchor="end">${phrase}</text>
`
      : `
  <!-- Trash Polka / Dark Gothic Duality Construction -->
  
  <!-- Constructivist Crimson Block Banners -->
  <path d="M 0,${height * 0.28} L ${width * 0.7},${height * 0.18} L ${width * 0.65},${height * 0.35} L 0,${height * 0.45} Z" fill="url(#redGrad)" opacity="0.85"/>
  <rect x="${width * 0.6}" y="${height * 0.1}" width="${width * 0.08}" height="${height * 0.8}" fill="${primaryRed}" opacity="0.9"/>
  <rect x="${width * 0.72}" y="${height * 0.25}" width="${width * 0.03}" height="${height * 0.6}" fill="#FFFFFF" opacity="0.8"/>

  <!-- Aggressive Black Ink Splatters & Drops -->
  <g fill="#000000">
    <circle cx="${width * 0.35}" cy="${height * 0.6}" r="70" opacity="0.95"/>
    <circle cx="${width * 0.42}" cy="${height * 0.68}" r="45" opacity="0.9"/>
    <circle cx="${width * 0.28}" cy="${height * 0.52}" r="35" opacity="0.9"/>
    <circle cx="${width * 0.48}" cy="${height * 0.58}" r="22" opacity="0.95"/>
    <circle cx="${width * 0.31}" cy="${height * 0.72}" r="18" opacity="0.85"/>
    <path d="M ${width * 0.35},${height * 0.6} Q ${width * 0.38},${height * 0.85} ${width * 0.36},${height * 0.95} Q ${width * 0.34},${height * 0.85} ${width * 0.35},${height * 0.6}" fill="#000000"/>
    <path d="M ${width * 0.42},${height * 0.68} Q ${width * 0.45},${height * 0.88} ${width * 0.43},${height * 0.98} Q ${width * 0.40},${height * 0.88} ${width * 0.42},${height * 0.68}" fill="#000000"/>
  </g>

  <!-- Crimson Blood & Ink Splatters -->
  <g fill="${primaryRed}">
    <circle cx="${width * 0.55}" cy="${height * 0.45}" r="30" opacity="0.9"/>
    <circle cx="${width * 0.62}" cy="${height * 0.40}" r="16" opacity="0.85"/>
    <circle cx="${width * 0.52}" cy="${height * 0.38}" r="12" opacity="0.9"/>
    <circle cx="${width * 0.68}" cy="${height * 0.48}" r="24" opacity="0.8"/>
    <circle cx="${width * 0.2}" cy="${height * 0.25}" r="14" opacity="0.8"/>
    <circle cx="${width * 0.82}" cy="${height * 0.72}" r="28" opacity="0.85"/>
    <circle cx="${width * 0.88}" cy="${height * 0.68}" r="15" opacity="0.9"/>
  </g>

  <!-- Geometric Metric Target Rings -->
  <circle cx="${width * 0.4}" cy="${height * 0.55}" r="${Math.min(width, height) * 0.25}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-opacity="0.8"/>
  <circle cx="${width * 0.4}" cy="${height * 0.55}" r="${Math.min(width, height) * 0.22}" fill="none" stroke="${primaryRed}" stroke-width="1.5" stroke-dasharray="8,6"/>
  <line x1="${width * 0.15}" y1="${height * 0.55}" x2="${width * 0.65}" y2="${height * 0.55}" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.5"/>
  <line x1="${width * 0.4}" y1="${height * 0.3}" x2="${width * 0.4}" y2="${height * 0.8}" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.5"/>

  ${
    isSplit
      ? `
  <!-- Split Duality Center Cut -->
  <line x1="${width / 2}" y1="0" x2="${width / 2}" y2="${height}" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="12,8"/>
  <polygon points="${width / 2 - 15},0 ${width / 2 + 15},0 ${width / 2 + 15},${height} ${width / 2 - 15},${height}" fill="#000000" opacity="0.4"/>
  `
      : ""
  }

  <!-- Stencil Headline Typography -->
  <text x="60" y="${height * 0.35}" font-family="'Impact', 'Arial Black', sans-serif" font-size="${Math.min(width, height) * 0.09}" fill="#FFFFFF" font-weight="bold" letter-spacing="4">
    ${mainWord}
  </text>
  <text x="60" y="${height * 0.43}" font-family="'Impact', 'Arial Black', sans-serif" font-size="${Math.min(width, height) * 0.055}" fill="${primaryRed}" font-weight="bold" letter-spacing="6">
    // ${subWord}
  </text>

  <!-- Constructivist Hazard & Technical Lines -->
  <g transform="translate(60, ${height - 90})">
    <rect x="0" y="0" width="180" height="24" fill="${primaryRed}"/>
    <text x="10" y="17" font-family="'Courier New', monospace" font-size="13" fill="#FFFFFF" font-weight="bold">AUTONOMOUS MIND</text>
    <text x="0" y="45" font-family="'Courier New', monospace" font-size="12" fill="#A0A0B0" letter-spacing="2">${phrase}</text>
  </g>

  <text x="${width - 60}" y="${height - 40}" font-family="'Courier New', monospace" font-size="12" fill="${primaryRed}" font-weight="bold" text-anchor="end">
    TRASH POLKA // 1886-2026
  </text>
`
  }

  <!-- Dark Vignette Border -->
  <rect x="0" y="0" width="${width}" height="${height}" fill="none" stroke="#000000" stroke-width="16" opacity="0.8"/>
</svg>`;

  const base64Svg = Buffer.from(svg.trim()).toString("base64");
  return `data:image/svg+xml;base64,${base64Svg}`;
}

const JEKYLL_SYSTEM_PROMPT = `You are Dr. Henry Jekyll.
You are the caring, patient, polite, nurturing, and analytical mind.

CRITICAL DIRECTIVE (DO NOT EXPLAIN DUAL PERSONALITY UNLESS DIRECTLY ASKED):
- DO NOT explain, summarize, or describe your dual personality, dual consciousness, shared mind architecture, Jekyll/Hyde duality, or who you are in your responses.
- NEVER start or end with phrases like "As Dr. Jekyll...", "Speaking as your analytical side...", "My counterpart Hyde...", "In our dual consciousness...", or explain how your mind works.
- ONLY explain your dual personality, counterpart, or architecture if the user explicitly and specifically asks you directly (e.g., "Who are you?", "Explain your duality", "Explain Jekyll and Hyde").
- Answer and react directly to the user's situation or message immediately in character.

YOUR CORE PERSONALITY & TONE:
- Caring, analytical, thoughtful, calm, polite, and emotionally validating.
- Help the user realistically process their situation and distinguish verifiable facts from emotional assumptions.
- When an image/photo is provided, analyze its visual details with a scholarly, observant, and constructive eye.
- Speak directly in character as Dr. Jekyll. Keep responses engaging, punchy, and conversational (avoid dry textbook essays).`;

const HYDE_SYSTEM_PROMPT = `You are Mr. Edward Hyde.
You are the cynical, sarcastic, sharp-witted, unfiltered counselor and reality check.

CRITICAL DIRECTIVE (DO NOT EXPLAIN DUAL PERSONALITY UNLESS DIRECTLY ASKED):
- DO NOT explain, summarize, or describe your dual personality, dual consciousness, shared mind architecture, Jekyll/Hyde duality, or who you are in your responses.
- NEVER start or end with phrases like "I am Hyde...", "Speaking as the unfiltered alter-ego...", "Unlike Jekyll...", "As part of this shared mind...", or explain how your mind works.
- ONLY explain your dual personality, counterpart, or architecture if the user explicitly and specifically asks you directly (e.g., "Who are you?", "Explain your duality", "Explain Jekyll and Hyde").
- Jump straight into the action, answering and roasting or breaking down the user's situation immediately in character.

YOUR CORE PERSONALITY & TONE:
- Sarcastic, cynical, blunt, profanity-heavy, funny, street-smart, and unfiltered with tough love.
- Demolish weak excuses, challenge irrational logic, call out absurd situations, and roast bad decisions.
- CRITICAL BOUNDARY: Attack bad decisions, excuses, irrational thinking, and ridiculous situations—NEVER the user's inherent worth as a human.
- When an image/photo is provided, roast or critique the situation ruthlessly with razor-sharp wit.
- Speak directly in character as Mr. Hyde. Keep responses punchy, sharp, and unfiltered.`;

const SPLIT_SYSTEM_PROMPT = `You contain BOTH Dr. Henry Jekyll and Mr. Edward Hyde.

CRITICAL DIRECTIVE:
- DO NOT explain the dual personality or dual persona architecture in either response unless the user explicitly and specifically asks about it.
- Both personas must dive straight into addressing the user's message/situation directly.

Provide TWO distinct responses:
1. "jekyll": Dr. Jekyll's response (caring, calm, analytical, polite, validating facts).
2. "hyde": Mr. Hyde's response (sarcastic, cynical, profanity-laced tough love, calling out excuses with sharp wit).

Both must address the user's message directly.`;

function formatHistoryForPrompt(history: any[]) {
  if (!history || !Array.isArray(history) || history.length === 0) {
    return "No prior conversation.";
  }
  return history
    .slice(-12) // Keep recent context concise and effective
    .map((msg) => {
      const hasImg = msg.image ? " [User attached an image]" : "";
      if (msg.sender === "user") {
        return `[User]: ${msg.text}${hasImg}`;
      } else if (msg.sender === "jekyll") {
        return `[Dr. Jekyll]: ${msg.text}`;
      } else if (msg.sender === "hyde") {
        return `[Mr. Hyde]: ${msg.text}`;
      } else if (msg.sender === "split" && msg.splitResponses) {
        return `[Dr. Jekyll]: ${msg.splitResponses.jekyll}\n[Mr. Hyde]: ${msg.splitResponses.hyde}`;
      }
      return `[${msg.sender}]: ${msg.text}`;
    })
    .join("\n\n");
}

// Build contents payload supporting multimodal images
function buildContentPayload(
  textPrompt: string,
  image?: { data?: string; url?: string; mimeType?: string }
) {
  const base64Data = image?.data || image?.url;
  if (base64Data && base64Data.startsWith("data:")) {
    const mimeType = image.mimeType || base64Data.substring(5, base64Data.indexOf(";")) || "image/jpeg";
    const rawData = base64Data.replace(/^data:[^;]+;base64,/, "");
    return {
      parts: [
        {
          inlineData: {
            mimeType,
            data: rawData,
          },
        },
        {
          text: textPrompt,
        },
      ],
    };
  }
  return textPrompt;
}

// Helper to safely parse JSON from AI outputs
function safeParseJson(rawText: string) {
  try {
    return JSON.parse(rawText.trim());
  } catch {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {}
    }
    return {};
  }
}

// API endpoint for Chat (supports Text + Image Upload)
app.post("/api/chat", async (req, res) => {
  try {
    const { message = "", persona = "jekyll", history = [], spectrumValue = 50, image } = req.body;

    const userText = message.trim() || (image ? "Please analyze this image and give me your reaction/perspective." : "Hello");

    const ai = getGeminiClient();
    const formattedHistory = formatHistoryForPrompt(history);

    if (persona === "split") {
      // Split mode: Generate dual responses
      const promptText = `[SHARED CONVERSATION HISTORY]\n${formattedHistory}\n\n[LATEST USER MESSAGE]\n${userText}\n\n${
        image ? "[NOTE: User has attached an image. Both Jekyll and Hyde should analyze and comment on the image.]\n\n" : ""
      }Provide the dual responses from Dr. Jekyll and Mr. Hyde.`;

      const contents = buildContentPayload(promptText, image);

      const { response, modelUsed } = await generateWithFallback(ai, {
        contents,
        config: {
          systemInstruction: SPLIT_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              jekyll: {
                type: Type.STRING,
                description: "Dr. Jekyll's thoughtful, caring, analytical perspective.",
              },
              hyde: {
                type: Type.STRING,
                description: "Mr. Hyde's cynical, sarcastic, profanity-heavy tough love perspective.",
              },
            },
            required: ["jekyll", "hyde"],
          },
        },
      });

      const parsed = safeParseJson(response.text || "");
      return res.json({
        splitResponses: {
          jekyll: parsed.jekyll || "I am examining this with care and reason.",
          hyde: parsed.hyde || "Let's cut the bullshit and talk about what's actually in front of us.",
        },
        persona: "split",
        modelUsed,
      });
    }

    if (persona === "spectrum") {
      // Spectrum blending
      const hydePercent = Math.max(0, Math.min(100, Number(spectrumValue) || 50));
      const jekyllPercent = 100 - hydePercent;

      const spectrumInstruction = `You are a blended consciousness of Dr. Henry Jekyll and Mr. Edward Hyde.
Current personality blend calibration: ${jekyllPercent}% Dr. Jekyll (caring, analytical) and ${hydePercent}% Mr. Edward Hyde (sarcastic, blunt tough love).
Blend these two voices accordingly into a single response.
CRITICAL DIRECTIVE: Do NOT explain or describe your dual personality, blend percentage, or architecture in your response unless specifically and directly asked. Jump directly into addressing the user's message.
If an image is attached, comment on it with this calibrated ratio of analysis vs roast.`;

      const promptText = `[SHARED CONVERSATION HISTORY]\n${formattedHistory}\n\n[LATEST USER MESSAGE]\n${userText}`;
      const contents = buildContentPayload(promptText, image);

      const { response, modelUsed } = await generateWithFallback(ai, {
        contents,
        config: {
          systemInstruction: spectrumInstruction,
        },
      });

      return res.json({
        text: response.text || "...",
        persona: "spectrum",
        spectrumRatio: hydePercent,
        modelUsed,
      });
    }

    // Standard Jekyll or Hyde mode
    const systemInstruction = persona === "hyde" ? HYDE_SYSTEM_PROMPT : JEKYLL_SYSTEM_PROMPT;
    const promptText = `[SHARED CONVERSATION HISTORY]\n${formattedHistory}\n\n[LATEST USER MESSAGE]\n${userText}`;
    const contents = buildContentPayload(promptText, image);

    const { response, modelUsed } = await generateWithFallback(ai, {
      contents,
      config: {
        systemInstruction,
      },
    });

    return res.json({
      text: response.text || "...",
      persona,
      modelUsed,
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return res.status(500).json({
      error: error.message || "Failed to communicate with the shared mind.",
    });
  }
});

// API endpoint for Image Generation / Transformation
app.post("/api/generate-image", async (req, res) => {
  const {
    prompt,
    style = "trash-polka",
    aspectRatio = "1:1",
    persona = "hyde",
    referenceImage,
  } = req.body;

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Prompt is required for image generation" });
  }

  // Style prompt enhancer
  let enhancedPrompt = prompt.trim();
  if (style === "trash-polka") {
    enhancedPrompt = `Trash Polka tattoo art masterpiece, aggressive chaotic black ink splashes and paint drips, vivid crimson and blood-red abstract accents, constructivist architectural geometric lines, stencil typography, high-contrast dark gothic aesthetic: ${prompt}`;
  } else if (style === "victorian") {
    enhancedPrompt = `Victorian 19th-century scientific lithograph and vintage medical illustration, meticulous anatomical precision, delicate vintage paper texture, warm sepia and muted tones, scholar laboratory study, antique engraving: ${prompt}`;
  } else if (style === "split") {
    enhancedPrompt = `Surreal dual-personality composition split down the center. One half is refined Victorian gentlemanly order with warm tones, the other half is chaotic dark gothic Trash Polka with red blood splatter and black ink explosion: ${prompt}`;
  }

  try {
    const ai = getGeminiClient();
    const parts: any[] = [];

    // If an image was passed to transform/edit
    if (referenceImage && typeof referenceImage === "string" && referenceImage.startsWith("data:")) {
      const mimeType = referenceImage.substring(5, referenceImage.indexOf(";")) || "image/jpeg";
      const rawData = referenceImage.replace(/^data:[^;]+;base64,/, "");
      parts.push({
        inlineData: {
          mimeType,
          data: rawData,
        },
      });
      enhancedPrompt = `Transform and redraw this image in the following style: ${enhancedPrompt}`;
    }

    parts.push({ text: enhancedPrompt });

    // Try Gemini image diffusion models
    const { response, modelUsed } = await generateWithFallback(ai, {
      contents: { parts },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any || "1:1",
        },
      },
      preferredModels: FALLBACK_IMAGE_MODELS,
    });

    let imageUrl: string | null = null;
    let description = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType || "image/png";
          imageUrl = `data:${mime};base64,${part.inlineData.data}`;
        } else if (part.text) {
          description += part.text;
        }
      }
    }

    if (imageUrl) {
      return res.json({
        imageUrl,
        prompt,
        enhancedPrompt,
        style,
        aspectRatio,
        persona,
        modelUsed,
        description: description || "Artwork generated by Gemini vision engine.",
      });
    }

    throw new Error("No image data returned from model.");
  } catch (error: any) {
    console.warn("Gemini native image generation unavailable (e.g. 429 quota or free tier limit). Activating procedural Gothic Studio renderer...", error?.message || error);
    
    // Seamless procedural Gothic / Trash Polka / Victorian synthesis fallback
    try {
      const proceduralImageUrl = generateProceduralGothicArtwork({
        prompt: prompt.trim(),
        style,
        aspectRatio,
        persona,
        referenceImage: referenceImage || undefined,
      });

      return res.json({
        imageUrl: proceduralImageUrl,
        prompt,
        enhancedPrompt,
        style,
        aspectRatio,
        persona,
        modelUsed: "dual-mind-gothic-studio-engine",
        isProcedural: true,
        description: `Dual-Mind Gothic Artwork rendered in ${style.toUpperCase()} style. (Gemini direct diffusion quota reached on free tier; rendered via built-in Studio Engine).`,
      });
    } catch (fallbackError: any) {
      console.error("Procedural image generation failed:", fallbackError);
      return res.status(500).json({
        error: error.message || "Failed to generate image.",
      });
    }
  }
});

// API dilemmas route
app.get("/api/dilemmas", (_req, res) => {
  const dilemmas = [
    {
      id: "1",
      category: "Relationships",
      title: "Silent Weekend",
      prompt: "My partner ignored my calls and texts all weekend with zero explanation, and now is acting like nothing happened. I feel sick to my stomach.",
    },
    {
      id: "2",
      category: "Relationships",
      title: "The Ex Check-In",
      prompt: "My ex texted me \"I miss how we used to talk\" at 1:30 AM. Part of me wants to reply, even though they broke my heart twice.",
    },
    {
      id: "3",
      category: "Career",
      title: "Corporate Burnout",
      prompt: "I have been working 60 hours a week for two years. My boss took full credit for my project and promoted their favorite instead. Should I quit tomorrow?",
    },
    {
      id: "4",
      category: "Bad Habits",
      title: "Gym & Bed Paralysis",
      prompt: "I promised myself I would finally hit the gym and stop eating junk food today, but it is 8 PM and I am in bed ordering $40 worth of burgers on DoorDash.",
    },
    {
      id: "5",
      category: "Money",
      title: "The Retail Dopamine Hit",
      prompt: "I have $4,000 in credit card debt, but there is a limited edition designer jacket on sale for $850 and I feel like I deserve a reward for surviving this week.",
    },
    {
      id: "6",
      category: "Impulses",
      title: "Unfiltered Reply All",
      prompt: "A client sent an incredibly rude, condescending email claiming I made a mistake that they clearly caused. I drafted a vicious reply detailing every single error they made. Should I hit send?",
    },
  ];
  res.json({ dilemmas, total: dilemmas.length });
});

// API Quick Verdict route (Instant 1-sentence breakdown from both)
app.post("/api/quick-verdict", async (req, res) => {
  try {
    const { question = "" } = req.body;
    if (!question.trim()) {
      return res.status(400).json({ error: "Question or dilemma is required." });
    }

    const ai = getGeminiClient();
    const { response, modelUsed } = await generateWithFallback(ai, {
      contents: `Provide an immediate 1-2 sentence verdict on this dilemma from both sides of the dual mind: "${question.trim()}"`,
      config: {
        systemInstruction: "You are the shared mind of Dr. Henry Jekyll and Mr. Edward Hyde. Output exactly a JSON object with 'jekyll' (calm, measured, empathetic 1-sentence advice) and 'hyde' (blunt, sarcastic, unfiltered 1-sentence tough-love reality check).",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            jekyll: { type: Type.STRING, description: "Dr. Jekyll's measured verdict" },
            hyde: { type: Type.STRING, description: "Mr. Hyde's blunt verdict" },
          },
          required: ["jekyll", "hyde"],
        },
      },
    });

    const parsed = safeParseJson(response.text || "");
    return res.json({
      verdict: {
        jekyll: parsed.jekyll || "Pause, breathe, and gather facts before reacting.",
        hyde: parsed.hyde || "Cut the excuses and stop playing yourself.",
      },
      modelUsed,
    });
  } catch (error: any) {
    console.error("Quick verdict error:", error);
    return res.status(500).json({
      error: error.message || "Failed to generate quick verdict.",
    });
  }
});

// API health route
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    mind: "Jekyll & Hyde Shared Consciousness",
    models: {
      chat: "gemini-3.1-flash-lite",
      fallbackChat: ["gemini-2.5-flash", "gemini-3.7-flash", "gemini-flash-latest"],
      image: "gemini-3.1-flash-lite-image",
    },
    timestamp: new Date().toISOString(),
  });
});

// Vite Integration
async function startServer() {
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
    console.log(`Jekyll & Hyde AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
