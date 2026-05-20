CREATE TABLE `appointments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text,
	`appointmentDate` varchar(10) NOT NULL,
	`appointmentTime` varchar(5),
	`category` enum('tierarzt','impfung','fellpflege','training','sonstiges') DEFAULT 'sonstiges',
	`location` varchar(300),
	`reminderDaysBefore` int DEFAULT 3,
	`reminderSent` int DEFAULT 0,
	`completed` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emergency_contacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(200) NOT NULL,
	`type` enum('tierarzt_notdienst','tierklinik','giftnotruf','tierrettung','sonstige') DEFAULT 'sonstige',
	`phone` varchar(50) NOT NULL,
	`address` text,
	`city` varchar(100),
	`available24h` int DEFAULT 0,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emergency_contacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `feeding_plans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`foodName` varchar(200) NOT NULL,
	`foodType` varchar(100),
	`amount` varchar(100),
	`frequency` varchar(100),
	`time` varchar(5),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `feeding_plans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `insurances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`type` enum('krankenversicherung','haftpflicht','op_versicherung','sonstige') NOT NULL,
	`provider` varchar(200) NOT NULL,
	`policyNumber` varchar(100),
	`monthlyPremium` varchar(20),
	`deductible` varchar(20),
	`coverageAmount` varchar(50),
	`coverageDetails` text,
	`startDate` varchar(10),
	`endDate` varchar(10),
	`cancellationPeriod` varchar(100),
	`contactPhone` varchar(50),
	`contactEmail` varchar(320),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `insurances_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `weight_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`weight` varchar(20) NOT NULL,
	`unit` enum('kg','g','lbs') DEFAULT 'kg',
	`logDate` varchar(10) NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `weight_logs_id` PRIMARY KEY(`id`)
);
