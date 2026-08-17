CREATE DATABASE IF NOT EXISTS project_sphere
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE project_sphere;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS collaborators;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS favorited_projects;
DROP TABLE IF EXISTS saved_projects;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
    user_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    profile_image VARCHAR(255) DEFAULT NULL,
    bio TEXT DEFAULT NULL,
    major VARCHAR(120) DEFAULT NULL,
    roll_number VARCHAR(80) DEFAULT NULL,
    batch VARCHAR(255) DEFAULT NULL,
    birthday DATE DEFAULT NULL,
    address VARCHAR(255) DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
    category_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE projects (
    project_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    category_id INT UNSIGNED NOT NULL,
    title VARCHAR(180) NOT NULL,
    tagline VARCHAR(255) DEFAULT NULL,
    description TEXT NOT NULL,
    technologies_used VARCHAR(500) DEFAULT NULL,
    github_link VARCHAR(500) DEFAULT NULL,
    demo_link VARCHAR(500) DEFAULT NULL,
    demo_video_url VARCHAR(500) DEFAULT NULL,
    image VARCHAR(255) DEFAULT NULL,
    gallery_images JSON DEFAULT NULL,
    batch_year SMALLINT UNSIGNED NULL,
    semester TINYINT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    status ENUM('public','private') NOT NULL DEFAULT 'public',

    CONSTRAINT fk_projects_user
      FOREIGN KEY (user_id) REFERENCES users(user_id)
      ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT fk_projects_category
      FOREIGN KEY (category_id) REFERENCES categories(category_id)
      ON DELETE RESTRICT ON UPDATE CASCADE,

    INDEX idx_projects_user (user_id),
    INDEX idx_projects_category (category_id),
    INDEX idx_projects_batch_semester (batch_year, semester),
    INDEX idx_projects_status_created (status, created_at),
    FULLTEXT INDEX ft_projects_search (title, tagline, description, technologies_used)
) ENGINE=InnoDB;

-- Saved_Projects is used as Bookmarks in the UI.
CREATE TABLE saved_projects (
    save_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    project_id INT UNSIGNED NOT NULL,
    saved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_saved_user
      FOREIGN KEY (user_id) REFERENCES users(user_id)
      ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT fk_saved_project
      FOREIGN KEY (project_id) REFERENCES projects(project_id)
      ON DELETE CASCADE ON UPDATE CASCADE,

    UNIQUE KEY uq_saved_user_project (user_id, project_id),
    INDEX idx_saved_project (project_id)
) ENGINE=InnoDB;

-- Favorited_Projects is used as Likes/Favorites in the UI.
CREATE TABLE favorited_projects (
    user_id INT UNSIGNED NOT NULL,
    project_id INT UNSIGNED NOT NULL,
    favorited_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id, project_id),

    CONSTRAINT fk_favorite_user
      FOREIGN KEY (user_id) REFERENCES users(user_id)
      ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT fk_favorite_project
      FOREIGN KEY (project_id) REFERENCES projects(project_id)
      ON DELETE CASCADE ON UPDATE CASCADE,

    INDEX idx_favorite_project (project_id)
) ENGINE=InnoDB;

CREATE TABLE collaborators (
    user_id INT UNSIGNED NOT NULL,
    project_id INT UNSIGNED NOT NULL,
    role VARCHAR(100) NOT NULL DEFAULT 'Member',
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id, project_id),

    CONSTRAINT fk_collaborator_user
      FOREIGN KEY (user_id) REFERENCES users(user_id)
      ON DELETE CASCADE ON UPDATE CASCADE,

    CONSTRAINT fk_collaborator_project
      FOREIGN KEY (project_id) REFERENCES projects(project_id)
      ON DELETE CASCADE ON UPDATE CASCADE,

    INDEX idx_collaborator_project (project_id)
) ENGINE=InnoDB;

CREATE TABLE notifications (
    notification_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    recipient_user_id INT UNSIGNED NOT NULL,
    actor_user_id INT UNSIGNED NOT NULL,
    project_id INT UNSIGNED NOT NULL,
    type VARCHAR(40) NOT NULL DEFAULT 'project_like',
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notification_recipient FOREIGN KEY (recipient_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_notification_actor FOREIGN KEY (actor_user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_notification_project FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
    INDEX idx_notifications_recipient_read_created (recipient_user_id, is_read, created_at)
) ENGINE=InnoDB;

INSERT INTO categories (category_name) VALUES
('Artificial Intelligence'),
('Web Development'),
('Mobile Application'),
('UI/UX Design'),
('Data Science'),
('Robotics'),
('Engineering'),
('Cybersecurity'),
('Internet of Things'),
('Software Development'),
('Game Development'),
('Other');

-- Demo user password is: Password123!
-- Replace this account before production.
INSERT INTO users (username, email, password, bio)
VALUES (
  'johnjohn',
  'john@university.edu.mm',
  '$2y$10$jjTq8LLGDDnPv7B4gFUqF.E9W8gqPh6Md6VdCFc6M5bxuA2xDss6K',
  'Computer Science student and project creator.'
);
