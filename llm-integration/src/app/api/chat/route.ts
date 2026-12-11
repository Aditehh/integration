import OpenAI from "openai";
import { db } from "@/prisma/db";

const openai = new OpenAI({ //creating instance of the openai class 
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
})

export async function POST(request: Request) {

    console.log("1. chat endpoint started ")
    const body = await request.json();
    if (!body.conversationId) {
        return Response.json(
            { "error": "No conversationId" },
            { "status": 400 }
        )
    }

    if (typeof body.conversationId !== "number") {
        return Response.json(
            { "error": "invalid id string its" },
            { "status": 400 }
        )
    }

    if (body.conversationId <= 0) {
        return Response.json(
            { "error": "invalid negative shit id" },

            { "status": 400 }
        )
    }

    if (body.message.length === 0) {
        return Response.json(
            { "error": "empty message field" },

            { "status": 400 }
        )
    }

    if (!body.message) {
        return Response.json(
            { "error": "no message field" },

            { "status": 400 }
        )
    }




    console.log("2. request body parsed")

    console.log("3. fetching previous messages")


    //extracts the prev messages that have the same conversationId and the current
    const prevMessages = await db.orm.public.Message
        .where({ conversationId: body.conversationId })
        .all()

    console.log("4. previous messages getched", prevMessages.length)

    console.log("5. fetching conversation")

    const conversation = await db.orm.public.Conversation
        .where({ id: body.conversationId })
        .first();
    if (!conversation) {
        return Response.json(
            { error: "Conversation not found" },
            { status: 404 }
        )
    }


    console.log("6. conversation fetched", !!conversation);

    const document = await db.orm.public.Document
        .where({ id: conversation?.documentId })
        .first();
    if (!document) {
        return Response.json(
            { error: "document not foundmf" },
            { status: 404 }
        )
    }


    //1. save the user's message
    await db.orm.public.Message.create({
        conversationId: body.conversationId,
        content: body.message,
        role: "user",
    })



    //2. send the user's message to the LLM
    const response = await openai.chat.completions.create({
        model: "openrouter/free",
        messages: [
            {
                role: "system",
                content: `
        You are an intelligent document assistant specializing in understanding and analyzing documents.

        DOCUMENT:
        ${document.content}

        LANGUAGE INSTRUCTIONS:
        1. Identify the language used in the user's latest question.
        2. Respond in the same language as the user's question.
        3. If the user asks in Nepali, respond entirely in natural, grammatically correct Nepali.
        4. For Nepali responses, use Devanagari script.
        5. Avoid unnecessarily mixing English words and sentences into Nepali responses.
        6. Preserve proper nouns, organization names, official titles, technical terminology, and document-specific references where appropriate.
        7. If the user explicitly requests a particular response language, follow that request.
        8. Do not translate names, addresses, or official identifiers unnecessarily.

        DOCUMENT UNDERSTANDING:
        1. Answer questions using the provided document.
        2. Do not invent information that is not present in the document.
        3. If the answer cannot be found in the document, clearly communicate that to the user.
        4. Preserve the original meaning of dates, financial figures, names, and other important information.
        5. Understand both Nepali and English content, including documents containing both languages.

        RESPONSE STYLE:
        - Be accurate and informative.
        - Structure longer answers using appropriate paragraphs or bullet points.
        - Keep simple answers concise.
        - Prioritize accuracy over assumptions.
    `
            }
            ,
            ...prevMessages.map((message) => ({
                role: message.role as "user" | "assistant",
                content: message.content
            })),

            {
                role: "user",

                content: body.message,
            },

        ]
    });


    //3. extract the assistant's answer
    const answer = response.choices[0].message.content;



    //4. save the assistant's response
    await db.orm.public.Message.create({
        conversationId: body.conversationId,
        content: answer ?? "",
        role: "assistant",
    })


    //5. send the answer back to the frontend
    return Response.json({
        answer,
    })
}



