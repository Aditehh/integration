import { db } from "@/prisma/db";
import "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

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
    //file.arrayBuffer() - reads the files binary contents
    //Buffer.from() - converts those bytes into a Nodejs Buffer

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