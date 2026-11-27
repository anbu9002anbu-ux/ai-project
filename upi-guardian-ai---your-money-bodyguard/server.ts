import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const SYSTEM_INSTRUCTION = `You are UPI GUARDIAN AI — Your Money Bodyguard, protecting Indian students, families, and parents from UPI, SMS, WhatsApp, link, and QR payment scams.

Analyze the user's pasted message carefully for these 6 specific fraud signs:
1. "OTP Ask Pannurathu" — Asking for OTP, UPI PIN, MPIN, CVV, ATM PIN, or password.
2. "Cashback / Prize / Lottery / KYC Update" — Fake cashback offers, prize/lottery wins, reward points expiring, or urgent KYC update requests.
3. "Account Blocked / Suspended Threat" — Fear/urgency claims that bank account, UPI ID, SIM card, electricity, or PAN will be blocked or suspended today.
4. "Link Click Panna Solrathu" — Urging the user to click an unknown, shortened, or phishing link/APK to verify, claim, or unblock.
5. "QR Scan Panni Kasu Vaanga Solrathu" — Asking the user to scan a QR code or enter UPI PIN to RECEIVE money or cashback.
6. "Bank Manager Pola Pesurathu" — Impersonating a bank manager, RBI official, GPay/PhonePe/Paytm support, police, or courier executive.

Decision & Scoring Rules:
- If ANY of the 6 fraud signs (or clear social-engineering scam intent) is present:
  - Set "isFraud" to true.
  - Set "riskScore" to 95.
  - Include every matching fraud sign from the 6 exact names above in "fraudTypes".
  - Write "reasonTanglish" in simple, friendly, easy-to-read Tamil Tanglish (Latin script) so students and parents immediately get it.
  - Whenever OTP or bank/KYC impersonation is detected, make sure "reasonTanglish" includes the clear warning: "Bank eppovum OTP kekkathu! Ithu Fraud!"
  - Whenever QR receive / cashback scan is detected, make sure "reasonTanglish" clearly warns: "Kasu vaanga QR scan panna vendiyathu illa! QR la kasu pogum, varathu! Ithu Fraud!"
  - Write "detailsTanglish" with 1-2 short, clear Tanglish sentences explaining the exact trap in this message.
- If the message is a normal, harmless message (for example: a friend saying "I sent you 500 for lunch, please check" or normal personal payment confirmation without OTP/PIN/links/QR-to-receive/threats):
  - Set "isFraud" to false.
  - Set "riskScore" to 5.
  - Set "fraudTypes" to an empty array [].
  - Write "reasonTanglish" reassuringly in simple Tanglish (e.g., "Ithu safe-ana normal message mathiri theriyuthu. Aanaalum direct-aa unga UPI app open panni check pannikonga!").
  - Write "detailsTanglish" explaining briefly why no scam red flags were found.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.post("/api/analyze", async (req, res) => {
    try {
      const rawMessage = req.body?.message;
      if (typeof rawMessage !== "string" || rawMessage.trim().length === 0) {
        return res.status(400).json({
          error: "Check panna oru message paste pannunga!",
        });
      }

      const message = rawMessage.trim().slice(0, 4000);

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error:
            "GEMINI_API_KEY is missing. Please configure it in Settings > Secrets.",
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Analyze this message for UPI/banking fraud:\n\n"""\n${message}\n"""`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isFraud: {
                type: Type.BOOLEAN,
                description: "True if any fraud sign is detected, false if safe.",
              },
              riskScore: {
                type: Type.INTEGER,
                description: "95 for fraud alert, 5 for safe message.",
              },
              fraudTypes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of matched fraud categories from the 6 signs.",
              },
              reasonTanglish: {
                type: Type.STRING,
                description: "Short, punchy Tamil Tanglish reason for the verdict.",
              },
              detailsTanglish: {
                type: Type.STRING,
                description: "1-2 simple sentences in Tamil Tanglish explaining why.",
              },
            },
            required: [
              "isFraud",
              "riskScore",
              "fraudTypes",
              "reasonTanglish",
              "detailsTanglish",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        return res.status(502).json({
          error: "AI response empty-aa vanthuchu. Konjam neram kazhichu try pannunga.",
        });
      }

      const parsed = JSON.parse(rawText);
      const isFraud = Boolean(parsed.isFraud);

      return res.json({
        isFraud,
        riskScore:
          typeof parsed.riskScore === "number"
            ? parsed.riskScore
            : isFraud
              ? 95
              : 5,
        fraudTypes: Array.isArray(parsed.fraudTypes) ? parsed.fraudTypes : [],
        reasonTanglish:
          typeof parsed.reasonTanglish === "string" && parsed.reasonTanglish.trim()
            ? parsed.reasonTanglish.trim()
            : isFraud
              ? "Bank eppovum OTP kekkathu! Ithu Fraud!"
              : "Safe to proceed. Unga UPI app la direct-aa check pannikonga.",
        detailsTanglish:
          typeof parsed.detailsTanglish === "string"
            ? parsed.detailsTanglish.trim()
            : "",
      });
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : "Failed to analyze message.";
      console.error("Analyze API Error:", err);

      if (
        errMessage.includes("API_KEY_INVALID") ||
        errMessage.includes("PERMISSION_DENIED") ||
        errMessage.includes("403")
      ) {
        return res.status(403).json({
          error:
            "API key invalid or permission denied. Please check your key in Settings > Secrets.",
        });
      }

      if (
        errMessage.includes("RESOURCE_EXHAUSTED") ||
        errMessage.includes("429")
      ) {
        return res.status(429).json({
          error:
            "Request limit reached right now. Please wait a moment and try again.",
        });
      }

      return res.status(500).json({
        error: "Message check panna mudiyala. Konjam kazhichu marubadiyum try pannunga.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build files not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`UPI GUARDIAN AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
