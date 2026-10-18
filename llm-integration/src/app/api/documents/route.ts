import { db } from "@/prisma/db";

export async function POST(request: Request) {
    const body = await request.json();


    const document = await db.orm.public.Document.create({
        name: body.name,
        content: body.content,
        userId: body.userId
    });

    return Response.json(document)
}