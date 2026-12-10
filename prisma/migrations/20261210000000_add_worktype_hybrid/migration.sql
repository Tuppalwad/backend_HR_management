-- AlterTable: add 'Hybrid' to users.worktype ENUM
ALTER TABLE `users`
    MODIFY COLUMN `worktype` ENUM('WFO', 'WFH', 'Hybrid', 'Client Location') NOT NULL;
