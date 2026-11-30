CREATE TABLE IF NOT EXISTS `organisation_sessions` (
  `id` VARCHAR(191) NOT NULL,
  `sessionId` VARCHAR(191) NOT NULL,
  `organisationId` VARCHAR(191) NOT NULL,
  `expiresAt` DATETIME(3) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `organisation_sessions_sessionId_key` (`sessionId`),
  INDEX `organisation_sessions_organisationId_idx` (`organisationId`),
  INDEX `organisation_sessions_sessionId_idx` (`sessionId`),
  INDEX `organisation_sessions_expiresAt_idx` (`expiresAt`),
  CONSTRAINT `organisation_sessions_organisationId_fkey`
    FOREIGN KEY (`organisationId`)
    REFERENCES `organisations` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
