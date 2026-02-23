import { z } from 'zod';
import { insertConversationSchema, insertMessageSchema, insertLinkSchema, insertConnectedAppSchema, conversations, messages, links, connectedApps } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  conversations: {
    list: {
      method: 'GET' as const,
      path: '/api/conversations' as const,
      responses: {
        200: z.array(z.custom<typeof conversations.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/conversations/:id' as const,
      responses: {
        200: z.object({
          conversation: z.custom<typeof conversations.$inferSelect>(),
          messages: z.array(z.custom<typeof messages.$inferSelect>()),
        }),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/conversations' as const,
      input: insertConversationSchema,
      responses: {
        201: z.custom<typeof conversations.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/conversations/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  messages: {
    create: {
      method: 'POST' as const,
      path: '/api/conversations/:id/messages' as const,
      input: z.object({ content: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  links: {
    list: {
      method: 'GET' as const,
      path: '/api/links' as const,
      responses: {
        200: z.array(z.custom<typeof links.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/links' as const,
      input: insertLinkSchema,
      responses: {
        201: z.custom<typeof links.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/links/:id' as const,
      input: insertLinkSchema.partial().extend({
        clickCount: z.number().optional(),
        lastClickedAt: z.string().optional() // date string
      }),
      responses: {
        200: z.custom<typeof links.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/links/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  apps: {
    list: {
      method: 'GET' as const,
      path: '/api/apps' as const,
      responses: {
        200: z.array(z.custom<typeof connectedApps.$inferSelect>()),
      },
    },
    connect: {
      method: 'POST' as const,
      path: '/api/apps/connect' as const,
      input: insertConnectedAppSchema,
      responses: {
        201: z.custom<typeof connectedApps.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    disconnect: {
      method: 'DELETE' as const,
      path: '/api/apps/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
