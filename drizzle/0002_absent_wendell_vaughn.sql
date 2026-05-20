ALTER TABLE `health_notes` MODIFY COLUMN `noteDate` varchar(10);--> statement-breakpoint
ALTER TABLE `medications` MODIFY COLUMN `startDate` varchar(10);--> statement-breakpoint
ALTER TABLE `medications` MODIFY COLUMN `endDate` varchar(10);--> statement-breakpoint
ALTER TABLE `pets` MODIFY COLUMN `dateOfBirth` varchar(10);--> statement-breakpoint
ALTER TABLE `vaccinations` MODIFY COLUMN `vaccinationDate` varchar(10) NOT NULL;--> statement-breakpoint
ALTER TABLE `vaccinations` MODIFY COLUMN `validFrom` varchar(10);--> statement-breakpoint
ALTER TABLE `vaccinations` MODIFY COLUMN `validUntil` varchar(10);--> statement-breakpoint
ALTER TABLE `vaccinations` MODIFY COLUMN `nextDueDate` varchar(10);