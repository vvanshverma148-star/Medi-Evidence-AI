import { NextRequest, NextResponse } from "next/server";
import { Groq } from "groq-sdk";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "GROQ_API_KEY missing" }, { status: 500 });
    }

    const fileName = file.name.toLowerCase();
    const arrayBuffer = await file.arrayBuffer();
    let text = "";

    if (fileName.endsWith(".docx")) {
      const mammoth = require("mammoth");
      const buffer = Buffer.from(arrayBuffer);
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      // Parse PDF using standard pdf-parse v1 API
      const pdf = require("pdf-parse");
      const buffer = Buffer.from(arrayBuffer);
      const data = await pdf(buffer);
      text = data.text;
    }

    // We take a chunk of the text to fit context window
    const contextText = text.slice(0, 8000); 

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a medical research assistant. The user has uploaded a research paper. Read the following text extracted from the PDF and provide a comprehensive summary of its key findings, methodology, and conclusion. Do NOT use markdown asterisks or hashes. Present it clearly as plain text.",
        },
        {
          role: "user",
          content: `Here is the extracted text from the paper: \n\n${contextText}`,
        },
      ],
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      temperature: 1,
      max_tokens: 1024,
      top_p: 1,
    });

    const answer = completion.choices[0]?.message?.content || "No summary generated.";

    return NextResponse.json({ answer });
  } catch (error: any) {
    console.error("PDF Parsing/Summarization Error:", error);
    return NextResponse.json(
      { error: `Failed to parse and summarize the document: ${error.message || error}` },
      { status: 500 }
    );
  }
}
