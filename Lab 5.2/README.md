# Lab 5.2 - Pixell River Financial: Paginated Data

Extends Lab 5.1. Same app, same database, same Clerk
sign-in, plus pages for the employee and role lists, so
each request returns a small set of rows at a time.

This lab is on the `fs_lab-5.2` branch, not on `main`. Main still
has Lab 5.1 only. Merge into `main` when ready to submit, since
only `main` is assessed. The submission also needs a link to the
Vercel deployment of the front-end.

## What changed

- Paginated lists (Lab 5.2):
  - GET `/api/employees` and GET `/api/roles` take
    `?page=` (first page is 1) and `?limit=` (1 to 50,
    default 8) and return
    `{ data, page, limit, total, totalPages }`.
    Bad values get a 400. The employee filters
    (`?department=`, `?roleId=`) still work, and the
    total counts the filtered rows.
  - Both pages show 8 entries at a time, with Previous /
    Next buttons and a "Page X of Y" label. The buttons
    are disabled on the first and last page.
- Clerk is installed and set up on both sides:
  - Back-end: `@clerk/express`. `clerkMiddleware()` runs when
    `CLERK_SECRET_KEY` is set in `backend/.env`.
  - Front-end: the Clerk JS SDK loads from the CDN in
    `frontend/js/auth.js`, using the publishable key in
    `frontend/js/config.js`.
- Log in / log out is on the navigation, on both pages.
- Two pages now: `index.html` (Employees) and `roles.html`
  (Roles), with a link between them in the navigation.
- Entry forms, one on each page:
  - Employees page: add an employee (first name, last name,
    department, role).
  - Roles page: add a role (title, description, category).
  - When not logged in, each form is replaced by a small box
    with a link to log in.
- New POST routes, both need a signed-in user:
  - POST `/api/employees` - creates an employee, returns 201.
    The id is the next `emp-NN`.
  - POST `/api/roles` - creates a role, returns 201. The id is
    built from the title, e.g. `role-vp-operations`.
  - A POST without a valid session token gets 401. GET routes
    are unchanged and stay open.
- The front-end sends the Clerk session token as a
  `Bearer` token on every POST.

## Lab 5.2 - Paginated Data

What change I wanted to make: The employee and role lists used to come back from the back end in one big response, with every row at once. That is fine while the tables are small, but it does not scale, and it makes the page do all the work of showing a long list. I wanted the back end to hand out the data a page at a time instead, so each request returns only a small set of rows plus the numbers the front end needs to know where it is. The front end then asks for one page at a time and lets the user move between pages with Previous and Next buttons.

What tools I used: I did not add a new library for this. The paging is done with tools the app already had: Prisma on the back end and plain JavaScript on the front end. Prisma's findMany takes skip and take, so the repository skips the rows from earlier pages and takes only the rows for the page asked for, and count gives the total number of rows after the filters are applied. Zod checks the page and limit values from the query string and rejects bad ones with a 400. On the front end, URLSearchParams builds the ?page= and ?limit= part of the request, and the page buttons call the same list code with a different page number.

How this change affects the user experience: Each list page now shows eight entries at a time instead of the whole list, with a line under the list saying which page you are on, like Page 1 of 2, and Previous and Next buttons to move through it. The buttons are greyed out when there is nowhere to go, so you cannot go before the first page or past the last one. The lists feel shorter and easier to read, and the page loads less data on each visit. The entry forms still work the same way, and the department and role dropdowns still show every option, so adding an employee or a role feels no different than before.

How this change affects my understanding of the app: Before this lab I thought of the list endpoints as just returning everything the database had, and the front end as showing whatever came back. Now I see the two sides as agreeing on a small contract: the back end decides how many rows a page holds and counts the total, and the front end only has to ask for a page number and read the numbers it gets back. Splitting the work that way made the code clearer too, because the counting and the skipping live in the repository and the service, while the buttons and the page label are the only new parts of the front end. It also showed me why real apps page their data instead of sending a whole table on every request.

## Clerk keys

Create an application in the Clerk Dashboard (free plan) and
copy the keys from its API keys page:

- Back-end: put `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`
  in `backend/.env` (see `.env.example`). Never commit them.
- Front-end: put the publishable key in
  `frontend/js/config.js` as `CLERK_PUBLISHABLE_KEY`.

Without the keys, the app still runs and shows the directory,
but sign-in stays off and POSTs answer 401.

## API

Base URL: `http://localhost:3000`

- GET `/health` - `{ "status": "ok" }`
- GET `/api/employees` - page of employees, optional
  `?department=` and `?roleId=` filters, plus
  `?page=` (default 1) and `?limit=` (default 8, max 50).
  Returns `{ data, page, limit, total, totalPages }`.
- GET `/api/employees/:id` - one employee
- POST `/api/employees` - signed-in users only
- GET `/api/roles` - page of roles, with `?page=` and
  `?limit=` like above. Returns
  `{ data, page, limit, total, totalPages }`.
- GET `/api/roles/:id` - one role
- POST `/api/roles` - signed-in users only

## Run it

```bash
cd backend
cp .env.example .env
# put DATABASE_URL and the Clerk keys in .env, then:
docker compose up -d
npm install
npm run db:deploy
npm run db:seed
npm run dev
```

Front-end, in a second terminal:

```bash
cd ../frontend
npx serve . -l 5500
```

Then open http://localhost:5500 (Employees) or
http://localhost:5500/roles.html (Roles).

## Quick checks

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/employees
curl "http://localhost:3000/api/employees?page=2&limit=8"
curl http://localhost:3000/api/roles
# no token, should be 401:
curl -X POST http://localhost:3000/api/employees -H "Content-Type: application/json" -d '{"firstName":"Test","lastName":"User","department":"Information Technology","roleId":"role-network-admin"}'
```
