import { NextRequest, NextResponse } from "next/server";
import { Groq } from "groq-sdk";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing from .env.local" },
        { status: 500 }
      );
    }

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a highly capable medical research assistant. Provide evidence-based, accurate answers. Output clean plain text. Do NOT use any markdown formatting (no asterisks, no hashes, no bolding). You MUST always conclude your answer with a 'References' section containing citations to relevant medical studies or guidelines.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      temperature: 1,
      max_tokens: 1024,
      top_p: 1,
    });

    const answer = completion.choices[0]?.message?.content || "No response generated.";

    return NextResponse.json({ answer });
  } catch (error: any) {
    console.error("Chat API Error:", error);
    return NextResponse.json(
      { error: "An error occurred while communicating with the AI model." },
      { status: 500 }
    );
  }
}
