CREATE DATABASE IF NOT EXISTS ruralComplaintBox
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE ruralComplaintBox;

CREATE TABLE IF NOT EXISTS complaints (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    village VARCHAR(120) NOT NULL,
    category ENUM('Water', 'Roads', 'Electricity', 'Drainage', 'Garbage', 'Street Lights', 'Other') NOT NULL,
    description TEXT NOT NULL,
    photo_filename VARCHAR(255) NULL,
    status ENUM('Pending', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_complaints_status (status),
    INDEX idx_complaints_category (category),
    INDEX idx_complaints_village (village),
    INDEX idx_complaints_created_at (created_at)
) ENGINE=InnoDB;