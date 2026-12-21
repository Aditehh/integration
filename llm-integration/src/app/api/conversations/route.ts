import { db } from "@/prisma/db";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
    try {
        // 1. Authenticate user
        const supabase = await createClient();

        const { data: { user }, error } = await supabase.auth.getUser();

        if (error || !user) {
            return Response.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // 2. Parse request body
        const body = await request.json();

        // 3. Validate documentId
        if (
            typeof body.documentId !== "number" ||
            !Number.isInteger(body.documentId) ||
            body.documentId <= 0
        ) {
            return Response.json(
                { error: "Invalid documentId" },
                { status: 400 }
            );
        }

        // 4. Verify document ownership
        const document = await db.orm.public.Document
            .where({
                id: body.documentId,
                userId: user.id,
            })
            .first();

        if (!document) {
            return Response.json(
                { error: "Document not found" },
                { status: 404 }
            );
        }

        // 5. Create conversation
        const conversation = await db.orm.public.Conversation.create({
            documentId: document.id,
            userId: user.id,
        });

        return Response.json(conversation);

    } catch (error) {
        console.error("Error creating conversation:", error);

        return Response.json(
            { error: "Failed to create conversation" },
            { status: 500 }
        );
    }
}


export async function GET() {
    try {
        // 1. Authenticate user
        const supabase = await createClient();

        const { data: { user }, error } = await supabase.auth.getUser();

        if (error || !user) {
            return Response.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // 2. Fetch only this user's conversations
        const conversations = await db.orm.public.Conversation
            .where({ userId: user.id })
            .all();

        return Response.json(conversations);

    } catch (error) {
        console.error("Error fetching conversations:", error);

        return Response.json(
            { error: "Failed to fetch conversations" },
            { status: 500 }
        );
    }
}