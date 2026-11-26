import { db } from "@/prisma/db";
import "pdf-parse/worker";
import { PDFParse } from "pdf-parse";


export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = Number(searchParams.get("userId"));

        if (!Number.isInteger(userId) || userId <= 0) {
            return Response.json(
                { error: "Invalid userId" },
                { status: 400 }
            );
        }

        const documents = await db.orm.public.Document
            .where({ userId: userId })
            .orderBy((document) => document.createdAt.asc())
            .all();

        return Response.json(documents)
    } catch (error) {
        console.error("Error fetching documents", error);

        return Response.json(
            { error: "Failed to fetch docuemnts" },
            { status: 500 }
        )

    }
}

export async function POST(request: Request) {

    const body = await request.formData();

    const file = body.get("file")
    const userId = body.get("userId")

    if (!(file instanceof File)) {
        return Response.json(
            { error: "No valid file uploaded" },
            { status: 400 }
        )
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    console.log(result.text);
    await parser.destroy();
    // parser.destroy - release the parser's resources

    const document = await db.orm.public.Document.create({
        name: file.name,
        content: result.text,
        userId: Number(userId)
    })
    return Response.json(document)
}