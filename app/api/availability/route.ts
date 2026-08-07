import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const debug = {
    keyExists: !!key,
    keyLength: key?.length ?? 0,
    keyPrefix: key ? key.slice(0, 12) : null,
    urlExists: !!url,
    url: url ?? null,
  };

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from("availability").select("*").limit(1);

    return NextResponse.json({
      debug,
      queryError: error ? error.message : null,
      dataSample: data,
    });
  } catch (e: any) {
    return NextResponse.json({ debug, exception: e?.message });
  }
}
