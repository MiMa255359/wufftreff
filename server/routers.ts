import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ==================== PETS ====================
  pets: router({
    list: protectedProcedure.query(({ ctx }) => db.getUserPets(ctx.user.id)),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) => db.getPetById(input.id, ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        species: z.string().min(1),
        breed: z.string().optional(),
        gender: z.enum(["male", "female", "unknown"]).optional(),
        dateOfBirth: z.string().optional(),
        color: z.string().optional(),
        chipNumber: z.string().optional(),
        passportNumber: z.string().optional(),
        tassoNumber: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createPet({
          ...input,
          userId: ctx.user.id,
          dateOfBirth: input.dateOfBirth || null,
        });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        species: z.string().min(1).optional(),
        breed: z.string().optional(),
        gender: z.enum(["male", "female", "unknown"]).optional(),
        dateOfBirth: z.string().optional(),
        color: z.string().optional(),
        chipNumber: z.string().optional(),
        passportNumber: z.string().optional(),
        tassoNumber: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updatePet(id, ctx.user.id, data);
        return { success: true };
      }),

    uploadPhoto: protectedProcedure
      .input(z.object({
        petId: z.number(),
        photoBase64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.photoBase64, "base64");
        const ext = input.mimeType.split("/")[1] || "jpg";
        const key = `pets/${ctx.user.id}/${input.petId}/photo.${ext}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        await db.updatePet(input.petId, ctx.user.id, { photoUrl: url, photoKey: key });
        return { url };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deletePet(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== VETS ====================
  vets: router({
    list: protectedProcedure.query(({ ctx }) => db.getUserVets(ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        clinic: z.string().optional(),
        address: z.string().optional(),
        postalCode: z.string().optional(),
        city: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createVet({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        clinic: z.string().optional(),
        address: z.string().optional(),
        postalCode: z.string().optional(),
        city: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateVet(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteVet(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== VACCINATIONS ====================
  vaccinations: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getPetVaccinations(input.petId, ctx.user.id)),

    upcoming: protectedProcedure
      .input(z.object({ daysAhead: z.number().optional() }).optional())
      .query(({ ctx, input }) => db.getUpcomingVaccinations(ctx.user.id, input?.daysAhead ?? 60)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        vaccineName: z.string().min(1),
        manufacturer: z.string().optional(),
        batchNumber: z.string().optional(),
        vaccinationDate: z.string(),
        validFrom: z.string().optional(),
        validUntil: z.string().optional(),
        nextDueDate: z.string().optional(),
        vetId: z.number().optional(),
        vetName: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createVaccination({
          ...input,
          userId: ctx.user.id,
          validFrom: input.validFrom || null,
          validUntil: input.validUntil || null,
          nextDueDate: input.nextDueDate || null,
          vetId: input.vetId || null,
        });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        vaccineName: z.string().optional(),
        manufacturer: z.string().optional(),
        batchNumber: z.string().optional(),
        vaccinationDate: z.string().optional(),
        validFrom: z.string().optional(),
        validUntil: z.string().optional(),
        nextDueDate: z.string().optional(),
        vetId: z.number().optional(),
        vetName: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateVaccination(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteVaccination(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== MEDICATIONS ====================
  medications: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getPetMedications(input.petId, ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        name: z.string().min(1),
        dosage: z.string().optional(),
        frequency: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        prescribedBy: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createMedication({
          ...input,
          userId: ctx.user.id,
          startDate: input.startDate || null,
          endDate: input.endDate || null,
        });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        dosage: z.string().optional(),
        frequency: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        prescribedBy: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateMedication(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteMedication(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== HEALTH NOTES ====================
  healthNotes: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getPetHealthNotes(input.petId, ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        title: z.string().min(1),
        content: z.string().optional(),
        noteDate: z.string().optional(),
        category: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createHealthNote({
          ...input,
          userId: ctx.user.id,
          noteDate: input.noteDate || null,
        });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        noteDate: z.string().optional(),
        category: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateHealthNote(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteHealthNote(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== FORUM ====================
  forum: router({
    categories: publicProcedure.query(() => db.getForumCategories()),

    posts: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        const posts = await db.getForumPosts(input?.categoryId, input?.limit ?? 20, input?.offset ?? 0);
        // Attach author names
        const postsWithAuthors = await Promise.all(posts.map(async (post) => {
          const author = await db.getPostAuthor(post.userId);
          return { ...post, authorName: author?.name || "Anonym" };
        }));
        return postsWithAuthors;
      }),

    postById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const post = await db.getForumPostById(input.id);
        if (!post) return null;
        const author = await db.getPostAuthor(post.userId);
        const comments = await db.getPostComments(input.id);
        const commentsWithAuthors = await Promise.all(comments.map(async (c) => {
          const cAuthor = await db.getPostAuthor(c.userId);
          return { ...c, authorName: cAuthor?.name || "Anonym" };
        }));
        return { ...post, authorName: author?.name || "Anonym", comments: commentsWithAuthors };
      }),

    createPost: protectedProcedure
      .input(z.object({
        categoryId: z.number(),
        title: z.string().min(1),
        content: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createForumPost({ ...input, userId: ctx.user.id });
        return { id };
      }),

    deletePost: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteForumPost(input.id, ctx.user.id);
        return { success: true };
      }),

    addComment: protectedProcedure
      .input(z.object({
        postId: z.number(),
        content: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createComment({ ...input, userId: ctx.user.id });
        return { id };
      }),

    deleteComment: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteComment(input.id, ctx.user.id);
        return { success: true };
      }),

    toggleLike: protectedProcedure
      .input(z.object({ postId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const liked = await db.toggleLike(input.postId, ctx.user.id);
        return { liked };
      }),

    myLikes: protectedProcedure.query(({ ctx }) => db.getUserLikes(ctx.user.id)),
  }),

  // ==================== AI ASSISTANT ====================
  ai: router({
    askHealth: protectedProcedure
      .input(z.object({
        question: z.string().min(1),
        petContext: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const systemPrompt = `Du bist ein erfahrener Tiergesundheitsberater in der PetPal-App. Du hilfst Haustierbesitzern bei Fragen zu:
- Symptomen und Krankheitsanzeichen
- Vergiftungen und Notfällen (mit klarem Hinweis, sofort den Tierarzt aufzusuchen)
- Ernährung und Pflege
- Verhalten und Training
- Allgemeinen Gesundheitsfragen

Wichtige Regeln:
1. Gib immer den Hinweis, dass du keinen Tierarzt ersetzt und bei ernsten Symptomen sofort ein Tierarzt aufgesucht werden sollte.
2. Antworte auf Deutsch, freundlich und verständlich.
3. Strukturiere deine Antworten klar mit Absätzen.
4. Bei Vergiftungsverdacht: Nenne sofort die wichtigsten Sofortmaßnahmen und dränge auf den Tierarztbesuch.`;

        const userMessage = input.petContext
          ? `Kontext zum Haustier: ${input.petContext}\n\nFrage: ${input.question}`
          : input.question;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
        });

        const content = response.choices[0]?.message?.content;
        const answerText = typeof content === 'string' ? content : 'Entschuldigung, ich konnte keine Antwort generieren.';
        return { answer: answerText };
      }),
  }),

  // ==================== APPOINTMENTS ====================
  appointments: router({
    list: protectedProcedure.query(({ ctx }) => db.getUserAppointments(ctx.user.id)),

    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getPetAppointments(input.petId, ctx.user.id)),

    upcoming: protectedProcedure
      .input(z.object({ daysAhead: z.number().optional() }).optional())
      .query(({ ctx, input }) => db.getUpcomingAppointments(ctx.user.id, input?.daysAhead ?? 30)),

    overdue: protectedProcedure.query(({ ctx }) => db.getOverdueAppointments(ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        title: z.string().min(1),
        description: z.string().optional(),
        appointmentDate: z.string(),
        appointmentTime: z.string().optional(),
        category: z.enum(["tierarzt", "impfung", "fellpflege", "training", "sonstiges"]).optional(),
        location: z.string().optional(),
        reminderDaysBefore: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createAppointment({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        appointmentDate: z.string().optional(),
        appointmentTime: z.string().optional(),
        category: z.enum(["tierarzt", "impfung", "fellpflege", "training", "sonstiges"]).optional(),
        location: z.string().optional(),
        reminderDaysBefore: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateAppointment(id, ctx.user.id, data);
        return { success: true };
      }),

    complete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.completeAppointment(input.id, ctx.user.id);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteAppointment(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== INSURANCES ====================
  insurances: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getPetInsurances(input.petId, ctx.user.id)),

    listAll: protectedProcedure.query(({ ctx }) => db.getUserInsurances(ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        type: z.enum(["krankenversicherung", "haftpflicht", "op_versicherung", "sonstige"]),
        provider: z.string().min(1),
        policyNumber: z.string().optional(),
        monthlyPremium: z.string().optional(),
        deductible: z.string().optional(),
        coverageAmount: z.string().optional(),
        coverageDetails: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        cancellationPeriod: z.string().optional(),
        contactPhone: z.string().optional(),
        contactEmail: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createInsurance({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        type: z.enum(["krankenversicherung", "haftpflicht", "op_versicherung", "sonstige"]).optional(),
        provider: z.string().optional(),
        policyNumber: z.string().optional(),
        monthlyPremium: z.string().optional(),
        deductible: z.string().optional(),
        coverageAmount: z.string().optional(),
        coverageDetails: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        cancellationPeriod: z.string().optional(),
        contactPhone: z.string().optional(),
        contactEmail: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateInsurance(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteInsurance(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== WEIGHT LOGS ====================
  weightLogs: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getPetWeightLogs(input.petId, ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        weight: z.string().min(1),
        unit: z.enum(["kg", "g", "lbs"]).optional(),
        logDate: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createWeightLog({ ...input, userId: ctx.user.id });
        return { id };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteWeightLog(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== FEEDING PLANS ====================
  feedingPlans: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getPetFeedingPlans(input.petId, ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        foodName: z.string().min(1),
        foodType: z.string().optional(),
        amount: z.string().optional(),
        frequency: z.string().optional(),
        time: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createFeedingPlan({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        foodName: z.string().optional(),
        foodType: z.string().optional(),
        amount: z.string().optional(),
        frequency: z.string().optional(),
        time: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateFeedingPlan(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteFeedingPlan(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== EMERGENCY CONTACTS ====================
  emergencyContacts: router({
    list: protectedProcedure.query(({ ctx }) => db.getUserEmergencyContacts(ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        type: z.enum(["tierarzt_notdienst", "tierklinik", "giftnotruf", "tierrettung", "sonstige"]).optional(),
        phone: z.string().min(1),
        address: z.string().optional(),
        city: z.string().optional(),
        available24h: z.number().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createEmergencyContact({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        type: z.enum(["tierarzt_notdienst", "tierklinik", "giftnotruf", "tierrettung", "sonstige"]).optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        available24h: z.number().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateEmergencyContact(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteEmergencyContact(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  activities: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getActivitiesByPet(input.petId, ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        type: z.enum(["spaziergang", "training", "spielen", "schwimmen", "tierarzt", "sonstiges"]).optional(),
        title: z.string().optional(),
        duration: z.number().optional(),
        distance: z.string().optional(),
        activityDate: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await db.createActivity({ ...input, userId: ctx.user.id });
        return { id: result.id };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteActivity(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== PET PHOTOS ====================
  petPhotos: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getPetPhotos(input.petId, ctx.user.id)),

    upload: protectedProcedure
      .input(z.object({
        petId: z.number(),
        photoBase64: z.string(),
        mimeType: z.string(),
        caption: z.string().optional(),
        photoDate: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.photoBase64, "base64");
        const ext = input.mimeType.split("/")[1] || "jpg";
        const key = `pets/${ctx.user.id}/${input.petId}/album/${Date.now()}.${ext}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        const id = await db.createPetPhoto({
          petId: input.petId,
          userId: ctx.user.id,
          photoUrl: url,
          photoKey: key,
          caption: input.caption || null,
          photoDate: input.photoDate || null,
        });
        return { id, url };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deletePetPhoto(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== MEDICATION REMINDERS ====================
  medicationReminders: router({
    list: protectedProcedure.query(({ ctx }) => db.getMedicationReminders(ctx.user.id)),

    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getMedicationRemindersByPet(input.petId, ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        medicationId: z.number(),
        petId: z.number(),
        reminderTime: z.string(),
        daysOfWeek: z.string().optional(),
        active: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createMedicationReminder({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        reminderTime: z.string().optional(),
        daysOfWeek: z.string().optional(),
        active: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateMedicationReminder(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteMedicationReminder(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== VET REVIEWS ====================
  vetReviews: router({
    listByVet: protectedProcedure
      .input(z.object({ vetId: z.number() }))
      .query(({ input }) => db.getVetReviews(input.vetId)),

    create: protectedProcedure
      .input(z.object({
        vetId: z.number(),
        rating: z.number().min(1).max(5),
        title: z.string().optional(),
        content: z.string().optional(),
        visitDate: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createVetReview({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        rating: z.number().min(1).max(5).optional(),
        title: z.string().optional(),
        content: z.string().optional(),
        visitDate: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateVetReview(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteVetReview(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== ACTIVITY GOALS ====================
  activityGoals: router({
    listByPet: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(({ ctx, input }) => db.getActivityGoals(input.petId, ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        petId: z.number(),
        goalType: z.enum(["spaziergang", "training", "spielen", "schwimmen", "gesamt"]).optional(),
        targetCount: z.number(),
        targetDuration: z.number().optional(),
        period: z.enum(["woche", "monat"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createActivityGoal({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        goalType: z.enum(["spaziergang", "training", "spielen", "schwimmen", "gesamt"]).optional(),
        targetCount: z.number().optional(),
        targetDuration: z.number().optional(),
        period: z.enum(["woche", "monat"]).optional(),
        active: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateActivityGoal(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteActivityGoal(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== HOUSEHOLD MEMBERS ====================
  household: router({
    list: protectedProcedure.query(({ ctx }) => db.getHouseholdMembers(ctx.user.id)),

    invites: protectedProcedure.query(({ ctx }) => db.getHouseholdInvites(ctx.user.id)),

    invite: protectedProcedure
      .input(z.object({
        memberEmail: z.string().email(),
        memberName: z.string().optional(),
        permission: z.enum(["read", "write", "admin"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const inviteCode = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const id = await db.createHouseholdMember({
          ownerId: ctx.user.id,
          memberId: 0, // will be updated when accepted
          memberEmail: input.memberEmail,
          memberName: input.memberName || null,
          permission: input.permission || "read",
          status: "pending",
          inviteCode,
        });
        return { id, inviteCode };
      }),

    acceptInvite: protectedProcedure
      .input(z.object({ inviteCode: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const invite = await db.getHouseholdByInviteCode(input.inviteCode);
        if (!invite) throw new Error("Einladung nicht gefunden");
        await db.updateHouseholdMember(invite.id, { memberId: ctx.user.id, status: "accepted" });
        return { success: true };
      }),

    updatePermission: protectedProcedure
      .input(z.object({
        id: z.number(),
        permission: z.enum(["read", "write", "admin"]),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateHouseholdMember(input.id, { permission: input.permission });
        return { success: true };
      }),

    remove: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteHouseholdMember(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== VET APPOINTMENT REQUESTS ====================
  vetAppointments: router({
    list: protectedProcedure.query(({ ctx }) => db.getVetAppointmentRequests(ctx.user.id)),

    create: protectedProcedure
      .input(z.object({
        vetId: z.number(),
        petId: z.number(),
        preferredDate: z.string(),
        preferredTime: z.string().optional(),
        alternativeDate: z.string().optional(),
        reason: z.string(),
        urgency: z.enum(["normal", "dringend", "notfall"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createVetAppointmentRequest({ ...input, userId: ctx.user.id });
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["angefragt", "bestaetigt", "abgelehnt", "abgesagt"]).optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateVetAppointmentRequest(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.deleteVetAppointmentRequest(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  // ==================== PDF EXPORT ====================
  export: router({
    vaccinationPass: protectedProcedure
      .input(z.object({ petId: z.number() }))
      .query(async ({ ctx, input }) => {
        const pet = await db.getPetById(input.petId, ctx.user.id);
        if (!pet) throw new Error("Tier nicht gefunden");
        const vaccinations = await db.getPetVaccinations(input.petId, ctx.user.id);
        const vets = await db.getUserVets(ctx.user.id);
        return { pet, vaccinations, vets };
      }),
  }),
});

export type AppRouter = typeof appRouter;
