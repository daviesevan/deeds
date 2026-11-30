import { toNextJsHandler } from "@deeds/auth";
import { auth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);
