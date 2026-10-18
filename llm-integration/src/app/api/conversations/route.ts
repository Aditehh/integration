import { db } from "@/prisma/db";

export async function POST(request: Request) {
    const body = await request.json();

    const conversation = await db.orm.public.Conversation.create({
        documentId: body.documentId,
        userId: body.userId
    });

    
    return Response.json(conversation);
}