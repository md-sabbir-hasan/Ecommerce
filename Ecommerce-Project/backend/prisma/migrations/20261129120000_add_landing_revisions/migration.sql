-- CreateTable
CREATE TABLE `landing_page_revisions` (
    `id` VARCHAR(191) NOT NULL,
    `landingPageId` VARCHAR(191) NOT NULL,
    `snapshot` JSON NOT NULL,
    `source` VARCHAR(20) NOT NULL DEFAULT 'save',
    `createdByName` VARCHAR(120) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `landing_page_revisions_landingPageId_createdAt_idx`(`landingPageId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `landing_page_revisions` ADD CONSTRAINT `landing_page_revisions_landingPageId_fkey` FOREIGN KEY (`landingPageId`) REFERENCES `landing_pages`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
