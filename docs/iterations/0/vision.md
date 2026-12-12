# FurniMi - Vision

## Vision statement

A world where furnishing a room never ends in: "it doesn't fit" or "I spent too much".
FurniMi lets anyone plan a space before buying; real dimensions, real prices, real 
stores nearby, and a 2D plan you can drag around until it feels right.

## Product Vision Board

![FurniMi Product Vision Board](vision-board.svg)

The same board as text (the image above is drawn from it):

| Block | FurniMi |
| --- | --- |
| **Vision** | Plan a room before you buy: every piece fits, the total stays on budget, and you know where to get it. |
| **Target group** | **Primary:** people furnishing a new home or rearranging a room they already have (renters, students, first-time buyers) who choose and buy the furniture themselves. **Secondary:** furniture retailers that want shoppers to buy with confidence (in the MVP, three fictional sample retailers). |
| **Needs** | 1. Know before buying that an item fits the room, in real centimetres. 2. See the running total against a budget. 3. Find which nearby store stocks an item. 4. Describe the room in a sentence instead of setting many filters. 5. Keep several layouts of the same room and come back to them. |
| **Product** | A web app with a 2D top-down plan of the room at true scale: a filterable furniture catalog (category, price, style tags), drag and rotate with collision highlights, a budget with a running total, saved layouts, a list of nearby stores sorted by distance, and a sentence that becomes catalog filters. Outcomes O1–O5 in [stories.md](stories.md). |
| **Business goals** | As a company: 1. Become the planning step before a furniture purchase, so shoppers plan in FurniMi and buy at a partner retailer. 2. Earn from retailers, not shoppers: a referral commission per purchase and paid store listings, while planning stays free (post-MVP; the MVP has no payments). 3. Give retailers fewer "it doesn't fit" returns and a better-informed customer, which is what they pay for. 4. For this MVP: show the whole journey (room → catalog → plan → saved layout → where to buy) working end to end on seeded sample data, with automated tests per outcome. No revenue or return-rate figure is claimed. |

## Stakeholders

| Stakeholder | Role | What they want | How the MVP serves them |
| --- | --- | --- | --- |
| Shoppers (primary users) | Plan and buy furniture for one room | Certainty that it fits and stays on budget | O1–O5: rooms in real cm, catalog, 2D plan with collisions and total, saved layouts, nearby stores, sentence filters |
| Furniture retailers | Sell the items; future paying customers and data providers | Shoppers who buy the right item and return less | Items and stores carry the retailer (`source`); in the MVP they are fictional sample retailers, labelled as such |
| Team D (João, Francisca, Nicolas) | Build and run the product | A product that is deployable, tested and honest about its scope | Iterations with a public cut in [stories.md](stories.md), CI and staging/production environments |
| Course teachers | Product owner and assessors | Evidence of value against the MVP and a sound process | Tagged increments, the board, CLAIM.md per iteration |

## Non-goals

These are deliberately not part of FurniMi's MVP (details and what the MVP does instead in [mvp.md](mvp.md#out-of-scope-vision)):

- No accounts, login, sharing or collaborative editing: layouts are single-user.
- No 3D view, walkthrough, wall colours or lighting: the plan is 2D footprints at true scale.
- No generated layouts: a sentence only sets catalog filters (O5); the user places every item.
- No live stock, live prices, maps or routes: stores are a seeded list sorted by straight-line distance.
- No checkout, payments, orders or delivery: FurniMi plans, the user buys elsewhere.
- No multi-room or whole-home plans, CAD export, floor-plan import, AR or photo measuring.
- No native apps and no retailer or admin portal: one web app with seeded data.

## Long-term direction

> Everything in this section is future work. None of it is committed to any
> iteration; it describes where the product could go once the MVP is solid.

In the long run, FurniMi grows from a planning tool into a full planning assistant:

- **3D room customisation** - walk through the room in 3D, change wall colours,
  floors and lighting, and see furniture at true scale instead of as 2D footprints.
- **Collaborative planning** - share a room with flatmates, a partner or a designer,
  edit the same layout together and comment on choices.
- **Layouts from a sentence** - describe the room you want ("a cosy Nordic bedroom
  for under €500, with space for a desk") and get a complete suggested layout
  that already fits the room and the budget.
- **Live stores, maps and routes** - go beyond the MVP's list of nearest stores:
  live stock and prices from each store, the stores on a map, and a route to
  pick everything up.

These features depend on things the MVP deliberately does not build: user accounts,
real-time sync, a 3D engine, autonomous LLM generation and live store data.

## The MVP is honest

The MVP does not try to be a small version of everything above. It is a small
catalog, a 2D plan, and persistence you can trust - outcomes O1 to O5 in
[mvp.md](mvp.md):

- create a room with real dimensions and a location (O1);
- browse a furniture catalog, see the nearest stores that stock each item,
  and add items to the room (O2);
- see a 2D floor plan with collisions highlighted and a running total cost (O3);
- save and reload layouts (O4);
- describe what you want in a sentence and get catalog filters applied (O5).

O5 is the closest the MVP gets to "layouts from a sentence": a sentence becomes
catalog filters, never a generated layout. The stores in O2 are a list of
seeded stores sorted by distance, not a map.