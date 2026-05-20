CREATE TABLE `activity_goals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`goalType` enum('spaziergang','training','spielen','schwimmen','gesamt') DEFAULT 'gesamt',
	`targetCount` int NOT NULL,
	`targetDuration` int,
	`period` enum('woche','monat') DEFAULT 'woche',
	`active` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `activity_goals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `household_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`memberId` int NOT NULL,
	`memberEmail` varchar(320),
	`memberName` varchar(200),
	`permission` enum('read','write','admin') DEFAULT 'read',
	`status` enum('pending','accepted','declined') DEFAULT 'pending',
	`inviteCode` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `household_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `medication_reminders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`medicationId` int NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`reminderTime` varchar(5) NOT NULL,
	`daysOfWeek` varchar(50),
	`active` int DEFAULT 1,
	`lastTriggered` varchar(10),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `medication_reminders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pet_photos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`photoUrl` text NOT NULL,
	`photoKey` varchar(255) NOT NULL,
	`caption` varchar(300),
	`photoDate` varchar(10),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pet_photos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vet_appointment_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vetId` int NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`preferredDate` varchar(10) NOT NULL,
	`preferredTime` varchar(5),
	`alternativeDate` varchar(10),
	`reason` text NOT NULL,
	`urgency` enum('normal','dringend','notfall') DEFAULT 'normal',
	`status` enum('angefragt','bestaetigt','abgelehnt','abgesagt') DEFAULT 'angefragt',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vet_appointment_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vet_reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vetId` int NOT NULL,
	`userId` int NOT NULL,
	`rating` int NOT NULL,
	`title` varchar(200),
	`content` text,
	`visitDate` varchar(10),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vet_reviews_id` PRIMARY KEY(`id`)
);
