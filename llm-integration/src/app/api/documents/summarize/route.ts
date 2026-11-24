import { db } from "@/prisma/db";
import OpenAI from "openai";

const SYSTEM_PROMPT = ``



const openai = new OpenAI({ //creating instance of the openai class 
        apiKey: process.env.OPENROUTER_API_KEY,
        baseURL: "https://openrouter.ai/api/v1",
    })

export async function POST(request: Request) {

    

    const body = await request.json();
    const documentId = body.documentId;

    if (!documentId) {
        return Response.json(
            { error: "Not a valid document Id" },
            { status: 404 }
        )
    }

    const document = await db.orm.public.Document.where({
        id: documentId
    }).first();

    if (!document) {
        return Response.json(
            { error: "No document attacthed" },
            { status: 404 }
        )
    }

    const response = await openai.chat.completions.create({
        model: "openrouter/free",
        messages: [
            {
                role: "system",
                content: SYSTEM_PROMPT
            },
            {
                role: "user",
                content: document.content
            },

        ],
        response_format: {
            type: "json_object"
        }
    })

    const summarizedData = response.choices[0].message.content;

    if (!summarizedData) {
        return Response.json(
            { error: "No summaried data found" },
            { status: 404 }
        )
    }


    const parsedData = JSON.parse(summarizedData);

    return Response.json(parsedData);
}