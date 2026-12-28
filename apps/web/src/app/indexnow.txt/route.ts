import { KUNCI_INDEXNOW } from "@/lib/indexnow";

export const GET = () => new Response(KUNCI_INDEXNOW, { headers: { "content-type": "text/plain; charset=utf-8" } });
