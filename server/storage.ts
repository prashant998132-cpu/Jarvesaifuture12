import { db } from "./db";
import {
  conversations, messages, links, connectedApps, userPreferences,
  type InsertConversation, type InsertMessage, type InsertLink, type InsertConnectedApp, type InsertUserPreference,
  type Conversation, type Message, type Link, type ConnectedApp, type UserPreference
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Conversations
  getConversations(): Promise<Conversation[]>;
  getConversation(id: number): Promise<Conversation | undefined>;
  createConversation(data: InsertConversation): Promise<Conversation>;
  deleteConversation(id: number): Promise<void>;
  
  // Messages
  getMessages(conversationId: number): Promise<Message[]>;
  createMessage(data: InsertMessage): Promise<Message>;

  // Links
  getLinks(): Promise<Link[]>;
  getLink(id: number): Promise<Link | undefined>;
  createLink(data: InsertLink): Promise<Link>;
  updateLink(id: number, data: Partial<InsertLink> & { clickCount?: number, lastClickedAt?: Date }): Promise<Link>;
  deleteLink(id: number): Promise<void>;

  // Apps
  getConnectedApps(): Promise<ConnectedApp[]>;
  createConnectedApp(data: InsertConnectedApp): Promise<ConnectedApp>;
  deleteConnectedApp(id: number): Promise<void>;

  // Preferences
  getPreference(key: string): Promise<UserPreference | undefined>;
  setPreference(data: InsertUserPreference): Promise<UserPreference>;
}

export class DatabaseStorage implements IStorage {
  async getConversations() {
    return await db.select().from(conversations).orderBy(desc(conversations.createdAt));
  }
  
  async getConversation(id: number) {
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conv;
  }
  
  async createConversation(data: InsertConversation) {
    const [conv] = await db.insert(conversations).values({
      ...data,
      summary: (data as any).summary || null
    }).returning();
    return conv;
  }
  
  async updateConversation(id: number, data: Partial<InsertConversation>) {
    const [conv] = await db.update(conversations).set(data).where(eq(conversations.id, id)).returning();
    return conv;
  }

  async deleteConversation(id: number) {
    await db.delete(messages).where(eq(messages.conversationId, id));
    await db.delete(conversations).where(eq(conversations.id, id));
  }

  async getMessages(conversationId: number) {
    return await db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  }

  async createMessage(data: InsertMessage) {
    const [msg] = await db.insert(messages).values(data).returning();
    return msg;
  }

  async getLinks() {
    return await db.select().from(links).orderBy(desc(links.createdAt));
  }

  async getLink(id: number) {
    const [link] = await db.select().from(links).where(eq(links.id, id));
    return link;
  }

  async createLink(data: InsertLink) {
    const [link] = await db.insert(links).values(data).returning();
    return link;
  }

  async updateLink(id: number, data: Partial<InsertLink> & { clickCount?: number, lastClickedAt?: Date }) {
    const [link] = await db.update(links).set(data).where(eq(links.id, id)).returning();
    return link;
  }

  async deleteLink(id: number) {
    await db.delete(links).where(eq(links.id, id));
  }

  async getConnectedApps() {
    return await db.select().from(connectedApps).orderBy(desc(connectedApps.connectedAt));
  }

  async createConnectedApp(data: InsertConnectedApp) {
    const [app] = await db.insert(connectedApps).values(data).returning();
    return app;
  }

  async deleteConnectedApp(id: number) {
    await db.delete(connectedApps).where(eq(connectedApps.id, id));
  }

  async getPreference(key: string) {
    const [pref] = await db.select().from(userPreferences).where(eq(userPreferences.key, key));
    return pref;
  }

  async setPreference(data: InsertUserPreference) {
    const [pref] = await db.insert(userPreferences)
      .values(data)
      .onConflictDoUpdate({
        target: userPreferences.key,
        set: { value: data.value, updatedAt: new Date() }
      })
      .returning();
    return pref;
  }
}

export const storage = new DatabaseStorage();
