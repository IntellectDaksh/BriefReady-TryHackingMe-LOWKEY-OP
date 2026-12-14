import { createHash, randomBytes } from "crypto";
import type { AuditResult } from "./types";

export interface ProjectRoomRecord {
  id: string;
  slug: string;
  owner_id: string | null;
  owner_token: string;
  title: string;
  discipline: string;
  raw_request: string;
  audit_json: AuditResult;
  hourly_rate: number;
  status: "draft" | "intake_sent" | "client_replied" | "locked";
  created_at: string;
  updated_at: string;
}

export interface SowSnapshotRecord {
  id: string;
  room_id: string;
  version: number;
  sow_json: AuditResult;
  content_sha256: string;
  locked_by: string | null;
  created_at: string;
}

export interface ClientSignoffRecord {
  id: string;
  room_id: string;
  snapshot_id: string | null;
  client_name: string;
  client_email: string;
  signed_hash: string;
  user_agent: string | null;
  signed_at: string;
}

export interface RoomEventRecord {
  id: string;
  room_id: string;
  event_type: "intake_submitted" | "sow_locked" | "client_signed" | "change_order_created";
  payload: Record<string, unknown>;
  created_at: string;
}

export function makeRoomSlug(): string {
  return randomBytes(5).toString("hex").slice(0, 8);
}

export function sha256Hex(payload: unknown): string {
  const canonical = typeof payload === "string" ? payload : JSON.stringify(payload);
  return createHash("sha256").update(canonical).digest("hex");
}
