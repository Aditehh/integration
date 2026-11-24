import { db } from "@/prisma/db";
import OpenAI from "openai";

export async function POST(request: Request) {

    const openai = new OpenAI({ //creating instance of the openai class 
        apiKey: process.env.OPENROUTER_API_KEY,
        baseURL: "https://openrouter.ai/api/v1",
    })


    const body = await request.json();

    const documentId = body.documentId;

    const document = await db.orm.public.Document.where({
        id: documentId
    }).first()

    if (!document) {
        return Response.json(
            { error: "No document available" },
            { status: 404 }
        )
    }


    const response = await openai.chat.completions.create({
        model: "openrouter/free",
        messages: [
            {
                role: "system",
                content: "Your extraction instructions..."
            },
            {
                role: "user",
                content: document.content
            }
        ]
    })

}