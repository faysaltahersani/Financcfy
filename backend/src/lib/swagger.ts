import swaggerJsdoc from "swagger-jsdoc";
import { env } from "@/lib/env";

/**
 * Generates the OpenAPI spec from JSDoc `@openapi` blocks written directly
 * above each Route Handler (see src/app/api/customers/route.ts for the
 * pattern). Regenerated on every request to /api/openapi.json — cheap
 * (just a glob + comment parse) and always reflects the current routes,
 * no separate build step to forget to run.
 */
export function getOpenApiSpec() {
  return swaggerJsdoc({
    definition: {
      openapi: "3.0.3",
      info: {
        title: "Financcfy API",
        version: "0.1.0",
        description: "REST API backend for Financcfy — accounting/finance SaaS.",
      },
      servers: [{ url: env.APP_URL }],
      components: {
        securitySchemes: {
          cookieAuth: { type: "apiKey", in: "cookie", name: "financcfy_access" },
        },
        schemas: {
          Error: {
            type: "object",
            properties: {
              error: {
                type: "object",
                properties: {
                  code: { type: "string" },
                  message: { type: "string" },
                  details: {},
                },
              },
            },
          },
        },
      },
      security: [{ cookieAuth: [] }],
    },
    apis: ["src/app/api/**/route.ts"],
  });
}
