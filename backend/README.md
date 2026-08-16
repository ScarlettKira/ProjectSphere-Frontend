# Project Sphere PHP + MySQL Backend

This backend matches the supplied Project Sphere ER diagram and UI screens.

## Included features

- Register, login, logout, and current user session
- Authenticated user profile updates, including profile-image upload
- Project listing, search, category filter, details, create, update, and delete
- Project thumbnail and up to five gallery images
- Bookmarks using `saved_projects`
- Likes/favorites using `favorited_projects`
- Project collaborators and roles
- Dashboard totals, trending projects, and recent projects
- PDO prepared statements, password hashing, upload type/size validation

## Requirements

- PHP 8.1+
- MySQL 8+
- Apache/XAMPP/WAMP/MAMP
- PHP extensions: PDO MySQL, fileinfo

## Installation

1. Copy `project_sphere_backend` into:
   - XAMPP: `htdocs/project_sphere_backend`
   - WAMP: `www/project_sphere_backend`

2. Open phpMyAdmin and import `database.sql`.

3. Edit `config/database.php`:
   ```php
   const DB_HOST = '127.0.0.1';
   const DB_PORT = '3306';
   const DB_NAME = 'project_sphere';
   const DB_USER = 'root';
   const DB_PASS = '';
   ```

4. Edit `BASE_URL` in `config/config.php` when the folder or domain is different.

5. Make these folders writable:
   - `uploads/projects`
   - `uploads/profiles`

6. For an existing database, run `migrations/001_add_user_profile_fields.sql` once.

7. Test:
   `http://localhost/project_sphere_backend/`

## Important database note

The diagram contains both `Saved_Projects` and `Favorited_Projects`.

- `Saved_Projects` = bookmark icon in the UI
- `Favorited_Projects` = heart/like icon in the UI

Composite/unique keys were added to prevent duplicate bookmarks, favorites, and collaborators.

## Example JavaScript login

```js
const response = await fetch(
  "http://localhost/project_sphere_backend/auth/login.php",
  {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      login: "john@university.edu.mm",
      password: "Password123!"
    })
  }
);

const result = await response.json();
console.log(result);
```

## Example project list

```js
const response = await fetch(
  "http://localhost/project_sphere_backend/projects/index.php?search=robot&category_id=6",
  { credentials: "include" }
);

const result = await response.json();
console.log(result.data.projects);
```

## Example upload project

Use `FormData` because project images are files:

```js
const form = new FormData();
form.append("title", "Aero-Drone V2");
form.append("tagline", "Energy-efficient smart drone");
form.append("description", "A lightweight drone project.");
form.append("category_id", "7");
form.append("technologies_used", "Arduino, C++, IoT");
form.append("github_link", "https://github.com/example/project");
form.append("demo_link", "https://example.com/demo");
form.append("status", "public");
form.append("image", thumbnailInput.files[0]);

for (const file of galleryInput.files) {
  form.append("gallery_images[]", file);
}

const response = await fetch(
  "http://localhost/project_sphere_backend/projects/create.php",
  {
    method: "POST",
    credentials: "include",
    body: form
  }
);

console.log(await response.json());
```

## Example bookmark toggle

```js
await fetch(
  "http://localhost/project_sphere_backend/bookmarks/toggle.php",
  {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: 1 })
  }
);
```

## Example favorite toggle

```js
await fetch(
  "http://localhost/project_sphere_backend/favorites/toggle.php",
  {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ project_id: 1 })
  }
);
```

## Example collaborator add

```js
await fetch(
  "http://localhost/project_sphere_backend/collaborators/add.php",
  {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      project_id: 1,
      member: "sarah@university.edu.mm",
      role: "UI Designer"
    })
  }
);
```

## Production reminders

- Change the demo user and password.
- Use HTTPS.
- Set a strong database password.
- Add CSRF tokens to state-changing form requests.
- Restrict CORS to your real frontend domain if frontend and backend use different domains.
- Store uploads outside the public folder or serve them through controlled endpoints for stricter security.
