# Eumo Individual Portfolio

**Author:** Zhenyao Wang. Eumo is a joint project with Yun Ye.

- `index.html` is the published portfolio at `/portfolio/`.
- Desktop chapters are sized to the viewport. The lower-right arrows move through them in order. Long content can still scroll at smaller viewport heights and higher zoom.
- The Need Key sits under the opening product images. Each product image opens its corresponding feature in the walkthrough after the research and iteration sections.
- Open `Eumo_Individual_Portfolio_Editable.html` in a browser to edit text or add images locally.
- The physical prototype photos are prefilled. Replace a photo and update its caption as needed. Add TA credit where applicable.
- Save an editable snapshot, then use **Export fixed HTML** when the portfolio is ready to submit. The exported copy contains its own assets and has no editor controls. Retain that file as submitted.
- To rebuild the download artifacts from source, run `python3 portfolio/export.py /path/to/downloads` from the repository root.

## V1 handoff

V1 has 14 numbered pages. The competitive research page groups online study and timers separately from physical toys and digital companions. The iteration overview uses original archive screenshots and links to the full September–November sequence. The Business Model page carries over the original presentation's proposed revenue streams.

The current 17-page portfolio ends with Market Rollout and Credits. Product Features is followed by the three physical prototype stages (`#objects`, page 13), the fit and assembly revisions (`#physical-assembly`, page 14) and the exterior and exploded concepts (`#canele-concept`, page 15). The iteration timeline links directly to the physical process. The V1 archive retains the original page order.

## Image evidence

| Asset | Capture or source |
| --- | --- |
| `early-concept.png` | Original LOOP PET landing-page screenshot, copied from `desktop_top.png` in the supplied October archive. |
| `early-companion.png` | Interactive LOOP PET soft prototype archive. Captured in isolated Chromium. |
| `early-physical-concept.png` | Original LOOP PET archive’s desk, wrist and bag form studies. |
| `physical-controls.jpg`, `physical-touch.jpg`, `physical-enclosure.jpg` | Yun Ye’s *Eumo / Canele Prototype Book*, p. 5, cross-checked against the *Physical Prototype Grouping Sheet*. These are prototype photos, scaled for the web. The final image shows printed parts. |
| `physical-keychains.jpg`, `physical-toppers.jpg` | Yun Ye’s Prototype Book, p. 7. The photographs show the beaded keychain prototypes and separate physical toppers. |
| `physical-shell-cad.png`, `physical-button-cad.png` | Yun Ye’s Prototype Book, p. 9. CAD images of screen retention, rear cover and the V12 two-piece button. Fit observations are documented on p. 12. |
| `canele-concept-exterior.png`, `canele-concept-exploded.png` | Yun Ye’s Prototype Book, p. 16. AI-assisted illustrations showing intended form and part relationships. Electronics are schematic. |
| `keychain-lavender.png` | Retouched from the supplied team prototype photo. |
| `canele-yellow.png` | Product visualization based on the enclosure model and yellow working-prototype photo. |
| `early-pixels.png` | Preserved LOOP PET Pixel v1 development preview. |
| `focus.png`, `goal-review.png` | Product commit `f096ce4`, staged isolated save and test timer. |
| `current-shared.png`, `current-record.png` | Product commit `f096ce4`, two local demo accounts using the actual shared API and database fixture. |
| `study-room-join.png`, `study-room-running.png` | Two local demo accounts using the real Together flow and database. The six-person classroom limit comes from the December team update. The screenshots document the two-person interface. |
| `companion-chat.png`, `current-home.png` | Product commit `f096ce4`, current interface with a staged conversation and a separate staged home save. External services were disabled for the captures. |
| `current-setup.png`, `current-music.png`, `floating-mole.png` | Current product interface captured with staged saves. The floating panel is an actual Chromium Document Picture-in-Picture window. |
| `brief-focus-night.png` | Night-mode Focus screenshot supplied by Zhenyao Wang for the Need Key page. |
| `wardrobe.png` | Product screenshot from the joint Eumo presentation assets. |
| `iteration-shop.png` | October Eumo v2 archive, `docs/images/eumo-v2-shop.png`. |
| `iteration-floating.png`, `iteration-woodland.png`, `iteration-flower.png`, `iteration-burrow.png` | November development captures from `docs/images/`: `eumo-floating-crisp.png`, `eumo-woodland-day.png`, `eumo-flower-day.png`, and `eumo-burrow-personalized.png`. |
| `reference-study.png`, `reference-pet.png`, `competitor-reference-illustrations.png`, `reference-mole.png` | Copied from the original Eumo presentation. The Pomodoro and Cat On Chair illustrations share the reference sprite. See `present/THIRD_PARTY.md` for image provenance. |
| `folio-shovel.png`, `folio-pickaxe.png` | Eumo's original Garden shovel and Focus pickaxe artwork, rasterized for the page numbers. |
| `rollout-campus.png`, `rollout-checklist.png` | Eumo's original mole artwork with new pixel props for campus outreach and the market test. |
| `rollout-laptop.png` | Eumo’s original `rog-laptop` collectible, rendered from `treasures.js`. |

The iteration timeline uses the author's estimate of roughly 40–50 working versions. September reflects the author's account of the initial brief. The earliest dated LOOP PET archive is from October, and the Git history provides evidence for the selected October and November milestones.

The portfolio includes the original physical prototype photographs and V12 CAD evidence. The 11 December prototype record describes fit feedback and designer-reported synchronization. A final assembled photograph and quantitative Canele hardware acceptance results are still pending.
