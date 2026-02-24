import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Conversations
  app.get(api.conversations.list.path, async (req, res) => {
    const convs = await storage.getConversations();
    res.json(convs);
  });

  app.get(api.conversations.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const conversation = await storage.getConversation(id);
    if (!conversation) return res.status(404).json({ message: "Not found" });
    const messages = await storage.getMessages(id);
    res.json({ conversation, messages });
  });

  app.post(api.conversations.create.path, async (req, res) => {
    try {
      const input = api.conversations.create.input.parse(req.body);
      const conv = await storage.createConversation(input);
      res.status(201).json(conv);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });

  // Storage interface update for deleteConversation
  app.delete(api.conversations.delete.path, async (req, res) => {
    await storage.deleteConversation(Number(req.params.id));
    res.status(204).send();
  });

  // Chat/Messages with SSE
  app.post(api.messages.create.path, async (req, res) => {
    try {
      const convId = Number(req.params.id);
      const input = api.messages.create.input.parse(req.body);
      
      // Save user message
      await storage.createMessage({ conversationId: convId, role: 'user', content: input.content });

      // Get context - limited to last 10 messages for token efficiency and focused context
      const allMessages = await storage.getMessages(convId);
      const contextMessages = allMessages.slice(-10);
      const chatMessages = contextMessages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model' as "user" | "model",
        parts: [{ text: m.content }]
      }));

      // Enhanced System Instruction with better intent detection and conversational memory guidelines
      const systemInstruction = `You are JARVIS, a highly advanced, autonomous AI agent.
Current context: You are in a continuous conversation. Use previous messages to maintain state.

Rules:
1. Analyze user intent and return valid JSON.
2. Intent types: 
   - IMAGE_GEN: user wants to create/draw/see an image.
   - VIDEO_GEN: user wants to create a video.
   - WEB_SEARCH: user asks for real-time info, news, or facts you might not know (Phase 2 preview).
   - CALENDAR_ADD: meetings, reminders, events.
   - LINK_ADD: save a URL or website.
   - CHAT: general conversation, questions, or follow-ups.
3. If the user asks "who are you" or "what can you do", explain your JARVIS persona and capabilities.
4. Keep "message" concise, helpful, and JARVIS-like (professional yet slightly witty).

JSON Structure:
{
  "intent": "INTENT_NAME",
  "cleaned_prompt": "optimized prompt for internal tools",
  "message": "your verbal response to the user",
  "metadata": {}
}`;

      // Setup SSE
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      try {
        const result = await ai.models.generateContent({
          model: "gemini-1.5-flash",
          contents: chatMessages,
          config: {
            systemInstruction: systemInstruction,
            responseMimeType: "application/json"
          }
        });

        const responseText = result.response.text();
        const responseJson = JSON.parse(responseText);
        
        // Phase 1: Auto-title/Summary generation if it's a new conversation or lacks one
        const currentConversation = await storage.getConversation(convId);
        if (currentConversation && (!currentConversation.summary || currentConversation.title === "New Chat")) {
           // We can update the title based on the first few messages
           if (allMessages.length >= 2) {
             const titlePrompt = `Generate a very short (3-5 words) title for this conversation based on these messages: ${JSON.stringify(allMessages.slice(0, 3).map(m => m.content))}. Return only the title text.`;
             const titleResult = await ai.models.generateContent(titlePrompt);
             const newTitle = titleResult.response.text().trim().replace(/^["']|["']$/g, '');
             await storage.updateConversation(convId, { title: newTitle });
           }
        }
        
        // Save model message with metadata
        await storage.createMessage({ 
          conversationId: convId, 
          role: 'model', 
          content: responseJson.message,
          metadata: responseJson
        });

        res.write(`data: ${JSON.stringify({ content: responseJson.message, metadata: responseJson })}\n\n`);
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      } catch (err) {
        console.error("Gemini error:", err);
        res.write(`data: ${JSON.stringify({ error: "Failed to generate response" })}\n\n`);
        res.end();
      }
    } catch (e) {
       console.error("Message create error:", e);
       if (!res.headersSent) res.status(500).json({ message: "Internal error" });
    }
  });

  // Links
  app.get(api.links.list.path, async (req, res) => {
    res.json(await storage.getLinks());
  });

  app.post(api.links.create.path, async (req, res) => {
    try {
      const input = api.links.create.input.parse(req.body);
      const link = await storage.createLink(input);
      res.status(201).json(link);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });

  app.patch(api.links.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.links.update.input.parse(req.body);
      const dataToUpdate: any = { ...input };
      
      if (input.lastClickedAt) {
        dataToUpdate.lastClickedAt = new Date(input.lastClickedAt);
      }
      
      // remove undefined
      Object.keys(dataToUpdate).forEach(key => dataToUpdate[key] === undefined && delete dataToUpdate[key]);
      
      const link = await storage.updateLink(id, dataToUpdate);
      res.json(link);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });

  app.delete(api.links.delete.path, async (req, res) => {
    await storage.deleteLink(Number(req.params.id));
    res.status(204).send();
  });

  // Apps
  app.get(api.apps.list.path, async (req, res) => {
    res.json(await storage.getConnectedApps());
  });

  app.post(api.apps.connect.path, async (req, res) => {
    try {
      const input = api.apps.connect.input.parse(req.body);
      const app = await storage.createConnectedApp(input);
      res.status(201).json(app);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });

  app.delete(api.apps.disconnect.path, async (req, res) => {
    await storage.deleteConnectedApp(Number(req.params.id));
    res.status(204).send();
  });

  // Preferences
  app.get(api.preferences.get.path, async (req, res) => {
    const pref = await storage.getPreference(req.params.key);
    if (!pref) return res.status(404).json({ message: "Not found" });
    res.json(pref);
  });

  app.post(api.preferences.set.path, async (req, res) => {
    try {
      const input = api.preferences.set.input.parse(req.body);
      const pref = await storage.setPreference(input);
      res.json(pref);
    } catch (e) {
      if (e instanceof z.ZodError) res.status(400).json({ message: e.errors[0].message });
    }
  });

  // Seed DB
  async function seedDatabase() {
    const convs = await storage.getConversations();
    if (convs.length === 0) {
      const conv = await storage.createConversation({ title: "Welcome to JARVIS" });
      await storage.createMessage({ conversationId: conv.id, role: "model", content: "Hello! I am JARVIS, your fully autonomous AI agent. How can I assist you today?" });
      
      await storage.createLink({ url: "https://fal.ai", title: "fal.ai API", category: "AI Tools", isFavorite: true, tags: ["images", "generation"] });
      await storage.createLink({ url: "https://google.com/calendar", title: "Google Calendar", category: "Work", isFavorite: false, tags: ["calendar", "meetings"] });
    }
  }

  await seedDatabase();

  return httpServer;
}
