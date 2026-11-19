import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const startTime = Date.now();
  let dbStatus = "ok";
  let dbError: string | null = null;

  try {
    // Verificación activa de consulta sobre SQLite
    await db.appSetting.findFirst({ select: { key: true } });
  } catch (e: unknown) {
    dbStatus = "error";
    dbError = e instanceof Error ? e.message : "Error al conectar con SQLite";
  }

  const memory = process.memoryUsage();
  const healthData = {
    status: dbStatus === "ok" ? "healthy" : "degraded",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    latencyMs: Date.now() - startTime,
    database: {
      status: dbStatus,
      engine: process.env.DATABASE_URL?.startsWith("mysql") ? "mysql" : "sqlite",
      error: dbError,
    },
    memory: {
      rssMb: Math.round(memory.rss / (1024 * 1024)),
      heapUsedMb: Math.round(memory.heapUsed / (1024 * 1024)),
      heapTotalMb: Math.round(memory.heapTotal / (1024 * 1024)),
    },
    version: "1.0.0",
  };

  return NextResponse.json(healthData, {
    status: dbStatus === "ok" ? 200 : 503,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
