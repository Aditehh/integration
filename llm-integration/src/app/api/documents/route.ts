import { db } from "@/prisma/db";
import "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import { createClient } from "@/lib/supabase/server";


// export async function GET(request: Request) {

//     try {
//         const supabase = await createClient();
//         const { data: { user }, error } = await supabase.auth.getUser();

//         if (error || !user) {
//             return Response.json(
//                 { error: "Unauthorized" },
//                 { status: 401 }
//             )
//         }
//         // const { searchParams } = new URL(request.url);
//         // const userId = String(searchParams.get("userId"));

//         // if (!String(userId) || userId.length <= 0) {
//         //     return Response.json(
//         //         { error: "Invalid userId" },
//         //         { status: 400 }
//         //     );
//         // }

//         const documents = await db.orm.public.Document
//             .where({ userId: user.id })
//             .orderBy((document) => document.createdAt.asc())
//             .all();

//         return Response.json(documents)

//     } catch (error) {
//         console.error("Error fetching documents", error);

//         return Response.json(
//             { error: "Failed to fetch docuemnts" },
//             { status: 500 }
//         )

//     }
// }

// export async function POST(request: Request) {

//     try {
//         const body = await request.formData();

//         const file = body.get("file")
//         // const userId = body.get("userId")

//         const supabase = await createClient();
//         const { data: { user }, error } = await supabase.auth.getUser();

//         if (error || !user) {
//             return Response.json(
//                 { error: "Unauthorized" },
//                 { status: 401 }
//             )
//         }

//         if (!(file instanceof File)) {
//             return Response.json(
//                 { error: "No valid file uploaded" },
//                 { status: 400 }
//             )
//         }

//         const buffer = Buffer.from(await file.arrayBuffer());

//         const parser = new PDFParse({ data: buffer });
//         const result = await parser.getText();
//         console.log(result.text);
//         await parser.destroy();
//         // parser.destroy - release the parser's resources

//         const document = await db.orm.public.Document.create({
//             name: file.name,
//             content: result.text,
//             userId: user.id,
//         })
//         return Response.json(document)
//     } catch (error) {
//         console.error("Error uploading documents", error);

//         return Response.json(
//             { error: "Failed to upload docuemnts" },
//             { status: 500 }
//         )

//     }
// }


// TALA BHAKO IS TEMPORARY TO TEST THE CLOUDFLARE OPENNEXT ADAPTATION
// export async function GET() {
//     console.log("DOCUMENTS GET HANDLER REACHED");
//     console.log("Prisma loaded:", !!db);

//     return Response.json({
//         status: "success",
//         route: "documents"
//     });
// }

export async function GET() {
    console.log("DOCUMENTS GET HANDLER REACHED");

    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const documents = await db.orm.public.Document
            .where({ userId: user.id })
            .orderBy((document) => document.createdAt.asc())
            .all();

        console.log("Documents fetched:", documents.length);

        return Response.json(documents);
    } catch (error) {
        console.error("DATABASE QUERY FAILED:", error);

        return Response.json({
            error: "Database query failed",
            details: error instanceof Error ? error.message : String(error)
        }, { status: 500 });
    }
}