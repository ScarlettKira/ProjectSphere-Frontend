# Frontend API layer

Import endpoint helpers from the barrel module:

```js
import { listProjects, login, toggleBookmark } from './api/index.js';
```

Set `VITE_API_BASE_URL` in a local `.env` file when the PHP backend is hosted
somewhere other than `http://localhost/project_sphere_backend`.

## Covered backend routes

- Backend info: `GET index.php`
- Auth: register, login, logout, and current user
- Projects: list, details, create, update, and delete
- Categories: list
- Bookmarks: list and toggle
- Favorites: toggle
- Collaborators: add and remove
- Dashboard: summary, trending projects, and recent projects

All requests include cookies for the PHP session. Failed requests throw
`ApiError`, which exposes `status`, backend validation `errors`, and the full
backend `response` payload.
