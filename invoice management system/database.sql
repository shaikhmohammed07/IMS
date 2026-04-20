CREATE DATABASE IF NOT EXISTS `invoice_management`;
USE `invoice_management`;

CREATE TABLE IF NOT EXISTS `invoices` (
  `id` varchar(50) NOT NULL,
  `dueDate` DATE NOT NULL,
  `status` varchar(50) NOT NULL,
  `amount` varchar(50) NOT NULL,
  `avatar` varchar(255) NOT NULL,
  `company` varchar(100) NOT NULL,
  `companyIcon` varchar(50) DEFAULT NULL,
  `customerName` varchar(100) NOT NULL,
  `advance_payment` varchar(100) NOT NULL,
  `subTotal` varchar(50) NOT NULL,
  `total` varchar(50) NOT NULL,
  `balanceDue` varchar(50) NOT NULL,
  `created_at` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
);

CREATE TABLE IF NOT EXISTS `invoice_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `invoice_id` varchar(50) NOT NULL,
  `name` varchar(255) NOT NULL,
  `unit_price` decimal(15,2) NOT NULL DEFAULT 0.00,
  `val` varchar(50) NOT NULL,
  `qty` int(11) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON DELETE CASCADE
);

-- Add unit_price to existing databases (safe to run multiple times)
ALTER TABLE `invoice_items` ADD COLUMN IF NOT EXISTS `unit_price` decimal(15,2) NOT NULL DEFAULT 0.00 AFTER `name`;

-- Insert sample data
INSERT INTO `invoices` (`id`, `dueDate`, `status`, `amount`, `avatar`, `company`, `customerName`, `advance_payment`, `subTotal`, `total`, `balanceDue`) VALUES
('404-002', '2026-04-18', 'Unsent', '80,770.00', 'https://i.pravatar.cc/150?img=11', 'OceanTech', 'David Smith', '₹20,000.00', '₹80,770.00', '₹80,770.00', '₹60,770.00'),
('426-001', '2026-04-20', 'Viewed', '27,114.00', 'https://i.pravatar.cc/150?img=12', 'Stark Ind.', 'Tony Stark', '₹0.00', '₹27,114.00', '₹27,114.00', '₹27,114.00'),
('427-012', '2026-04-21', 'Unsent', '53,154.00', 'https://i.pravatar.cc/150?img=5', 'BlueRock', 'Maria Jones', '₹10,000.00', '₹53,154.00', '₹53,154.00', '₹43,154.00'),
('424-112', '2026-05-02', 'Viewed', '61,223.00', 'https://i.pravatar.cc/150?img=14', 'Globex', 'Hank Scorpio', '₹0.00', '₹61,223.00', '₹61,223.00', '₹61,223.00'),
('417-020', '2026-04-10', 'Viewed', '7,311.00', 'https://i.pravatar.cc/150?img=15', 'Initech', 'Peter Gibbons', '₹0.00', '₹7,311.00', '₹7,311.00', '₹7,311.00');

UPDATE `invoices` SET `companyIcon` = 'ph-gem' WHERE `id` = '427-012';

INSERT INTO `invoice_items` (`invoice_id`, `name`, `val`) VALUES
('404-002', 'UI/UX Design', '₹40,000.00'),
('404-002', 'Frontend Dev', '₹40,770.00'),
('426-001', 'Consulting', '₹27,114.00'),
('427-012', 'Concept Development', '₹10,630.80'),
('427-012', 'CRM Development', '₹31,892.40'),
('427-012', 'CRM Integration', '₹10,630.80'),
('424-112', 'Server Architecture', '₹61,223.00'),
('417-020', 'Software Update', '₹7,311.00');
