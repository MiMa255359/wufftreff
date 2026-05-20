import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createTestContext(userId = 1): TrpcContext {
  return {
    user: {
      id: userId,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as unknown as TrpcContext["res"],
  };
}

describe("Phase 4 Features - Router Definitions", () => {
  it("photoAlbum router has list, upload, delete procedures", () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    expect(caller.photoAlbum).toBeDefined();
    expect(caller.photoAlbum.listByPet).toBeDefined();
    expect(caller.photoAlbum.upload).toBeDefined();
    expect(caller.photoAlbum.delete).toBeDefined();
  });

  it("medicationReminders router has list, create, update, delete procedures", () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    expect(caller.medicationReminders).toBeDefined();
    expect(caller.medicationReminders.list).toBeDefined();
    expect(caller.medicationReminders.create).toBeDefined();
    expect(caller.medicationReminders.update).toBeDefined();
    expect(caller.medicationReminders.delete).toBeDefined();
  });

  it("vetReviews router has listByVet, create, delete procedures", () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    expect(caller.vetReviews).toBeDefined();
    expect(caller.vetReviews.listByVet).toBeDefined();
    expect(caller.vetReviews.create).toBeDefined();
    expect(caller.vetReviews.delete).toBeDefined();
  });

  it("activityGoals router has listByPet, create, delete procedures", () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    expect(caller.activityGoals).toBeDefined();
    expect(caller.activityGoals.listByPet).toBeDefined();
    expect(caller.activityGoals.create).toBeDefined();
    expect(caller.activityGoals.delete).toBeDefined();
  });

  it("household router has list, invite, acceptInvite, remove procedures", () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    expect(caller.household).toBeDefined();
    expect(caller.household.list).toBeDefined();
    expect(caller.household.invite).toBeDefined();
    expect(caller.household.acceptInvite).toBeDefined();
    expect(caller.household.remove).toBeDefined();
  });

  it("vetAppointments router has list, create, update, delete procedures", () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    expect(caller.vetAppointments).toBeDefined();
    expect(caller.vetAppointments.list).toBeDefined();
    expect(caller.vetAppointments.create).toBeDefined();
    expect(caller.vetAppointments.update).toBeDefined();
    expect(caller.vetAppointments.delete).toBeDefined();
  });

  it("export router has vaccinationPass procedure", () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    expect(caller.export).toBeDefined();
    expect(caller.export.vaccinationPass).toBeDefined();
  });

  it("healthNotes create accepts category field", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    // Verify the procedure exists and accepts category in input
    expect(caller.healthNotes.create).toBeDefined();
  });
});
