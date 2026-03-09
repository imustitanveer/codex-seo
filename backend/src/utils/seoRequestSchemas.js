const { z } = require("zod");

const modeSchema = z.enum(["direct", "codex"]).default("direct");

const commonOptionsSchema = z
  .object({
    timeoutMs: z.number().int().positive().max(900000).optional(),
    threadId: z.string().optional(),
  })
  .passthrough();

const baseSchema = z.object({
  mode: modeSchema,
  options: commonOptionsSchema.optional().default({}),
  createJob: z.boolean().optional().default(false),
});

const urlSchema = z
  .string()
  .url()
  .refine((value) => value.startsWith("http://") || value.startsWith("https://"), {
    message: "url must include http:// or https://",
  });

const withUrlSchema = baseSchema.extend({
  url: urlSchema,
});

const sitemapGenerateSchema = baseSchema.extend({
  url: urlSchema.optional(),
  options: z
    .object({
      origin: z.string().url().optional(),
      urls: z.array(z.string()).min(1),
      timeoutMs: z.number().int().positive().max(900000).optional(),
      threadId: z.string().optional(),
    })
    .passthrough(),
});

module.exports = {
  withUrlSchema,
  sitemapGenerateSchema,
  baseSchema,
};
