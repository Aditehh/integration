export async function GET() {
    return Response.json({
        status: "success",
        message: "Cloudflare API route is working"
    });
}