import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";
import { date } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Pets table - stores all pet profiles
 */
export const pets = mysqlTable("pets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  species: varchar("species", { length: 50 }).notNull(),
  breed: varchar("breed", { length: 100 }),
  gender: mysqlEnum("gender", ["male", "female", "unknown"]).default("unknown"),
  dateOfBirth: varchar("dateOfBirth", { length: 10 }),
  color: varchar("color", { length: 100 }),
  chipNumber: varchar("chipNumber", { length: 50 }),
  passportNumber: varchar("passportNumber", { length: 50 }),
  tassoNumber: varchar("tassoNumber", { length: 50 }),
  photoUrl: text("photoUrl"),
  photoKey: varchar("photoKey", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Pet = typeof pets.$inferSelect;
export type InsertPet = typeof pets.$inferInsert;

/**
 * Veterinarians table
 */
export const vets = mysqlTable("vets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  clinic: varchar("clinic", { length: 200 }),
  address: text("address"),
  postalCode: varchar("postalCode", { length: 10 }),
  city: varchar("city", { length: 100 }),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 320 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Vet = typeof vets.$inferSelect;
export type InsertVet = typeof vets.$inferInsert;

/**
 * Vaccinations table
 */
export const vaccinations = mysqlTable("vaccinations", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  vaccineName: varchar("vaccineName", { length: 200 }).notNull(),
  manufacturer: varchar("manufacturer", { length: 200 }),
  batchNumber: varchar("batchNumber", { length: 100 }),
  vaccinationDate: varchar("vaccinationDate", { length: 10 }).notNull(),
  validFrom: varchar("validFrom", { length: 10 }),
  validUntil: varchar("validUntil", { length: 10 }),
  nextDueDate: varchar("nextDueDate", { length: 10 }),
  vetId: int("vetId"),
  vetName: varchar("vetName", { length: 200 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Vaccination = typeof vaccinations.$inferSelect;
export type InsertVaccination = typeof vaccinations.$inferInsert;

/**
 * Medications table
 */
export const medications = mysqlTable("medications", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  dosage: varchar("dosage", { length: 200 }),
  frequency: varchar("frequency", { length: 200 }),
  startDate: varchar("startDate", { length: 10 }),
  endDate: varchar("endDate", { length: 10 }),
  prescribedBy: varchar("prescribedBy", { length: 200 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Medication = typeof medications.$inferSelect;
export type InsertMedication = typeof medications.$inferInsert;

/**
 * Health notes table
 */
export const healthNotes = mysqlTable("health_notes", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content"),
  noteDate: varchar("noteDate", { length: 10 }),
  category: varchar("category", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HealthNote = typeof healthNotes.$inferSelect;
export type InsertHealthNote = typeof healthNotes.$inferInsert;

/**
 * Forum categories
 */
export const forumCategories = mysqlTable("forum_categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }),
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ForumCategory = typeof forumCategories.$inferSelect;
export type InsertForumCategory = typeof forumCategories.$inferInsert;

/**
 * Forum posts
 */
export const forumPosts = mysqlTable("forum_posts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  categoryId: int("categoryId").notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  content: text("content").notNull(),
  likesCount: int("likesCount").default(0),
  commentsCount: int("commentsCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ForumPost = typeof forumPosts.$inferSelect;
export type InsertForumPost = typeof forumPosts.$inferInsert;

/**
 * Forum comments
 */
export const forumComments = mysqlTable("forum_comments", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  userId: int("userId").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ForumComment = typeof forumComments.$inferSelect;
export type InsertForumComment = typeof forumComments.$inferInsert;

/**
 * Forum likes
 */
export const forumLikes = mysqlTable("forum_likes", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  userId: int("userId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ForumLike = typeof forumLikes.$inferSelect;
export type InsertForumLike = typeof forumLikes.$inferInsert;

/**
 * Appointments / Termine
 */
export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  appointmentDate: varchar("appointmentDate", { length: 10 }).notNull(),
  appointmentTime: varchar("appointmentTime", { length: 5 }),
  category: mysqlEnum("category", ["tierarzt", "impfung", "fellpflege", "training", "sonstiges"]).default("sonstiges"),
  location: varchar("location", { length: 300 }),
  reminderDaysBefore: int("reminderDaysBefore").default(3),
  reminderSent: int("reminderSent").default(0),
  completed: int("completed").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

/**
 * Insurances / Versicherungen (Kranken + Haftpflicht)
 */
export const insurances = mysqlTable("insurances", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["krankenversicherung", "haftpflicht", "op_versicherung", "sonstige"]).notNull(),
  provider: varchar("provider", { length: 200 }).notNull(),
  policyNumber: varchar("policyNumber", { length: 100 }),
  monthlyPremium: varchar("monthlyPremium", { length: 20 }),
  deductible: varchar("deductible", { length: 20 }),
  coverageAmount: varchar("coverageAmount", { length: 50 }),
  coverageDetails: text("coverageDetails"),
  startDate: varchar("startDate", { length: 10 }),
  endDate: varchar("endDate", { length: 10 }),
  cancellationPeriod: varchar("cancellationPeriod", { length: 100 }),
  contactPhone: varchar("contactPhone", { length: 50 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Insurance = typeof insurances.$inferSelect;
export type InsertInsurance = typeof insurances.$inferInsert;

/**
 * Weight logs / Gewichtstracker
 */
export const weightLogs = mysqlTable("weight_logs", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  weight: varchar("weight", { length: 20 }).notNull(),
  unit: mysqlEnum("unit", ["kg", "g", "lbs"]).default("kg"),
  logDate: varchar("logDate", { length: 10 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WeightLog = typeof weightLogs.$inferSelect;
export type InsertWeightLog = typeof weightLogs.$inferInsert;

/**
 * Feeding plans / Fütterungspläne
 */
export const feedingPlans = mysqlTable("feeding_plans", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  foodName: varchar("foodName", { length: 200 }).notNull(),
  foodType: varchar("foodType", { length: 100 }),
  amount: varchar("amount", { length: 100 }),
  frequency: varchar("frequency", { length: 100 }),
  time: varchar("time", { length: 5 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FeedingPlan = typeof feedingPlans.$inferSelect;
export type InsertFeedingPlan = typeof feedingPlans.$inferInsert;

/**
 * Emergency contacts / Notfallkontakte
 */
export const emergencyContacts = mysqlTable("emergency_contacts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  type: mysqlEnum("type", ["tierarzt_notdienst", "tierklinik", "giftnotruf", "tierrettung", "sonstige"]).default("sonstige"),
  phone: varchar("phone", { length: 50 }).notNull(),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  available24h: int("available24h").default(0),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});  

export type EmergencyContact = typeof emergencyContacts.$inferSelect;
export type InsertEmergencyContact = typeof emergencyContacts.$inferInsert;

/**
 * Activities / Aktivitätstracker
 */
export const activities = mysqlTable("activities", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["spaziergang", "training", "spielen", "schwimmen", "tierarzt", "sonstiges"]).default("spaziergang"),
  title: varchar("title", { length: 200 }),
  duration: int("duration"), // in minutes
  distance: varchar("distance", { length: 20 }), // e.g. "3.5 km"
  activityDate: varchar("activityDate", { length: 10 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;

/**
 * Pet photos / Fotoalbum
 */
export const petPhotos = mysqlTable("pet_photos", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  photoUrl: text("photoUrl").notNull(),
  photoKey: varchar("photoKey", { length: 255 }).notNull(),
  caption: varchar("caption", { length: 300 }),
  photoDate: varchar("photoDate", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PetPhoto = typeof petPhotos.$inferSelect;
export type InsertPetPhoto = typeof petPhotos.$inferInsert;

/**
 * Medication reminders / Medikamenten-Erinnerungen
 */
export const medicationReminders = mysqlTable("medication_reminders", {
  id: int("id").autoincrement().primaryKey(),
  medicationId: int("medicationId").notNull(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  reminderTime: varchar("reminderTime", { length: 5 }).notNull(), // HH:MM
  daysOfWeek: varchar("daysOfWeek", { length: 50 }), // e.g. "mo,di,mi,do,fr,sa,so"
  active: int("active").default(1),
  lastTriggered: varchar("lastTriggered", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MedicationReminder = typeof medicationReminders.$inferSelect;
export type InsertMedicationReminder = typeof medicationReminders.$inferInsert;

/**
 * Vet reviews / Tierarzt-Bewertungen
 */
export const vetReviews = mysqlTable("vet_reviews", {
  id: int("id").autoincrement().primaryKey(),
  vetId: int("vetId").notNull(),
  userId: int("userId").notNull(),
  rating: int("rating").notNull(), // 1-5 stars
  title: varchar("title", { length: 200 }),
  content: text("content"),
  visitDate: varchar("visitDate", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VetReview = typeof vetReviews.$inferSelect;
export type InsertVetReview = typeof vetReviews.$inferInsert;

/**
 * Activity goals / Aktivitäten-Ziele
 */
export const activityGoals = mysqlTable("activity_goals", {
  id: int("id").autoincrement().primaryKey(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  goalType: mysqlEnum("goalType", ["spaziergang", "training", "spielen", "schwimmen", "gesamt"]).default("gesamt"),
  targetCount: int("targetCount").notNull(), // e.g. 5 times per week
  targetDuration: int("targetDuration"), // total minutes per week
  period: mysqlEnum("period", ["woche", "monat"]).default("woche"),
  active: int("active").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ActivityGoal = typeof activityGoals.$inferSelect;
export type InsertActivityGoal = typeof activityGoals.$inferInsert;

/**
 * Household members / Mehrbenutzer-Haushalt
 */
export const householdMembers = mysqlTable("household_members", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(), // the user who owns the pets
  memberId: int("memberId").notNull(), // the invited user
  memberEmail: varchar("memberEmail", { length: 320 }),
  memberName: varchar("memberName", { length: 200 }),
  permission: mysqlEnum("permission", ["read", "write", "admin"]).default("read"),
  status: mysqlEnum("status", ["pending", "accepted", "declined"]).default("pending"),
  inviteCode: varchar("inviteCode", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HouseholdMember = typeof householdMembers.$inferSelect;
export type InsertHouseholdMember = typeof householdMembers.$inferInsert;

/**
 * Vet appointment requests / Terminbuchung beim Tierarzt
 */
export const vetAppointmentRequests = mysqlTable("vet_appointment_requests", {
  id: int("id").autoincrement().primaryKey(),
  vetId: int("vetId").notNull(),
  petId: int("petId").notNull(),
  userId: int("userId").notNull(),
  preferredDate: varchar("preferredDate", { length: 10 }).notNull(),
  preferredTime: varchar("preferredTime", { length: 5 }),
  alternativeDate: varchar("alternativeDate", { length: 10 }),
  reason: text("reason").notNull(),
  urgency: mysqlEnum("urgency", ["normal", "dringend", "notfall"]).default("normal"),
  status: mysqlEnum("status", ["angefragt", "bestaetigt", "abgelehnt", "abgesagt"]).default("angefragt"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VetAppointmentRequest = typeof vetAppointmentRequests.$inferSelect;
export type InsertVetAppointmentRequest = typeof vetAppointmentRequests.$inferInsert;
