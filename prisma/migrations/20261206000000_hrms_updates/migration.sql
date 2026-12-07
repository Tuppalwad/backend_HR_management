-- AlterTable: EmploymentType enum, address fields, optional Aadhaar/PAN for Contract, and edit lock flag
ALTER TABLE `employee_profiles`
    MODIFY COLUMN `employment_type` ENUM('Permanent', 'Temporary', 'Contract', 'Contractual') NOT NULL,
    MODIFY COLUMN `current_city` VARCHAR(191) NULL,
    MODIFY COLUMN `uan_no` VARCHAR(191) NULL,
    MODIFY COLUMN `name_as_per_aadhar` VARCHAR(191) NULL,
    MODIFY COLUMN `pan_no` VARCHAR(191) NULL,
    MODIFY COLUMN `aadhar_no` VARCHAR(191) NULL,
    ADD COLUMN `country` VARCHAR(191) NULL,
    ADD COLUMN `state` VARCHAR(191) NULL,
    ADD COLUMN `city` VARCHAR(191) NULL,
    ADD COLUMN `pincode` VARCHAR(191) NULL,
    ADD COLUMN `full_address` TEXT NULL,
    ADD COLUMN `is_edit_locked` BOOLEAN NOT NULL DEFAULT false;
