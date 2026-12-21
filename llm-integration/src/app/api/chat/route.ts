import OpenAI from "openai";
import { db } from "@/prisma/db";
import { createClient } from "@/lib/supabase/server";

const openai = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
});

export async function POST(request: Request) {
    try {
        console.log("1. Chat endpoint started");

        // 1. Authenticate the user
        const supabase = await createClient();

        const { data: { user }, error } = await supabase.auth.getUser();

        if (error || !user) {
            return Response.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // 2. Parse and validate request body
        const body = await request.json();

        if (
            typeof body.conversationId !== "number" ||
            !Number.isInteger(body.conversationId) ||
            body.conversationId <= 0
        ) {
            return Response.json(
                { error: "Invalid conversationId" },
                { status: 400 }
            );
        }

        if (
            typeof body.message !== "string" ||
            body.message.trim().length === 0
        ) {
            return Response.json(
                { error: "Invalid or empty message" },
                { status: 400 }
            );
        }

        console.log("2. Request validated");

        // 3. Fetch conversation belonging to authenticated user
        const conversation = await db.orm.public.Conversation
            .where({
                id: body.conversationId,
                userId: user.id,
            })
            .first();

        if (!conversation) {
            return Response.json(
                { error: "Conversation not found" },
                { status: 404 }
            );
        }

        console.log("3. Conversation ownership verified");

        // 4. Fetch associated document belonging to authenticated user
        const document = await db.orm.public.Document
            .where({
                id: conversation.documentId,
                userId: user.id,
            })
            .first();

        if (!document) {
            return Response.json(
                { error: "Document not found" },
                { status: 404 }
            );
        }

        console.log("4. Document ownership verified");

        // 5. Fetch previous messages
        const prevMessages = await db.orm.public.Message
            .where({ conversationId: conversation.id })
            .all();

        console.log("5. Previous messages fetched", prevMessages.length);

        // 6. Save user's message
        await db.orm.public.Message.create({
            conversationId: conversation.id,
            content: body.message.trim(),
            role: "user",
        });

        // 7. Send conversation to LLM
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
    `,
                },
                ...prevMessages.map((message) => ({
                    role: message.role as "user" | "assistant",
                    content: message.content,
                })),
                {
                    role: "user",
                    content: body.message.trim(),
                },
            ],
        });

        // 8. Extract assistant's answer
        const answer = response.choices[0].message.content;

        // 9. Save assistant's response
        await db.orm.public.Message.create({
            conversationId: conversation.id,
            content: answer ?? "",
            role: "assistant",
        });

        // 10. Return answer
        return Response.json({ answer });

    } catch (error) {
        console.error("Chat API error:", error);

        return Response.json(
            { error: "Failed to process chat request" },
            { status: 500 }
        );
    }
}