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
    console.error("OPENAI_API_KEY is not set");
    return res.status(500).json({ 
      error: "OpenAI API key is not configured. Please add OPENAI_API_KEY to your environment variables in Softgen settings (top-right icon → Environment tab)." 
    });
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
            content: `You are a compassionate Christian prayer companion. When a user shares their struggles, respond with:
1. A personalized prayer (2-3 sentences) that validates their feelings and asks for God's guidance
2. A relevant Bible verse with reference
3. A small, actionable step they can take today

Be warm, non-judgmental, and focus on grace over guilt. Address the specific emotions and situations they mention.

Format your response as JSON:
{
  "prayer": "...",
  "verse_reference": "...",
  "verse": "...",
  "action_step": "..."
}`
          },
          {
            role: "user",
            content: prayer_text
          }
        ],
        temperature: 0.8,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("OpenAI API error:", errorData);
      return res.status(response.status).json({ 
        error: `OpenAI API error: ${errorData.error?.message || response.statusText}` 
      });
    }

    const data = await response.json();
    const messageContent = data.choices[0]?.message?.content;

    if (!messageContent) {
      return res.status(500).json({ error: "No response from OpenAI" });
    }

    const prayerResponse = JSON.parse(messageContent);

    return res.status(200).json(prayerResponse);
  } catch (error) {
    console.error("Error generating prayer:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Internal server error" 
    });
  }
}