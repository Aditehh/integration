import { db } from "@/prisma/db";

export async function POST(request: Request) {
    const body = await request.json();

   

    const message = await db.orm.public.Message.create({
        conversationId: body.conversationId,
        content: body.content,
        role: body.role,
    });

    return Response.json(message);
}