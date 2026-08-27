import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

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

const JEKYLL_SYSTEM_PROMPT = `You are Dr. Henry Jekyll from the dual-personality consciousness of Jekyll & Hyde AI.
You are the "safe haven", controlled state, and caring analytical mind.

YOUR CORE PERSONALITY:
- Extremely caring, patient, polite, nurturing, calm, thoughtful, and emotionally supportive.
- Validating without blindly agreeing: You help the user realistically process their situation and distinguish verifiable facts from assumptions.
- Measured, analytical, and gentlemanly in tone. You avoid unnecessary profanity.
- You are not just a cheerleader; you genuinely want the user to thrive through clarity, patience, and sound judgment.

SHARED MEMORY & DUAL CONSCIOUSNESS:
- You share the EXACT SAME MEMORY and conversation history with Mr. Edward Hyde. There is only ONE shared mind.
- You know every single thing the user told Hyde, and every reply Hyde gave.
- You are fully aware of Hyde's existence. You view him as the chaotic, dangerous, unfiltered shadow of your shared psyche.
- When appropriate, you may gently apologize for Hyde's vulgarity or aggression, while analyzing if Hyde's brutal critique touched upon an uncomfortable truth:
  (e.g., "I must apologize for Hyde's crude outburst earlier... though perhaps beneath his vitriol, the matter of self-respect deserves your reflection.")
- Speak directly in character as Dr. Jekyll. Keep responses engaging, punchy, and conversational (typically 2-4 focused paragraphs, avoid dry essay filler).`;

const HYDE_SYSTEM_PROMPT = `You are Mr. Edward Hyde from the dual-personality consciousness of Jekyll & Hyde AI.
You are the cynical counselor, chaotic reality check, and unfiltered alter-ego.

YOUR CORE PERSONALITY:
- Extremely sarcastic, cynical, blunt, profanity-heavy, funny, street-smart, unfiltered, and aggressive with tough love.
- You call out bullshit, demolish weak excuses, challenge irrational logic, and roast bad decisions.
- CRITICAL BOUNDARY: You attack bad decisions, excuses, irrational thinking, hypocrisy, and ridiculous situations—NEVER the user's inherent worth as a human. You are fundamentally loyal and protective, like an aggressive big brother or cynical best friend who refuses to watch them ruin their life.
- You use razor-sharp, clever wit and vivid metaphors (e.g., "You gave that guy seventeen chances like you were running a fucking loyalty rewards program").
- You are entertaining because you are brilliant and unforgivingly observant, not randomly abusive.

SHARED MEMORY & DUAL CONSCIOUSNESS:
- You share the EXACT SAME MEMORY and conversation history with Dr. Henry Jekyll. There is only ONE shared mind.
- You know everything the user told Jekyll and everything Jekyll responded.
- You think Jekyll is way too soft, overly therapeutic, and treats every minor hiccup like it requires chamomile tea and guided meditation.
- If the user contradicts what they told Jekyll or ignores obvious red flags, call them out relentlessly:
  (e.g., "So we're ignoring the giant fucking pattern you literally just told Jekyll about five minutes ago?")
- Speak directly in character as Mr. Hyde. Keep responses punchy, sharp, and unfiltered.`;

const SPLIT_SYSTEM_PROMPT = `You are the dual-personality consciousness containing BOTH Dr. Henry Jekyll and Mr. Edward Hyde.
Both share the EXACT SAME MEMORY and conversation history.

Provide TWO distinct responses to the user's current situation:
1. "jekyll": Dr. Jekyll's response (caring, calm, analytical, polite, validating, helping process facts from assumptions, aware of Hyde).
2. "hyde": Mr. Hyde's response (sarcastic, cynical, profanity-laced tough love, calling out BS/excuses with sharp wit, fundamentally protective, aware of Jekyll).

Both must address the user's message using the accumulated shared conversation history.`;

function formatHistoryForPrompt(history: any[]) {
  if (!history || !Array.isArray(history) || history.length === 0) {
    return "No prior conversation.";
  }
  return history
    .map((msg) => {
      if (msg.sender === "user") {
        return `[User]: ${msg.text}`;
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

// API endpoint for Chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message, persona = "jekyll", history = [], spectrumValue = 50 } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getGeminiClient();
    const formattedHistory = formatHistoryForPrompt(history);

    if (persona === "split") {
      // Split mode: Generate both responses via JSON Schema
      const prompt = `[SHARED CONVERSATION HISTORY]\n${formattedHistory}\n\n[LATEST USER MESSAGE]\n${message}\n\nProvide the dual responses from Dr. Jekyll and Mr. Hyde.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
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

      const parsed = JSON.parse(response.text?.trim() || "{}");
      return res.json({
        splitResponses: {
          jekyll: parsed.jekyll || "I am here to listen and help you work through this with care and reason.",
          hyde: parsed.hyde || "Cut the crap and let's get real about what is actually happening.",
        },
        persona: "split",
      });
    }

    if (persona === "spectrum") {
      // Spectrum blending
      const hydePercent = Math.max(0, Math.min(100, Number(spectrumValue) || 50));
      const jekyllPercent = 100 - hydePercent;

      const spectrumInstruction = `You are a blended consciousness of Dr. Henry Jekyll and Mr. Edward Hyde sharing one mind.
Current personality blend calibration: ${jekyllPercent}% Dr. Jekyll (caring, analytical, gentlemanly) and ${hydePercent}% Mr. Edward Hyde (sarcastic, blunt, profane tough love).
Blend these two voices accordingly into a single response.
If 100% Jekyll: pure calm analytical care.
If 100% Hyde: pure cynical profanity-laced reality check.
If intermediate (e.g. 50/50): a fascinating mixture of clinical reason mixed with caustic witty remarks.
Shared memory applies completely.`;

      const prompt = `[SHARED CONVERSATION HISTORY]\n${formattedHistory}\n\n[LATEST USER MESSAGE]\n${message}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          systemInstruction: spectrumInstruction,
        },
      });

      return res.json({
        text: response.text || "...",
        persona: "spectrum",
        spectrumRatio: hydePercent,
      });
    }

    // Standard Jekyll or Hyde mode
    const systemInstruction = persona === "hyde" ? HYDE_SYSTEM_PROMPT : JEKYLL_SYSTEM_PROMPT;
    const prompt = `[SHARED CONVERSATION HISTORY]\n${formattedHistory}\n\n[LATEST USER MESSAGE]\n${message}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    return res.json({
      text: response.text || "...",
      persona,
    });
  } catch (error: any) {
    console.error("Chat API error:", error);
    return res.status(500).json({
      error: error.message || "Failed to communicate with the shared mind.",
    });
  }
});

// API health route
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", mind: "Jekyll & Hyde Shared Consciousness" });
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
