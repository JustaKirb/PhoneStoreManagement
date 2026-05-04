CREATE DATABASE IF NOT EXISTS phone_store_db;
USE phone_store_db;

-- Table: products
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT NOT NULL,
    description TEXT
);

-- Table: users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'CUSTOMER') DEFAULT 'CUSTOMER'
);

-- Table: employees
CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(100),
    salary DECIMAL(12, 2)
);

-- Table: invoices
CREATE TABLE IF NOT EXISTS invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    total_price DECIMAL(12, 2) NOT NULL,
    purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    checked_out BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table: invoice_details
CREATE TABLE IF NOT EXISTS invoice_details (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT,
    product_id INT,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Insert a default admin user (password: admin123)
INSERT INTO users (phone_number, password, full_name, role) 
VALUES ('0123456789', 'admin123', 'System Administrator', 'ADMIN')
ON DUPLICATE KEY UPDATE full_name=full_name;

-- Insert a default customer user (password: customer123)
INSERT INTO users (phone_number, password, full_name, role) 
VALUES ('0987654321', 'customer123', 'John Doe', 'CUSTOMER')
ON DUPLICATE KEY UPDATE full_name=full_name;

-- Insert sample products
INSERT INTO products (name, brand, price, stock_quantity, description) VALUES
('iPhone 15 Pro', 'Apple', 999.00, 10, 'A17 Pro chip, Titanium design.'),
('Galaxy S24 Ultra', 'Samsung', 1299.00, 5, 'AI capabilities, 200MP camera.'),
('Pixel 8 Pro', 'Google', 899.00, 8, 'Best camera software, Tensor G3.'),
('Redmi Note 13', 'Xiaomi', 299.00, 20, 'Affordable power.'),
('Xperia 1 V', 'Sony', 1199.00, 3, '4K OLED Display, Professional camera features.');
CREATE DATABASE IF NOT EXISTS phone_store_db;
USE phone_store_db;

-- Table: products
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT NOT NULL,
    description TEXT
);

-- Table: users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'CUSTOMER') DEFAULT 'CUSTOMER'
);

-- Table: employees
CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    position VARCHAR(100),
    salary DECIMAL(12, 2)
);

-- Table: invoices
CREATE TABLE IF NOT EXISTS invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    total_price DECIMAL(12, 2) NOT NULL,
    purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	checked_out boolean default false,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table: invoice_details
CREATE TABLE IF NOT EXISTS invoice_details (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT,
    product_id INT,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Insert a default admin user (password: admin123)
INSERT INTO users (phone_number, password, full_name, role) 
VALUES ('0123456789', 'admin123', 'System Administrator', 'ADMIN')
ON DUPLICATE KEY UPDATE full_name=full_name;

-- Insert a default customer user (password: customer123)
INSERT INTO users (phone_number, password, full_name, role) 
VALUES ('0987654321', 'customer123', 'John Doe', 'CUSTOMER')
ON DUPLICATE KEY UPDATE full_name=full_name;

-- Insert sample products
INSERT INTO products (name, brand, price, stock_quantity, description) VALUES
('iPhone 15 Pro', 'Apple', 999.00, 10, 'A17 Pro chip, Titanium design.'),
('Galaxy S24 Ultra', 'Samsung', 1299.00, 5, 'AI capabilities, 200MP camera.'),
('Pixel 8 Pro', 'Google', 899.00, 8, 'Best camera software, Tensor G3.'),
('Redmi Note 13', 'Xiaomi', 299.00, 20, 'Affordable power.'),
('Xperia 1 V', 'Sony', 1199.00, 3, '4K OLED Display, Professional camera features.');
ALTER TABLE invoices ADD checked_out BOOLEAN DEFAULT false;