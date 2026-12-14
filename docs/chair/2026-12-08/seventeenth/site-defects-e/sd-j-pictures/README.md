# The Surveyor's tab on a phone: today and built (SITE-DEFECTS J, form B)

Two pictures, one for a 390 by 844 phone and one for a 360 by 640 phone. Each shows the top of five pages, Today on the left and Built on the right, with a line under each saying whether the tab lies over any button or link.

Today, on a phone, the "Ask the Surveyor" tab sits on the left edge just under the top bar, and on a settlement just made, on a compendium page and on a gallery collection page it lies on top of the page's own Back button: a tap on Back opens the chat instead of going back.

Built, the tab hangs from the foot of the top bar, a little left of the middle of the screen. It lies over no button or link on any page, and no page's button has moved. Its size, its words and its look are the same as before. On a desk or a wide screen nothing changes.

How they were made: `../tools/sd-j-pictures.cjs`, at a phone's size with touch, signed in through the test build's own stand-in account (no real account), each page at its top. Today is the lane at 428c104c3d (the site-defects lane merged into the fifth join), Built is c12f558f45; both served by the development server (`vite --mode e2e`), because a production build of the joined tree shows a blank page (said to the chair, 2026-12-14). Nothing was laid on by an injected style.
