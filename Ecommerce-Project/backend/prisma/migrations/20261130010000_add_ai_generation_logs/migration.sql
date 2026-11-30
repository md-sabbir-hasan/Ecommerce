-- CreateTable
CREATE TABLE `ai_generation_logs` (
    `id` VARCHAR(191) NOT NULL,
    `generationType` VARCHAR(40) NOT NULL,
    `prompt` TEXT NULL,
    `model` VARCHAR(100) NOT NULL,
    `sectionKey` VARCHAR(60) NULL,
    `previousSnapshot` JSON NULL,
    `generatedSnapshot` JSON NULL,
    `status` VARCHAR(30) NOT NULL,
    `errorDetails` TEXT NULL,
    `adminId` VARCHAR(191) NULL,
    `adminName` VARCHAR(120) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ai_generation_logs_createdAt_idx`(`createdAt`),
    INDEX `ai_generation_logs_status_createdAt_idx`(`status`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
