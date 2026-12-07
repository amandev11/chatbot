import { GoogleGenAI } from "@google/genai";

export function createGeminiClient({
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_MODEL || "gemini-3.8-flash",
} = {}) {
  const trimmedKey = typeof apiKey === "string" ? apiKey.trim() : "";
  if (!trimmedKey || trimmedKey === "your_gemini_api_key_here") {
    return null;
  }

  const ai = new GoogleGenAI({ apiKey: trimmedKey });

  return {
    model,
    async generateReply({ prompt, systemInstruction, previousInteractionId }) {
      const params = {
        model,
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: {
          max_output_tokens: 600,
        },
      };

      if (previousInteractionId) {
        params.previous_interaction_id = previousInteractionId;
      }

      const interaction = await ai.interactions.create(params);
      const reply = typeof interaction?.output_text === "string"
        ? interaction.output_text.trim()
        : "";

      return {
        reply,
        interactionId: interaction?.id ?? null,
      };
    },
  };
}
