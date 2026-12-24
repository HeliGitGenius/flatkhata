# FlatKhata

A shared expense ledger for flatmates. Add what each person paid, and FlatKhata works out who owes whom and the few payments needed to settle everything.

**Live demo:** https://flatkhata.onrender.com (free hosting, so the first load can take about a minute)

**The problem:** in a shared flat one person pays the rent, another pays for groceries, and not everyone is part of every expense. After a month nobody is sure who owes what. A notes app or a WhatsApp chat keeps the list but does not do the maths.

![The khata book opening to show the groups page](docs/screenshots/opening.gif)

![Group page with balances, settlements and expenses](docs/screenshots/group.png)

## Features

- Create a group and add or remove members
- Add, edit and delete expenses, split equally between all or only some members
- See balances laid out like a khata: who owes on one side, who gets back on the other
- Get a short list of payments that settles everyone, and mark each one as paid
- Undo a payment that was recorded by mistake
- Filter expenses by category
- See how much was spent in each category
- Works on phones

| Home                                    | Phone                                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------- |
| ![Home page](docs/screenshots/home.png) | <img src="docs/screenshots/mobile.png" alt="Group page on a phone" width="240"> |

## Technologies

| Part     | Used                                                          |
| -------- | ------------------------------------------------------------- |
| Database | MongoDB with Mongoose                                         |
| Backend  | Node.js, Express 5                                            |
| Frontend | React 19, React Router, Vite, plain CSS                       |
| Testing  | Node's built-in test runner, Supertest, mongodb-memory-server |
| Tooling  | ESLint, GitHub Actions                                        |

## Architecture

```
React (client)  --/api-->  Express (server)  --Mongoose-->  MongoDB
```

```
client/src
  api/          all calls to the backend
  components/   forms, lists and the balance table
  pages/        HomePage and GroupPage, which load data and pass it down
  utils/        money and date formatting
server/src
  routes/       which URL goes to which controller
  controllers/  read the request, use the models, send the response
  models/       Mongoose schemas and validation rules
  middleware/   loads the group, turns errors into responses
  utils/        balances.js, all the money maths
server/tests/   unit tests for the maths, API tests against a real MongoDB
```

### Design decisions

- **Money is stored in paise as whole numbers.** `0.1 + 0.2` is not exactly `0.3` in JavaScript, so storing rupees as decimals would slowly make balances wrong.
- **Splits never lose a paisa.** ₹100 between three people is 33.34 + 33.33 + 33.33.
- **Balances are calculated, not stored.** They are worked out from expenses and payments on each request, so they cannot go out of step after an edit or delete.
- **Settling up is greedy.** The person who owes most pays the person who is owed most, and this repeats until everyone is at zero. For _n_ people it needs at most _n − 1_ payments. It does not always find the smallest possible number, because that problem is NP-hard.
- **Members are embedded in the group, expenses are a separate collection.** Members are few and always read with the group. Expenses keep growing and are filtered and edited one at a time.

### API

| Method      | URL                                        | What it does                                             |
| ----------- | ------------------------------------------ | -------------------------------------------------------- |
| GET, POST   | `/api/groups`                              | List or create groups                                    |
| GET, DELETE | `/api/groups/:groupId`                     | Read or delete a group                                   |
| GET         | `/api/groups/:groupId/summary`             | Total, balances, category totals and suggested payments. |
| POST        | `/api/groups/:groupId/members`             | Add a member                                             |
| DELETE      | `/api/groups/:groupId/members/:memberId`   | Remove a member who has no expenses or payments          |
| GET, POST   | `/api/groups/:groupId/expenses`            | List (optional `?category=Food`) or add expenses         |
| PUT, DELETE | `/api/groups/:groupId/expenses/:expenseId` | Edit or delete an expense                                |
| GET, POST   | `/api/groups/:groupId/payments`            | List or record payments                                  |
| DELETE      | `/api/groups/:groupId/payments/:paymentId` | Undo a payment                                           |

Errors always look like `{ "message": "..." }` with status 400 (invalid input), 404 (not found), 409 (member still in use) or 500.

## Setup

You need [Node.js](https://nodejs.org) 22.12 or newer, and MongoDB running locally or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
git clone https://github.com/HeliGitGenius/flatkhata.git
cd flatkhata
npm install
```

Copy `server/.env.example` to `server/.env`. If you use Atlas, put your connection string in `MONGODB_URI`.

## Run

```bash
npm run seed    # optional, adds a sample group
npm run dev     # starts the backend on port 5000 and the frontend on port 5173
```

Open http://localhost:5173.

To run it as one server, build the frontend with `npm run build` and run `npm start` with the environment variable `NODE_ENV=production`. Express then serves the app on port 5000.

## Tests

```bash
npm test
npm run lint
```

There are 56 tests. The API tests start their own temporary MongoDB, so they never touch your data. The first run downloads MongoDB and can take a few minutes.

The main workflows were also run in Chrome: create a group, add and edit an expense, filter, settle up, undo a payment, delete, plus the error cases (invalid input, broken link, backend stopped).

### Bugs found while testing

| Bug                                                                                    | Fix                                                                            |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| On a phone, Edit looked like it did nothing because the form was further down the page | The form takes focus when editing, which scrolls to it                         |
| A broken link showed "Invalid \_id"                                                    | It now says "This link is not valid"                                           |
| Error messages could appear off screen at the top of a long page                       | The message now sticks to the top of the window                                |
| "Mark as paid" buttons became active again before the updated list arrived             | They stay disabled until the new list is on screen or loading it fails         |
| There was no visible way back from a group to all groups                               | An "All groups" link now sits above the group name                             |
| Adding an expense gave no confirmation                                                 | A short message such as "Added vegetables, ₹640.00" now appears below the form |

## Known limitations

- There is no login. Anyone who can open the app can see and edit every group, so it is not ready for public use with real data.
- Expenses can only be split equally, not by percentage or exact amounts.
- Leftover paise always go to whoever comes first in the split.
- Deleting a group removes expenses, payments and the group in three steps without a transaction.
- If a member is removed at the same moment as an expense is added for them, the expense could be left pointing to a missing member.
- All expenses of a group are loaded at once. A very large group would need paging.
- After marking a payment as paid, keyboard focus is lost because the button disappears.

## AI development experience

I used AI tools throughout this project and treated their output like a teammate's pull request: read it, test it, then accept or reject it.

- **Claude and Claude Code** helped me build the first version and the khata design.
- **Code0** helped me understand, debug, extend, test and review the project. The tasks are listed below.

What I did myself: chose what to build and what to leave out, tested the app by hand, and checked the AI's claims against the code. For example, I noticed that the "Mark as paid" buttons became active too early, broke the code on purpose to prove the tests catch mistakes, and turned down 3 of the 5 review findings.

The look was inspired by Seasoned by Koto Studio, found on Awwwards.

Awwards was used for the khata design.

| Task with Code0                       | How it helped                                                                                                    | What I checked myself                                                                                                                      | Outcome                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| **1. Understanding the payment flow** | Traced "Mark as paid" through the React, Express and MongoDB code, and noticed that `paidRows` was never cleared | Searched `GroupPage.jsx` and confirmed `setPaidRows` was only ever used to add rows                                                        | The list is now cleared after each successful reload               |
| **2. Stopping a double payment**      | Warned that after a failed reload, a paid row could be clicked again                                             | Read `SettleUp.jsx` and confirmed the button was only disabled by `busy`                                                                   | A paid row's button now stays disabled                             |
| **3. Spending by category**           | Built the feature across the API, React and tests                                                                | Removed percentages from its plan because the rounded values added up to 101%. Changed `+` to `-` in the code to check that the tests fail | Shows the total for each category, even when the list is filtered  |
| **4. Filling test gaps**              | Test Writer added 6 tests for payments with outsiders, invalid edits and removing members                        | Removed the member check from `paymentController.js` and saw the new test fail, then put it back                                           | 56 tests, all passing                                              |
| **5. Reviewing before the merge**     | PR Reviewer checked the whole branch and listed 5 findings                                                       | Tested both fixes in the app. Turned down 3 findings, for example the filter one, because the old rows still have valid ids                | Old errors now clear, and payments are announced to screen readers |
