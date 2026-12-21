import { db } from "@/prisma/db";
import { createClient } from "@/lib/supabase/server";


export async function POST(request: Request) {

    try {
        const body = await request.json();
        const supabase = await createClient();
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) {
            return Response.json(
                { error: "Unauthorized" },
                { status: 401 }
            )
        }
        const documents = await db.orm.public.Document
            .where({
                id: body.documentId,
                userId: user.id
            })
            .all();

        if (typeof body.documendId !== "number" ||
            !Number.isInteger(body.documendId ||
                body.documendId <= 0)
        ) {
            return Response.json(
                { error: "Invalid documentId" },
                { status: 400 }
            )
        }

        if (documents.length === 0) {
            return Response.json(
                { error: "Document not found" },
                { status: 404 }
            )
        }

        const conversation = await db.orm.public.Conversation.create({
            documentId: body.documentId,
            userId: user.id
        });
        return Response.json(conversation);
    } catch (error) {
        console.error("failed to get the conversation as: ", error)
        return Response.json(
            { error: "Failed to get the conversation" },
            { status: 500 }
        )

    }
}