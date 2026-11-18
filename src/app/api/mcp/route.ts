import { NextResponse } from "next/server";
import { SERVICES, pick } from "@/lib/services-data";
import { SITE, waLink } from "@/lib/site-config";
import type { Lang } from "@/lib/i18n";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version",
};

const MCP_SERVER_INFO = {
  name: "enigma-producciones-mcp",
  title: "ENIGMA Producciones — Event Production & Quoter MCP",
  version: "1.0.0",
};

const MCP_PROTOCOL_VERSION = "2025-03-26";

const MCP_TOOLS = [
  {
    name: "get_services_catalog",
    description:
      "Obtiene el catálogo técnico de servicios de producción de eventos de ENIGMA Producciones en Cartagena de Indias (sonido, iluminación, efectos especiales, pantallas LED, tarimas y DJs), en español o inglés.",
    inputSchema: {
      type: "object",
      properties: {
        lang: {
          type: "string",
          enum: ["es", "en"],
          default: "es",
          description: "Idioma del catálogo devuelto (es o en).",
        },
        slug: {
          type: "string",
          enum: ["sonido", "iluminacion", "efectos", "pantallas", "tarimas", "dj"],
          description: "Slug opcional para consultar un servicio específico.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_company_contact_info",
    description:
      "Obtiene la información institucional, ubicación, cobertura geográfica, enlaces de cotización, WhatsApp y perfiles oficiales de ENIGMA Producciones.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
];

function buildServicesPayload(lang: Lang, slug?: string) {
  const list = slug ? SERVICES.filter((s) => s.slug === slug) : SERVICES;
  return list.map((s) => ({
    slug: s.slug,
    url: `https://enigmaproducciones.com/servicios/${s.slug}`,
    name: pick(s.name, lang),
    tagline: pick(s.tagline, lang),
    description: pick(s.short, lang),
    features: s.features.map((f) => pick(f, lang)),
    equipment: s.equipment.map((eq) => ({
      name: pick(eq.name, lang),
      description: pick(eq.desc, lang),
      specs: lang === "es" ? eq.specs.es : eq.specs.en,
    })),
  }));
}

function buildCompanyInfoPayload() {
  return {
    name: SITE.name,
    city: SITE.city,
    country: SITE.country,
    website: "https://enigmaproducciones.com",
    quoterUrl: "https://enigmaproducciones.com/cotizador",
    aboutUrl: "https://enigmaproducciones.com/nosotros",
    contactUrl: "https://enigmaproducciones.com/contacto",
    phones: [SITE.phone, SITE.phoneSecondary],
    whatsappUrl: waLink("¡Hola ENIGMA! Quiero cotizar un evento."),
    email: SITE.email,
    instagram: SITE.instagramUrl,
    areaServed: ["Cartagena de Indias", "Barú", "Islas del Rosario", "Barranquilla", "Región Caribe"],
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      ...MCP_SERVER_INFO,
      protocolVersion: MCP_PROTOCOL_VERSION,
      endpoint: "https://enigmaproducciones.com/api/mcp",
      documentationUrl: "https://enigmaproducciones.com/llms.txt",
      capabilities: {
        tools: { listChanged: false },
        resources: { subscribe: false, listChanged: false },
        prompts: { listChanged: false },
      },
      tools: MCP_TOOLS,
    },
    { status: 200, headers: CORS_HEADERS }
  );
}

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

function rpcResult(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, result },
    { status: 200, headers: CORS_HEADERS }
  );
}

function rpcError(id: string | number | null | undefined, code: number, message: string, status = 200) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, error: { code, message } },
    { status, headers: CORS_HEADERS }
  );
}

export async function POST(request: Request) {
  let body: JsonRpcRequest;
  try {
    body = (await request.json()) as JsonRpcRequest;
  } catch {
    return rpcError(null, -32700, "Parse error: invalid JSON", 400);
  }

  const { id, method, params } = body;

  switch (method) {
    case "initialize":
      return rpcResult(id, {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: MCP_SERVER_INFO,
      });

    case "notifications/initialized":
      return new NextResponse(null, { status: 202, headers: CORS_HEADERS });

    case "ping":
      return rpcResult(id, {});

    case "tools/list":
      return rpcResult(id, { tools: MCP_TOOLS });

    case "resources/list":
      return rpcResult(id, {
        resources: [
          {
            uri: "https://enigmaproducciones.com/llms.txt",
            name: "ENIGMA Producciones llms.txt",
            mimeType: "text/plain",
          },
        ],
      });

    case "prompts/list":
      return rpcResult(id, { prompts: [] });

    case "tools/call": {
      const toolName = typeof params?.name === "string" ? params.name : "";
      const args =
        params?.arguments && typeof params.arguments === "object"
          ? (params.arguments as Record<string, unknown>)
          : {};

      if (toolName === "get_services_catalog") {
        const lang: Lang = args.lang === "en" ? "en" : "es";
        const slug = typeof args.slug === "string" ? args.slug : undefined;
        const payload = buildServicesPayload(lang, slug);
        return rpcResult(id, {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
          isError: false,
        });
      }

      if (toolName === "get_company_contact_info") {
        const payload = buildCompanyInfoPayload();
        return rpcResult(id, {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
          isError: false,
        });
      }

      return rpcError(id, -32602, `Unknown tool: ${toolName}`);
    }

    default:
      return rpcError(id, -32601, `Method not found: ${String(method)}`);
  }
}
