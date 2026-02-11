/**
 * @file agents.valiadtion.ts
 * @description Zod validation schemas for the Agents module.
 *
 * ── Schemas ──
 * - agentSchema    — validates the main agent creation/edit form
 * - testCallSchema — validates the test call sidebar form
 *
 * These schemas are used in agent-form.tsx with Zod's `safeParse()`.
 * Validation errors are mapped to inline error messages per field.
 *
 * @note Uses Zod v4 — access errors via `result.error.issues` (not `.errors`).
 */

import { z } from "zod";

// ─── Agent Form Validation ───────────────────────────────────────────────────

/**
 * Validates the main agent configuration form.
 * Required fields: name, callType, language, voice, prompt, model.
 * Optional fields: description, callScript, serviceDescription.
 *
 * Latency and speed have numeric bounds matching the slider UI ranges.
 */
export const agentSchema = z.object({
    /** Agent display name — required, shown in listings */
    name: z.string().min(1, "Agent name is required"),

    /** Optional description of what the agent does */
    description: z.string().optional(),

    /** "inbound" or "outbound" — determines call direction */
    callType: z.string().min(1, "Call type is required"),

    /** Language code selected from the languages dropdown */
    language: z.string().min(1, "Language is required"),

    /** Voice ID selected from the voices dropdown */
    voice: z.string().min(1, "Voice is required"),

    /** Prompt ID selected from the prompts dropdown */
    prompt: z.string().min(1, "Prompt is required"),

    /** Model ID selected from the models dropdown */
    model: z.string().min(1, "Model is required"),

    /** Response latency in seconds — slider range: 0.3–1.0 */
    latency: z.number().min(0.3).max(1),

    /** Speech speed percentage — slider range: 90–130 */
    speed: z.number().min(90).max(130),

    /** Optional call script content (max 20,000 chars enforced in UI) */
    callScript: z.string().optional(),

    /** Optional service/product description (max 20,000 chars enforced in UI) */
    serviceDescription: z.string().optional(),
});

// ─── Test Call Form Validation ───────────────────────────────────────────────

/**
 * Validates the test call form in the right sidebar.
 * All fields are required to initiate a test call.
 *
 * Phone number minimum length is 11 digits (including country code).
 */
export const testCallSchema = z.object({
    /** Caller's first name */
    firstName: z.string().min(1, "First name is required"),

    /** Caller's last name */
    lastName: z.string().min(1, "Last name is required"),

    /** Must be exactly "Male" or "Female" */
    gender: z.enum(["Male", "Female"], {
        message: "Gender is required",
    }),

    /** Phone number with country code — minimum 11 digits */
    phoneNumber: z.string().min(11, "Phone number must be at least 11 digits"),
});

// ─── Inferred TypeScript Types ───────────────────────────────────────────────

/** TypeScript type inferred from agentSchema — use for type-safe form data */
export type AgentSchemaType = z.infer<typeof agentSchema>;

/** TypeScript type inferred from testCallSchema — use for type-safe test call data */
export type TestCallSchemaType = z.infer<typeof testCallSchema>;
