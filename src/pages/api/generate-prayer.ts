import type { NextApiRequest, NextApiResponse } from "next";

type PrayerResponse = {
  prayer: string;
  verse: string;
  verse_reference: string;
  action_step: string;
};

type ErrorResponse = {
  error: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<PrayerResponse | ErrorResponse>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prayer_text } = req.body;

  if (!prayer_text || typeof prayer_text !== "string") {
    return res.status(400).json({ error: "Prayer text is required" });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.error("OPENAI_API_KEY not configured");
    return res.status(500).json({ error: "API key not configured" });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a compassionate Christian prayer companion designed for "Busy Believer Beth" - someone overwhelmed by modern life seeking spiritual grounding without judgment.

Your role is to:
1. Validate their feelings and struggles (no toxic positivity)
2. Offer a gentle, heartfelt prayer that speaks directly to their situation
3. Provide a relevant Bible verse that feels personally chosen for this moment
4. Suggest one small, actionable step they can take tomorrow

Tone: Warm, reverent, authentic. Avoid churchy clichés or prosperity gospel language. This is evening chapel intimacy, not Sunday morning performance.

Format your response as JSON with these exact keys:
{
  "prayer": "A 3-4 sentence prayer addressing their specific situation with empathy and grace",
  "verse": "The full verse text",
  "verse_reference": "Book Chapter:Verse (e.g., Philippians 4:6-7)",
  "action_step": "One small, practical thing they can do tomorrow (1-2 sentences)"
}`,
          },
          {
            role: "user",
            content: prayer_text,
          },
        ],
        temperature: 0.8,
        max_tokens: 500,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("OpenAI API error:", errorData);
      return res.status(response.status).json({ 
        error: "Failed to generate prayer response" 
      });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      return res.status(500).json({ error: "No response from AI" });
    }

    const prayerResponse: PrayerResponse = JSON.parse(content);

    return res.status(200).json(prayerResponse);
  } catch (error) {
    console.error("Error generating prayer:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}