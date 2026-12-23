DROP DATABASE IF EXISTS hkarusel;
CREATE DATABASE hkarusel CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hkarusel;

CREATE TABLE users (
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100) NOT NULL,
email VARCHAR(150) NOT NULL UNIQUE,
password_hash VARCHAR(64) NOT NULL,
salt VARCHAR(32) NOT NULL,
role ENUM('user','admin') DEFAULT 'user',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE products (
id INT AUTO_INCREMENT PRIMARY KEY,
category_id INT NOT NULL,
name VARCHAR(150) NOT NULL,
description TEXT,
price INT NOT NULL,
image VARCHAR(150) DEFAULT 'placeholder.jpg',
weight_g INT,
kcal INT,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE orders (
id INT AUTO_INCREMENT PRIMARY KEY,
user_id INT NOT NULL,
phone VARCHAR(30),
address VARCHAR(255),
payment VARCHAR(50) DEFAULT 'Оплата при получении',
total INT NOT NULL,
status VARCHAR(30) DEFAULT 'Новый',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
id INT AUTO_INCREMENT PRIMARY KEY,
order_id INT NOT NULL,
product_id INT NOT NULL,
qty INT NOT NULL,
price INT NOT NULL,
FOREIGN KEY (order_id) REFERENCES orders(id),
FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE reviews (
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100),
email VARCHAR(150),
rating INT DEFAULT 5,
text TEXT,
status ENUM('new','approved') DEFAULT 'new',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO categories (name) VALUES ('Хлеб'), ('Выпечка'), ('Сладкое');

INSERT INTO products (category_id, name, description, price, image, weight_g, kcal) VALUES
(1, 'Багет столичный', 'Хрустящий багет на натуральной закваске', 89, 'столичный.png', 250, 260),
(1, 'Багет зерновой', 'Полезный багет с злаками и хрустящей коркой', 79, 'зерновой.png', 260, 250),
(1, 'Хлеб Бородинский', 'Насыщенный вкус с добавлением кориандра', 65, 'бородинский.png', 400, 210),
(1, 'Хлеб белый нарезной', 'Пшеничный хлеб с мягким мякишем и тонкой коркой', 55, 'белый.png', 500, 240),
(1, 'Хлеб крестьянский', 'Хлеб на закваске с плотным мякишем', 75, 'крестьянский.png', 450, 220),
(2, 'Круассан миндальный', 'Хрустящий слоёный, миндальный крем внутри', 89, 'круассан миндальный.png', 90, 380),
(2, 'Синнабон с крем-чизом', 'Мягкий сдобный с корицей и крем-чизом', 120, 'синнабон.png', 110, 350),
(2, 'Булочка с корицей', 'Сдобная булочка с корицей и глазурью', 79, 'булочка с корицей.png', 100, 340),
(2, 'Пирог ягодный решётчатый', 'Решётчатый пирог с черничной начинкой', 280, 'пирог ягодный.png', 600, 230),
(3, 'Тарт с лесными ягодами', 'Песочный тарт, крем и свежие ягоды', 240, 'тарт с лес ягод.png', 300, 300),
(3, 'Тарт с черникой', 'Хрустящий тарт, черника в тонком креме', 220, 'тарт с черникой.png', 300, 330),
(3, 'Печенье «Шоколад»', 'Рассыпчатое печенье с бельгийским шоколадом', 55, 'печенье шоколад.png', 80, 450),
(3, 'Овсяное печенье', 'Хрустящее печенье, мёд и изюм', 60, 'овсяное.png', 75, 420);

INSERT INTO reviews (name, email, rating, text, status) VALUES
('Анна', 'anna@mail.ru', 5, 'Лучший багет в городе! Тёплый хлеб и уютная атмосфера.', 'approved'),
('Дмитрий', 'dmitry@mail.ru', 5, 'Круассаны как в Париже. Прихожу каждое утро перед работой.', 'approved'),
('Мария', 'maria@mail.ru', 4, 'Очень уютная пекарня. По утрам бывает очередь, но оно того стоит.', 'approved');

INSERT INTO users (name, email, password_hash, salt, role) VALUES
('Админ', 'admin@hkarusel.ru', '8f307c5c353d9700f188569b48e7fce32ae3dea11f45397ebae7de85503ec264', 'a1b2c3d4e5f60718', 'admin');
