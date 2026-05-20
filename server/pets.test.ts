import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createAuthContext(userId = 1): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: {
      id: userId,
      openId: "test-user-openid",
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

function createPublicContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: null,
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

describe("pets router", () => {
  it("list returns array for authenticated user", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.pets.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("create and delete a pet", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id } = await caller.pets.create({
      name: "TestHund",
      species: "Hund",
      breed: "Labrador",
      gender: "male",
      dateOfBirth: "2020-01-15",
    });

    expect(id).toBeGreaterThan(0);

    // Verify it exists
    const pet = await caller.pets.getById({ id });
    expect(pet).toBeDefined();
    expect(pet?.name).toBe("TestHund");
    expect(pet?.species).toBe("Hund");
    expect(pet?.breed).toBe("Labrador");

    // Delete
    const deleteResult = await caller.pets.delete({ id });
    expect(deleteResult.success).toBe(true);
  });
});

describe("vaccinations router", () => {
  it("create and list vaccinations for a pet", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a pet first
    const { id: petId } = await caller.pets.create({
      name: "ImpfTestTier",
      species: "Katze",
    });

    // Create vaccination
    const { id: vaccId } = await caller.vaccinations.create({
      petId,
      vaccineName: "Tollwut",
      vaccinationDate: "2024-06-15",
      nextDueDate: "2025-06-15",
      vetName: "Dr. Test",
    });

    expect(vaccId).toBeGreaterThan(0);

    // List
    const list = await caller.vaccinations.listByPet({ petId });
    expect(list.length).toBeGreaterThanOrEqual(1);
    const found = list.find(v => v.id === vaccId);
    expect(found?.vaccineName).toBe("Tollwut");

    // Cleanup
    await caller.vaccinations.delete({ id: vaccId });
    await caller.pets.delete({ id: petId });
  });
});

describe("forum router", () => {
  it("categories returns array", async () => {
    const { ctx } = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const categories = await caller.forum.categories();
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBeGreaterThan(0);
    expect(categories[0].name).toBeDefined();
  });

  it("create and delete a forum post", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const categories = await caller.forum.categories();
    const categoryId = categories[0].id;

    const { id: postId } = await caller.forum.createPost({
      categoryId,
      title: "Test Beitrag",
      content: "Dies ist ein Testbeitrag.",
    });

    expect(postId).toBeGreaterThan(0);

    // Get post
    const post = await caller.forum.postById({ id: postId });
    expect(post?.title).toBe("Test Beitrag");

    // Toggle like
    const likeResult = await caller.forum.toggleLike({ postId });
    expect(likeResult.liked).toBe(true);

    // Unlike
    const unlikeResult = await caller.forum.toggleLike({ postId });
    expect(unlikeResult.liked).toBe(false);

    // Add comment
    const { id: commentId } = await caller.forum.addComment({
      postId,
      content: "Test Kommentar",
    });
    expect(commentId).toBeGreaterThan(0);

    // Delete comment
    await caller.forum.deleteComment({ id: commentId });

    // Delete post
    await caller.forum.deletePost({ id: postId });
  });
});

describe("medications router", () => {
  it("create, list and delete medication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id: petId } = await caller.pets.create({ name: "MedTestTier", species: "Hund" });

    const { id: medId } = await caller.medications.create({
      petId,
      name: "Frontline",
      dosage: "1 Pipette",
      frequency: "Monatlich",
    });

    expect(medId).toBeGreaterThan(0);

    const list = await caller.medications.listByPet({ petId });
    expect(list.length).toBeGreaterThanOrEqual(1);
    expect(list.find(m => m.id === medId)?.name).toBe("Frontline");

    await caller.medications.delete({ id: medId });
    await caller.pets.delete({ id: petId });
  });
});

describe("healthNotes router", () => {
  it("create, update and delete health note", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id: petId } = await caller.pets.create({ name: "NoteTestTier", species: "Katze" });

    const { id: noteId } = await caller.healthNotes.create({
      petId,
      title: "Kontrolluntersuchung",
      content: "Alles in Ordnung",
      noteDate: "2024-03-15",
    });

    expect(noteId).toBeGreaterThan(0);

    // Update
    const updateResult = await caller.healthNotes.update({
      id: noteId,
      title: "Nachuntersuchung",
    });
    expect(updateResult.success).toBe(true);

    await caller.healthNotes.delete({ id: noteId });
    await caller.pets.delete({ id: petId });
  });
});

describe("vets router", () => {
  it("create and list vets", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id } = await caller.vets.create({
      name: "Dr. Testvet",
      clinic: "Testklinik",
      city: "Teststadt",
      phone: "0123456789",
    });

    expect(id).toBeGreaterThan(0);

    const list = await caller.vets.list();
    const found = list.find(v => v.id === id);
    expect(found?.name).toBe("Dr. Testvet");

    // Cleanup
    await caller.vets.delete({ id });
  });
});

describe("pets update", () => {
  it("update pet profile fields", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const { id } = await caller.pets.create({
      name: "UpdateTest",
      species: "Hund",
      breed: "Labrador",
    });

    const updateResult = await caller.pets.update({
      id,
      name: "UpdatedName",
      breed: "Golden Retriever",
      chipNumber: "123456789",
    });
    expect(updateResult.success).toBe(true);

    const updated = await caller.pets.getById({ id });
    expect(updated?.name).toBe("UpdatedName");
    expect(updated?.breed).toBe("Golden Retriever");
    expect(updated?.chipNumber).toBe("123456789");

    await caller.pets.delete({ id });
  });
});
