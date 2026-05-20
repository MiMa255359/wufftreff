CREATE TABLE `activities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`petId` int NOT NULL,
	`userId` int NOT NULL,
	`type` enum('spaziergang','training','spielen','schwimmen','tierarzt','sonstiges') DEFAULT 'spaziergang',
	`title` varchar(200),
	`duration` int,
	`distance` varchar(20),
	`activityDate` varchar(10) NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activities_id` PRIMARY KEY(`id`)
);
