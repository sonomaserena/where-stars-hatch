# Meshy: what Serena's plan gives us

The one place for the plan, the credits and the prices. Checked December 24, 2026, against Serena's screenshots, the account itself through the Meshy connection, and Meshy's help pages. Check the live balance before spending. The permission is [D-113](../design/decisions.md#d-113--meshy-carries-on-with-premium).

## The plan

**Premium**, since December 24, 2026. $22.64 for the first month, then $40 a month.

- 3,000 general credits and 900 agent credits a month. Meshy calls that up to 390 assets.
- 30 jobs at once, 12 free retries a job, a higher place in the queue, 80% faster generation, and new features early.
- Unlimited downloads, which cost no credits.
- Everything in Pro, plus four free images a day in the Creative Lab and $30 in shipping coupons for printed keychains.
- Finest settings allowed: 4K for shapes, 8K for textures.

## Two kinds of credits

On December 24 there were 2,935: **2,165 general** and **770 agent**.

| | General | Agent |
| --- | --- | --- |
| Where they work | Everywhere, including from a coding session | Only in Agent chats on Meshy's site or phone app, and in Meshy Desktop |
| Who can spend them | Claude, Codex or Serena | Serena |

The balance tool in a coding session shows only the general ones. A total lower than the one on Serena's screen isn't missing credits.

**They don't pile up.** On the monthly date the balance is topped up to the plan's allowance, and what's unspent isn't added on top. Upgrading moves that date to the day of the upgrade, so it should be the 24th. That's worked out from Meshy's rules, not seen on the account: Settings → Subscription shows the real date. If the plan is cancelled, unspent monthly credits go when the paid month ends. Bought packs and reward credits stay.

## What things cost

From a coding session, in general credits. A job that fails is refunded.

| Job | Credits |
| --- | --- |
| Sculpt from words, one picture, or two to four views (Meshy 7.5), no texture | 20 |
| Low-poly shape: T3 Preview / T2.5 or T2 | 10 / 5 |
| Finer sculpt, 2K or 4K, on top of the 20 | 5 |
| Texture: 2K or 4K / 8K | 10 / 15 |
| Change the triangle count | 5 |
| Set a real size | 1 |
| Check whether something can be rigged / rig it | 1 / 5 |
| Apply a movement from the library | 3 |
| Make a movement from words, 2 to 10 seconds: Swift / Prime | 3 / 10 |
| Raised or carved plaque from a photo | 20 |
| Picture from words / from a picture | up to 9 / up to 12 |

## What it can do from a coding session

- **Shapes.** Several views go to Meshy 7.5 or 7 only. Low-poly shapes and the finest 4K sculpts take one picture. Low-poly ones can be made to a triangle count, up to 30,000. Others can be brought down to as many as 300,000.
- **Textures** from words or a picture, with the bumps and shine or as flat colour. It can texture a file we made ourselves, up to 100 MB.
- **Skeletons** for people and four-legged animals, in Mixamo, Unreal, Unity, Blender or five other layouts, with finger bones when the fingers are clearly apart. Movements made from words only work on people.
- **Downloads** as GLB, FBX, OBJ, USDZ, STL, 3MF or Blender files. Each job lists which it offers.

Only on Meshy's own site, as far as its help pages show: Meshy Edit (20), unwrapping (5), a movement from a video (5 a second), 3D-print repairs (10), video (20 to 330), and the Creative Lab.

## In this project

- What we've learned about settings is in [From sheet to sculpt](../asset-foundry/make-a-resident/references/sculpting.md). Residents still use the shared resident bones, not a generic Meshy template. **D-194 (December 31, 2026):** the founder approved evaluating Meshy's own auto-rigging capability before adopting another auto-rigger. On one newly assigned, compatible, artistically approved sculpt with suitable open neutral pose/clear limbs, check the current connector supports the actual model, retrieval, face/pose limits, included credit balance and rights; as documented, the [rigging check](https://docs.meshy.ai/en/api/rigging-check) is 1 credit and the [rigging task](https://docs.meshy.ai/en/api/rigging) 5 (verify current costs). Only proceed in a separately authorized build within its existing included-credit budget and when the check says the model is suitable. Compare the editable result with our proven Blender skeleton and weights: rest alignment, axes, scale, joint names and inverse binds, deformations, paw/hand placement and special bones. Map or transfer useful weights/pivots to the required rig; never substitute a generic skeleton for the player/resident or species contract. If incompatible, keep the proven manual/rig.py route; do not run repeated paid trials. [UniRig](https://github.com/VAST-AI-Research/UniRig) is a reserve research option, not a dependency; its CUDA requirements and model rights must be checked if genuinely needed. Meshy rigging remains unqualified for WSH, not a mandatory expense, and D-187 Bear remains held.
- Thin things vanish or fuse, so leaves, grass and rods are built by hand. Meshy suits solid things: trunks, stones, mushrooms, lanterns, props and people.
- A sculpt is raw material. The approved art still leads (D-075).
- Save every model here the day it's made, with its task record, and tell Serena what was spent.

**Not tried by us:** the 2K and 4K sculpts, 8K textures, Meshy's rigging and movements, and the Agent. We also don't know whether the free retries work from a coding session.

**Sources:** [how credits work](https://help.meshy.ai/en/articles/9991981-how-do-meshy-credits-work), [resets](https://help.meshy.ai/en/articles/9991991-when-will-my-credits-reset), [changing plans](https://help.meshy.ai/en/articles/10853025-what-happens-to-my-credit-balance-if-i-change-my-plan), [comparing plans](https://help.meshy.ai/en/articles/12062933-which-meshy-plan-is-right-for-you-free-vs-pro-vs-premium-vs-ultra), [prices](https://help.meshy.ai/en/articles/10000507-how-many-credits-does-each-generation-task-cost).
