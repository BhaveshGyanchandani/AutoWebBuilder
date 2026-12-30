# Improvements

What could be added or made better, grouped by who it helps. Size: **S** under half a day of work,
**M** about a day or two, **L** longer. "Needs you" means an account, API key or decision.

## Batch 1

- [x] Admin badge and an **Enquiries** screen for the platform owner (S)
- [x] Download orders, customers and enquiries as a spreadsheet file (S)
- [x] **Questions and answers** block that opens and closes (S)
- [x] Builder: Ctrl+S saves, and the top bar stays usable in a narrow window (S)

## Batch 2

- [x] Copy a page; search title and description per page; WhatsApp button
- [x] Picture library
- [x] Price list, team and opening hours blocks
- [x] Animations, hover effect and phone-only spacing and text size

## Page builder

- [x] Builder for the other shop designs, not only Golden Crust (L)
- [x] Style library: ready-made looks for buttons, headings, cards, pictures, sections, header and footer
- [x] Whole-page designs, a single top bar and a Full view
- [ ] HTML editing as a "Custom block", with cleaning of pasted code (M)
- [ ] More blocks: video, map, countdown, logo strip (M)
- [ ] Autosave of a draft, so a closed tab loses nothing (M)

## Shop (what shoppers see)

- [ ] Online payments, e.g. Razorpay or Stripe (L, needs you)
- [ ] Order confirmation and status emails (M, needs you: email provider)
- [ ] "Order on WhatsApp" button on each product (S)
- [ ] Discount codes (M)
- [ ] Delivery charges, delivery areas and pick-up time slots (M)
- [ ] Product options such as size, flavour and message on the cake (L)
- [ ] Order tracking page for shoppers (M)
- [ ] Product reviews (M)

## Owner dashboard

- [ ] Sales figures and best sellers on the home screen (M)
- [ ] Low-stock alerts (S)
- [ ] Printable order slip and invoice (S)
- [ ] Staff accounts with limited rights (M)
- [ ] Visitor statistics (M, decision needed: which service, and cookie consent)

## Before real customers use it

- [ ] Email verification and password reset (M, needs you: email provider)
- [ ] Two-step sign-in for admins (M)
- [ ] Rate limits shared between servers (S, needs you: Redis)
- [ ] Job queue for publishing, so a restart loses nothing (M)
- [ ] Try the Vercel, GitHub and S3 connections against real accounts (S, needs you: tokens)
- [ ] Virus scanning of uploads (M)
- [ ] Backups of the database, and a tested restore (S)
- [ ] Privacy policy, terms and refund pages for each shop (S)

## Compared with WordPress

The aim: what a small shop uses WordPress for, but cheaper to run and faster to set up.

**Already here:** drag-and-drop pages, ready-made sections and saved designs, menus and extra pages, colours
and fonts, version history, custom CSS, picture cropping, products, stock, orders, and publishing as static
pages (nothing to patch on the live shop, and very little server needed).

**What WordPress users would still miss, in the order worth building:**

- [ ] Blog or news posts (M)
- [ ] Forms the owner can design, with replies saved in the dashboard (M)
- [ ] Redirects from old page addresses (S)
- [ ] Connect the owner's own domain from the dashboard (M, needs you: provider account)
- [ ] Import products and pages from an existing WordPress or WooCommerce site (M)
- [ ] Add-ons the platform owner switches on per shop, in place of third-party plugins (L)

**To back up "cheaper and faster":** measure page load (Lighthouse) for a published shop against a typical
WooCommerce shop, and work out the monthly hosting cost per shop.
