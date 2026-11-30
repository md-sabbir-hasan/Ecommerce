-- CreateTable
CREATE TABLE `ai_provider_configs` (
    `id` VARCHAR(191) NOT NULL,
    `key` VARCHAR(191) NOT NULL DEFAULT 'default',
    `provider` VARCHAR(40) NOT NULL DEFAULT 'gemini',
    `isEnabled` BOOLEAN NOT NULL DEFAULT false,
    `apiKeyEncrypted` TEXT NULL,
    `model` VARCHAR(100) NOT NULL DEFAULT 'gemini-3.8-flash',
    `lastTestedAt` DATETIME(3) NULL,
    `lastTestStatus` VARCHAR(40) NULL,
    `lastTestMessage` VARCHAR(500) NULL,
    `updatedById` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ai_provider_configs_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
