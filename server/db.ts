import { eq, and, desc, asc, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  pets, InsertPet,
  vets, InsertVet,
  vaccinations, InsertVaccination,
  medications, InsertMedication,
  healthNotes, InsertHealthNote,
  forumCategories,
  forumPosts, InsertForumPost,
  forumComments, InsertForumComment,
  forumLikes,
  appointments, InsertAppointment,
  insurances, InsertInsurance,
  weightLogs, InsertWeightLog,
  feedingPlans, InsertFeedingPlan,
  emergencyContacts, InsertEmergencyContact,
  activities, InsertActivity,
  petPhotos, InsertPetPhoto,
  medicationReminders, InsertMedicationReminder,
  vetReviews, InsertVetReview,
  activityGoals, InsertActivityGoal,
  householdMembers, InsertHouseholdMember,
  vetAppointmentRequests, InsertVetAppointmentRequest,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USER ====================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }
    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }
    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ==================== PETS ====================

export async function getUserPets(userId: number) {
  const db = await getDb();
  if (!db) return [];
  // Own pets
  const ownPets = await db.select().from(pets).where(eq(pets.userId, userId)).orderBy(desc(pets.createdAt));
  // Shared pets from households where user is accepted member
  const memberships = await db.select().from(householdMembers)
    .where(and(eq(householdMembers.memberId, userId), eq(householdMembers.status, "accepted")));
  if (memberships.length === 0) return ownPets;
  const ownerIds = memberships.map(m => m.ownerId);
  const sharedPets = await db.select().from(pets).where(inArray(pets.userId, ownerIds)).orderBy(desc(pets.createdAt));
  // Mark shared pets and avoid duplicates
  const ownIds = new Set(ownPets.map(p => p.id));
  const uniqueShared = sharedPets.filter(p => !ownIds.has(p.id)).map(p => ({ ...p, shared: true }));
  return [...ownPets, ...uniqueShared];
}

export async function getPetById(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(pets).where(and(eq(pets.id, petId), eq(pets.userId, userId))).limit(1);
  return result[0];
}

export async function createPet(data: InsertPet) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(pets).values(data);
  return result[0].insertId;
}

export async function updatePet(petId: number, userId: number, data: Partial<InsertPet>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(pets).set(data).where(and(eq(pets.id, petId), eq(pets.userId, userId)));
}

export async function deletePet(petId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(pets).where(and(eq(pets.id, petId), eq(pets.userId, userId)));
}

// ==================== VETS ====================

export async function getUserVets(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vets).where(eq(vets.userId, userId)).orderBy(asc(vets.name));
}

export async function createVet(data: InsertVet) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(vets).values(data);
  return result[0].insertId;
}

export async function updateVet(vetId: number, userId: number, data: Partial<InsertVet>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(vets).set(data).where(and(eq(vets.id, vetId), eq(vets.userId, userId)));
}

export async function deleteVet(vetId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(vets).where(and(eq(vets.id, vetId), eq(vets.userId, userId)));
}

// ==================== VACCINATIONS ====================

export async function getPetVaccinations(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vaccinations).where(and(eq(vaccinations.petId, petId), eq(vaccinations.userId, userId))).orderBy(desc(vaccinations.vaccinationDate));
}

export async function createVaccination(data: InsertVaccination) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(vaccinations).values(data);
  return result[0].insertId;
}

export async function updateVaccination(id: number, userId: number, data: Partial<InsertVaccination>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(vaccinations).set(data).where(and(eq(vaccinations.id, id), eq(vaccinations.userId, userId)));
}

export async function deleteVaccination(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(vaccinations).where(and(eq(vaccinations.id, id), eq(vaccinations.userId, userId)));
}

export async function getUpcomingVaccinations(userId: number, daysAhead: number = 30) {
  const db = await getDb();
  if (!db) return [];
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysAhead);
  const futureDateStr = futureDate.toISOString().split('T')[0];
  return db.select().from(vaccinations)
    .where(and(
      eq(vaccinations.userId, userId),
      sql`${vaccinations.nextDueDate} IS NOT NULL AND ${vaccinations.nextDueDate} <= ${futureDateStr}`
    ))
    .orderBy(asc(vaccinations.nextDueDate));
}

// ==================== MEDICATIONS ====================

export async function getPetMedications(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(medications).where(and(eq(medications.petId, petId), eq(medications.userId, userId))).orderBy(desc(medications.createdAt));
}

export async function createMedication(data: InsertMedication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(medications).values(data);
  return result[0].insertId;
}

export async function updateMedication(id: number, userId: number, data: Partial<InsertMedication>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(medications).set(data).where(and(eq(medications.id, id), eq(medications.userId, userId)));
}

export async function deleteMedication(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(medications).where(and(eq(medications.id, id), eq(medications.userId, userId)));
}

// ==================== HEALTH NOTES ====================

export async function getPetHealthNotes(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(healthNotes).where(and(eq(healthNotes.petId, petId), eq(healthNotes.userId, userId))).orderBy(desc(healthNotes.noteDate));
}

export async function createHealthNote(data: InsertHealthNote) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(healthNotes).values(data);
  return result[0].insertId;
}

export async function updateHealthNote(id: number, userId: number, data: Partial<InsertHealthNote>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(healthNotes).set(data).where(and(eq(healthNotes.id, id), eq(healthNotes.userId, userId)));
}

export async function deleteHealthNote(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(healthNotes).where(and(eq(healthNotes.id, id), eq(healthNotes.userId, userId)));
}

// ==================== FORUM ====================

export async function getForumCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(forumCategories).orderBy(asc(forumCategories.sortOrder));
}

export async function getForumPosts(categoryId?: number, limit: number = 20, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];
  const query = categoryId
    ? db.select().from(forumPosts).where(eq(forumPosts.categoryId, categoryId))
    : db.select().from(forumPosts);
  return query.orderBy(desc(forumPosts.createdAt)).limit(limit).offset(offset);
}

export async function getForumPostById(postId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(forumPosts).where(eq(forumPosts.id, postId)).limit(1);
  return result[0];
}

export async function createForumPost(data: InsertForumPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(forumPosts).values(data);
  return result[0].insertId;
}

export async function deleteForumPost(postId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(forumComments).where(eq(forumComments.postId, postId));
  await db.delete(forumLikes).where(eq(forumLikes.postId, postId));
  await db.delete(forumPosts).where(and(eq(forumPosts.id, postId), eq(forumPosts.userId, userId)));
}

export async function getPostComments(postId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(forumComments).where(eq(forumComments.postId, postId)).orderBy(asc(forumComments.createdAt));
}

export async function createComment(data: InsertForumComment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(forumComments).values(data);
  // Update comment count
  await db.update(forumPosts).set({ commentsCount: sql`commentsCount + 1` }).where(eq(forumPosts.id, data.postId));
  return result[0].insertId;
}

export async function deleteComment(commentId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const comment = await db.select().from(forumComments).where(and(eq(forumComments.id, commentId), eq(forumComments.userId, userId))).limit(1);
  if (comment[0]) {
    await db.delete(forumComments).where(eq(forumComments.id, commentId));
    await db.update(forumPosts).set({ commentsCount: sql`GREATEST(commentsCount - 1, 0)` }).where(eq(forumPosts.id, comment[0].postId));
  }
}

export async function toggleLike(postId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(forumLikes).where(and(eq(forumLikes.postId, postId), eq(forumLikes.userId, userId))).limit(1);
  if (existing[0]) {
    await db.delete(forumLikes).where(eq(forumLikes.id, existing[0].id));
    await db.update(forumPosts).set({ likesCount: sql`GREATEST(likesCount - 1, 0)` }).where(eq(forumPosts.id, postId));
    return false;
  } else {
    await db.insert(forumLikes).values({ postId, userId });
    await db.update(forumPosts).set({ likesCount: sql`likesCount + 1` }).where(eq(forumPosts.id, postId));
    return true;
  }
}

export async function getUserLikes(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(forumLikes).where(eq(forumLikes.userId, userId));
}

export async function getPostAuthor(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.id, userId)).limit(1);
  return result[0];
}

// ==================== APPOINTMENTS ====================

export async function getUserAppointments(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(appointments).where(eq(appointments.userId, userId)).orderBy(asc(appointments.appointmentDate));
}

export async function getPetAppointments(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(appointments).where(and(eq(appointments.petId, petId), eq(appointments.userId, userId))).orderBy(asc(appointments.appointmentDate));
}

export async function getUpcomingAppointments(userId: number, daysAhead: number = 30) {
  const db = await getDb();
  if (!db) return [];
  const today = new Date().toISOString().split("T")[0];
  const futureDate = new Date(Date.now() + daysAhead * 86400000).toISOString().split("T")[0];
  return db.select().from(appointments).where(
    and(
      eq(appointments.userId, userId),
      eq(appointments.completed, 0),
      sql`${appointments.appointmentDate} >= ${today}`,
      sql`${appointments.appointmentDate} <= ${futureDate}`
    )
  ).orderBy(asc(appointments.appointmentDate));
}

export async function getOverdueAppointments(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const today = new Date().toISOString().split("T")[0];
  return db.select().from(appointments).where(
    and(
      eq(appointments.userId, userId),
      eq(appointments.completed, 0),
      sql`${appointments.appointmentDate} < ${today}`
    )
  ).orderBy(desc(appointments.appointmentDate));
}

export async function createAppointment(data: InsertAppointment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(appointments).values(data);
  return result[0].insertId;
}

export async function updateAppointment(id: number, userId: number, data: Partial<InsertAppointment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(appointments).set(data).where(and(eq(appointments.id, id), eq(appointments.userId, userId)));
}

export async function deleteAppointment(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(appointments).where(and(eq(appointments.id, id), eq(appointments.userId, userId)));
}

export async function completeAppointment(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(appointments).set({ completed: 1 }).where(and(eq(appointments.id, id), eq(appointments.userId, userId)));
}

// ==================== INSURANCES ====================

export async function getPetInsurances(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(insurances).where(and(eq(insurances.petId, petId), eq(insurances.userId, userId))).orderBy(desc(insurances.createdAt));
}

export async function getUserInsurances(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(insurances).where(eq(insurances.userId, userId)).orderBy(desc(insurances.createdAt));
}

export async function createInsurance(data: InsertInsurance) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(insurances).values(data);
  return result[0].insertId;
}

export async function updateInsurance(id: number, userId: number, data: Partial<InsertInsurance>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(insurances).set(data).where(and(eq(insurances.id, id), eq(insurances.userId, userId)));
}

export async function deleteInsurance(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(insurances).where(and(eq(insurances.id, id), eq(insurances.userId, userId)));
}

// ==================== WEIGHT LOGS ====================

export async function getPetWeightLogs(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(weightLogs).where(and(eq(weightLogs.petId, petId), eq(weightLogs.userId, userId))).orderBy(desc(weightLogs.logDate));
}

export async function createWeightLog(data: InsertWeightLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(weightLogs).values(data);
  return result[0].insertId;
}

export async function deleteWeightLog(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(weightLogs).where(and(eq(weightLogs.id, id), eq(weightLogs.userId, userId)));
}

// ==================== FEEDING PLANS ====================

export async function getPetFeedingPlans(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(feedingPlans).where(and(eq(feedingPlans.petId, petId), eq(feedingPlans.userId, userId))).orderBy(asc(feedingPlans.time));
}

export async function createFeedingPlan(data: InsertFeedingPlan) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(feedingPlans).values(data);
  return result[0].insertId;
}

export async function updateFeedingPlan(id: number, userId: number, data: Partial<InsertFeedingPlan>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(feedingPlans).set(data).where(and(eq(feedingPlans.id, id), eq(feedingPlans.userId, userId)));
}

export async function deleteFeedingPlan(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(feedingPlans).where(and(eq(feedingPlans.id, id), eq(feedingPlans.userId, userId)));
}

// ==================== EMERGENCY CONTACTS ====================

export async function getUserEmergencyContacts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(emergencyContacts).where(eq(emergencyContacts.userId, userId)).orderBy(asc(emergencyContacts.name));
}

export async function createEmergencyContact(data: InsertEmergencyContact) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(emergencyContacts).values(data);
  return result[0].insertId;
}

export async function updateEmergencyContact(id: number, userId: number, data: Partial<InsertEmergencyContact>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(emergencyContacts).set(data).where(and(eq(emergencyContacts.id, id), eq(emergencyContacts.userId, userId)));
}

export async function deleteEmergencyContact(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(emergencyContacts).where(and(eq(emergencyContacts.id, id), eq(emergencyContacts.userId, userId)));
}

// ─── Activities ──────────────────────────────────────────────────────────────

export async function createActivity(data: InsertActivity) {
  const db = await getDb();
  if (!db) return { id: 0 };
  const result = await db.insert(activities).values(data);
  return { id: result[0].insertId };
}

export async function getActivitiesByPet(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(activities).where(and(eq(activities.petId, petId), eq(activities.userId, userId))).orderBy(desc(activities.activityDate));
}

export async function deleteActivity(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(activities).where(and(eq(activities.id, id), eq(activities.userId, userId)));
}

// ==================== PET PHOTOS ====================

export async function getPetPhotos(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(petPhotos).where(and(eq(petPhotos.petId, petId), eq(petPhotos.userId, userId))).orderBy(desc(petPhotos.createdAt));
}

export async function createPetPhoto(data: Omit<InsertPetPhoto, "id" | "createdAt">) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.insert(petPhotos).values(data);
  return result[0].insertId;
}

export async function deletePetPhoto(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(petPhotos).where(and(eq(petPhotos.id, id), eq(petPhotos.userId, userId)));
}

// ==================== MEDICATION REMINDERS ====================

export async function getMedicationReminders(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(medicationReminders).where(eq(medicationReminders.userId, userId));
}

export async function getMedicationRemindersByPet(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(medicationReminders).where(and(eq(medicationReminders.petId, petId), eq(medicationReminders.userId, userId)));
}

export async function createMedicationReminder(data: Omit<InsertMedicationReminder, "id" | "createdAt">) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.insert(medicationReminders).values(data);
  return result[0].insertId;
}

export async function updateMedicationReminder(id: number, userId: number, data: Partial<InsertMedicationReminder>) {
  const db = await getDb();
  if (!db) return;
  await db.update(medicationReminders).set(data).where(and(eq(medicationReminders.id, id), eq(medicationReminders.userId, userId)));
}

export async function deleteMedicationReminder(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(medicationReminders).where(and(eq(medicationReminders.id, id), eq(medicationReminders.userId, userId)));
}

// ==================== VET REVIEWS ====================

export async function getVetReviews(vetId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vetReviews).where(eq(vetReviews.vetId, vetId)).orderBy(desc(vetReviews.createdAt));
}

export async function createVetReview(data: Omit<InsertVetReview, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.insert(vetReviews).values(data);
  return result[0].insertId;
}

export async function updateVetReview(id: number, userId: number, data: Partial<InsertVetReview>) {
  const db = await getDb();
  if (!db) return;
  await db.update(vetReviews).set(data).where(and(eq(vetReviews.id, id), eq(vetReviews.userId, userId)));
}

export async function deleteVetReview(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(vetReviews).where(and(eq(vetReviews.id, id), eq(vetReviews.userId, userId)));
}

// ==================== ACTIVITY GOALS ====================

export async function getActivityGoals(petId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(activityGoals).where(and(eq(activityGoals.petId, petId), eq(activityGoals.userId, userId)));
}

export async function createActivityGoal(data: Omit<InsertActivityGoal, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.insert(activityGoals).values(data);
  return result[0].insertId;
}

export async function updateActivityGoal(id: number, userId: number, data: Partial<InsertActivityGoal>) {
  const db = await getDb();
  if (!db) return;
  await db.update(activityGoals).set(data).where(and(eq(activityGoals.id, id), eq(activityGoals.userId, userId)));
}

export async function deleteActivityGoal(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(activityGoals).where(and(eq(activityGoals.id, id), eq(activityGoals.userId, userId)));
}

// ==================== HOUSEHOLD MEMBERS ====================

export async function getHouseholdMembers(ownerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(householdMembers).where(eq(householdMembers.ownerId, ownerId));
}

export async function getHouseholdInvites(memberId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(householdMembers).where(eq(householdMembers.memberId, memberId));
}

export async function getHouseholdByInviteCode(inviteCode: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(householdMembers).where(eq(householdMembers.inviteCode, inviteCode)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createHouseholdMember(data: Omit<InsertHouseholdMember, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.insert(householdMembers).values(data);
  return result[0].insertId;
}

export async function updateHouseholdMember(id: number, data: Partial<InsertHouseholdMember>) {
  const db = await getDb();
  if (!db) return;
  await db.update(householdMembers).set(data).where(eq(householdMembers.id, id));
}

export async function deleteHouseholdMember(id: number, ownerId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(householdMembers).where(and(eq(householdMembers.id, id), eq(householdMembers.ownerId, ownerId)));
}

// ==================== VET APPOINTMENT REQUESTS ====================

export async function getVetAppointmentRequests(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vetAppointmentRequests).where(eq(vetAppointmentRequests.userId, userId)).orderBy(desc(vetAppointmentRequests.createdAt));
}

export async function createVetAppointmentRequest(data: Omit<InsertVetAppointmentRequest, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.insert(vetAppointmentRequests).values(data);
  return result[0].insertId;
}

export async function updateVetAppointmentRequest(id: number, userId: number, data: Partial<InsertVetAppointmentRequest>) {
  const db = await getDb();
  if (!db) return;
  await db.update(vetAppointmentRequests).set(data).where(and(eq(vetAppointmentRequests.id, id), eq(vetAppointmentRequests.userId, userId)));
}

export async function deleteVetAppointmentRequest(id: number, userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(vetAppointmentRequests).where(and(eq(vetAppointmentRequests.id, id), eq(vetAppointmentRequests.userId, userId)));
}
