import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createAuthContext(userId = 1): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: {
      id: userId,
      openId: "test-user-features",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
  return { ctx };
}

describe("appointments router", () => {
  it("create, list and delete appointment", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id: petId } = await caller.pets.create({ name: "TerminTest", species: "Hund" });

    const { id } = await caller.appointments.create({
      petId,
      title: "Impftermin",
      appointmentDate: "2026-06-15",
      type: "impfung",
      location: "Tierarzt Dr. Test",
      reminderDaysBefore: 3,
    });

    expect(id).toBeGreaterThan(0);

    const list = await caller.appointments.listByPet({ petId });
    expect(list.length).toBeGreaterThanOrEqual(1);
    expect(list.find(a => a.id === id)?.title).toBe("Impftermin");

    // Upcoming
    const upcoming = await caller.appointments.upcoming({ daysAhead: 365 });
    expect(Array.isArray(upcoming)).toBe(true);

    // Delete
    const deleteResult = await caller.appointments.delete({ id });
    expect(deleteResult.success).toBe(true);

    await caller.pets.delete({ id: petId });
  });
});

describe("insurances router", () => {
  it("create, list and delete insurance", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id: petId } = await caller.pets.create({ name: "VersicherungTest", species: "Katze" });

    const { id } = await caller.insurances.create({
      petId,
      type: "krankenversicherung",
      provider: "Allianz Tier",
      policyNumber: "POL-12345",
      monthlyPremium: "45.90",
      startDate: "2024-01-01",
      coverage: "Vollschutz inkl. OP",
    });

    expect(id).toBeGreaterThan(0);

    const list = await caller.insurances.listByPet({ petId });
    expect(list.length).toBeGreaterThanOrEqual(1);
    expect(list.find(i => i.id === id)?.provider).toBe("Allianz Tier");

    await caller.insurances.delete({ id });
    await caller.pets.delete({ id: petId });
  });
});

describe("weightLogs router", () => {
  it("create, list and delete weight log", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id: petId } = await caller.pets.create({ name: "GewichtTest", species: "Hund" });

    const { id } = await caller.weightLogs.create({
      petId,
      weight: "8.5",
      unit: "kg",
      logDate: "2024-06-01",
    });

    expect(id).toBeGreaterThan(0);

    const list = await caller.weightLogs.listByPet({ petId });
    expect(list.length).toBeGreaterThanOrEqual(1);
    expect(list.find(w => w.id === id)?.weight).toBe("8.5");

    await caller.weightLogs.delete({ id });
    await caller.pets.delete({ id: petId });
  });
});

describe("feedingPlans router", () => {
  it("create, list and delete feeding plan", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id: petId } = await caller.pets.create({ name: "FutterTest", species: "Katze" });

    const { id } = await caller.feedingPlans.create({
      petId,
      foodName: "Royal Canin",
      foodType: "Trockenfutter",
      amount: "200g",
      frequency: "2x täglich",
      time: "08:00",
    });

    expect(id).toBeGreaterThan(0);

    const list = await caller.feedingPlans.listByPet({ petId });
    expect(list.length).toBeGreaterThanOrEqual(1);
    expect(list.find(f => f.id === id)?.foodName).toBe("Royal Canin");

    await caller.feedingPlans.delete({ id });
    await caller.pets.delete({ id: petId });
  });
});

describe("activities router", () => {
  it("create, list and delete activity", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id: petId } = await caller.pets.create({ name: "AktivTest", species: "Hund" });

    const { id } = await caller.activities.create({
      petId,
      type: "spaziergang",
      title: "Waldspaziergang",
      duration: 45,
      distance: "3.5 km",
      activityDate: "2026-05-01",
    });

    expect(id).toBeGreaterThan(0);

    const list = await caller.activities.listByPet({ petId });
    expect(list.length).toBeGreaterThanOrEqual(1);
    expect(list.find(a => a.id === id)?.title).toBe("Waldspaziergang");

    await caller.activities.delete({ id });
    await caller.pets.delete({ id: petId });
  });
});

describe("emergencyContacts router", () => {
  it("create, list and delete emergency contact", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id } = await caller.emergencyContacts.create({
      name: "Tierklinik Test",
      type: "tierklinik",
      phone: "06151-12345",
      address: "Teststr. 1",
      city: "Darmstadt",
      available24h: 1,
    });

    expect(id).toBeGreaterThan(0);

    const list = await caller.emergencyContacts.list();
    expect(list.length).toBeGreaterThanOrEqual(1);
    expect(list.find(c => c.id === id)?.name).toBe("Tierklinik Test");

    await caller.emergencyContacts.delete({ id });
  });
});
