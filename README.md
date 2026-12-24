# IEEE CBIT Student Branch website

The website of the IEEE Student Branch at Chaitanya Bharathi Institute of Technology, Hyderabad.

Live site: https://ieee-cbit-official.vercel.app

It covers the branch, its eleven technical societies, the executive board, events and a photo
gallery. A 3D scene made of small blocks sits behind the pages and changes shape as you scroll.

## Run it locally

You need Node.js (tested with version 22).

```
npm install
npm start
```

Then open http://localhost:3000. The local site uses the same events database as the live one, so
events you add or delete while logged in change the live site too.

| Command         | What it does                            |
| --------------- | --------------------------------------- |
| `npm start`     | Runs the site and reloads when you edit |
| `npm test`      | Runs the tests                          |
| `npm run build` | Builds the finished site into `build/`  |

## Updating content

| To change                          | Edit                                            |
| ---------------------------------- | ----------------------------------------------- |
| Senior board, advisors, board year | `src/data/team.js`                              |
| Societies and their boards         | `src/data/societies.js`                         |
| Contact email, social links, map   | `src/data/site.js`                              |
| Board and society head photos      | `public/images/2026/` (square, same file names) |
| Events and their photos            | Log in on the site, then use Add Event          |

To show a LinkedIn link on someone's card, add `linkedin: "https://..."` to their entry.

## Where things are

- `src/pages`: one file per page
- `src/components`: shared parts such as the menu, team cards, event list and footer
- `src/world`: the 3D scene, scrolling and sound
- `src/features` and `src/services`: login, events and the contact form
- `src/index.css`: all styles

## Built with

React, Three.js, GSAP, Lenis and Supabase.
