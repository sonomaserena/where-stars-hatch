# Where Stars Hatch — Phase 2B: Character, Asset and Mobile Rendering Pipelines

**Research date:** November 30, 2026  
**Status:** Preproduction research; exploratory and non-binding.  
**Scope:** Phase 2 workstreams R1 and R2: character/asset production and mobile rendering/visual quality.  
**Authority boundary:** No repository modification, implementation, procurement, infrastructure provisioning, asset creation, paid-service activation, technology selection, binding production specification, CharacterForge adoption, or player-data transfer has been performed or authorized.  
**Intended repository destination after owner review only:** `research/phase-2/2B-character-asset-and-mobile-rendering-pipelines.md`

**Evidence notation used in this report:** `[S#]` references the standalone source register at the end. “Verified” means directly supported by inspected primary documentation or project evidence. “Documented practice” means a developer or production team reports using the technique. “Vendor claim” means the provider documents a capability without independent project validation here. “Project inference” means the recommendation follows from combining evidence with Where Stars Hatch’s requirements. “Proposed hypothesis” identifies something that must be tested in Phase 3.

## Project findings and character-production discipline

**I. Executive Summary**

Where Stars Hatch can plausibly achieve Celestial Folkcraft without adopting a technically extravagant runtime. The strongest evidence favors concentrating sophistication in **art direction, reusable source assets, deformation quality, material authoring, animation, validation and disciplined optimization**, then keeping runtime rendering deliberately selective. Modern mobile-capable engines already provide compressed textures, instancing/batching, scalable shadows, PBR-derived materials and multiple quality paths; bespoke rendering should therefore earn its place through demonstrated visual benefit on actual phones. Unity/URP, Godot, Babylon.js and PlayCanvas remain appropriate principal investigation candidates established by Phase 2A, while Unreal and current Three.js remain useful strategic comparators rather than presumptive winners or losers. citeturn498498view3turn765710search0turn765710search4turn281383search0turn765710search8

The central production recommendation is a **hybrid family pipeline** rather than one universal character-construction method. Humanoid residents benefit from reusable body/skeleton standards, controlled morphological variation, modular garments and hairstyles, authored corrective deformation and shared animation conventions. Hatchlings can use much simpler bespoke topology and rigs optimized around silhouette, facial expression and emotionally legible motion. Highly distinctive hero residents may justify custom sculpts or topology where reuse harms identity. Continuous meshes and modular assemblies are both legitimate; the historical failure mode in Astral Bloom was fused or poorly controlled topology and deformation, not the mere existence of continuous geometry. CharacterForge’s own stored evidence likewise demonstrates bounded success for reusable humanoid construction while explicitly leaving Blender runtime execution, broader visual quality and production approval unresolved. [S1][S5][S7] citeturn498498view1turn886340view2

For inclusive customization, **tightly coiled hair must be an acceptance test rather than a late variant**. Blender’s current hair-curves system can generate, interpolate and curl guide-driven curves, but exporting runtime hair remains more constrained than authoring it; Blender’s USD exporter, for example, exports only parent hair strands with limited attributes. For a mobile Celestial Folkcraft style, the most promising production hypothesis is therefore a hierarchy of representations: sculpted or curve-generated high-quality source hair, then baked or converted runtime forms using chunky yarn-like curves, low-poly locks/braids/twists, opaque strip geometry or selective cards. Transparent card forests and strand rendering should be considered specialized tools because they increase overdraw, sorting and shading cost. [S8][S9][S10][S11][S24] citeturn517276search0turn517276search3turn517276search5turn765710search9

Celestial Folkcraft materials should similarly be **multi-scale representations**. Silhouette-changing forms—braids, thick yarn, major seams, quilted edges, carved relief, chunky stitches—deserve geometry when visible at gameplay distance. Mid-scale knit, weave, embroidery and wood relief should usually be represented through baked normal/height information plus roughness and color variation. Microfibers should normally live in normal/roughness/fuzz or sheen responses rather than explicit geometry. The strongest practical precedent is Shining Nikki’s mobile textile pipeline, whose art director described modeling actual knit/braid structures to derive accurate normal detail and using Substance Designer for reusable fabric authoring. glTF’s standard PBR model supplies interoperable base color, roughness, metallic, normal and related extensions, while engine-specific shading can add carefully bounded stylization. [S21][S23][S38] citeturn528923search4turn931118search11

A **Blender-centered editable-master workflow** deserves Phase 3 testing because Blender combines modeling, sculpting, armatures, shape keys, Geometry Nodes, hair curves, Python scripting, glTF and USD support without per-seat software cost; artwork produced in Blender is not itself forced under Blender’s GPL. That is a candidate foundation, not an approved tool decision. Maya remains a stronger specialist option where mature character rigging, HumanIK retargeting, pose-space corrective tooling and studio staffing matter more than cost. ZBrush remains compelling for dedicated sculpting and remeshing; Substance Painter/Designer for polished reusable surfaces; Marvelous Designer for garment patterning and fit; and Houdini for high-value procedural environment or batch content when procedural scale justifies its complexity. [S8][S12][S13][S14][S15][S16][S17][S18] citeturn517276search7turn517276search9turn517276search11turn931118search1turn931118search2turn920595search6turn920595search12turn956018search7

AI-assisted generation is currently most credible as **reference generation, draft geometry, material ideation, repetitive processing, motion assistance and validation support**, with human-directed cleanup retained for deforming characters, final topology, silhouette-sensitive assets and representation-sensitive hair. Meshy, Tripo and Hyper3D all document increasingly broad text/image-to-3D, remeshing, texturing or API capabilities, but their commercial terms vary by plan and can change. A 2026 production-oriented study of AI-generated game assets specifically evaluated topology, UVs and post-generation labor because attractive preview geometry alone is insufficient evidence of engine readiness. New research such as Rigel3D shows rapid progress toward rig-aware generated assets, but research performance should not be treated as production proof for this project. [S49][S50][S51][S52][S53] citeturn909097search0turn909097search4turn909097search7turn909097search9turn909097search11

The principal mobile-rendering conclusion is to test **art-directed PBR-derived shading with selective custom terms** before investigating heavier solutions. Opaque geometry, restrained material count, baked detail, limited high-value shadows, controlled atmospheric passes and GPU-friendly repetition align well with the miniature aesthetic. Fur/fuzz can often be suggested through silhouette, roughness, normals and a lightweight grazing-angle response. Transparency is especially dangerous for coiled hair, foliage, atmospheric layers and textile fuzz because blended geometry drives repeated pixel shading and sorting; PlayCanvas explicitly warns against excessive blended mesh instances and expensive post effects, while broader mobile-renderer documentation emphasizes device-specific testing. [S24][S28][S31] citeturn765710search7turn765710search9turn281383search6

The Phase 3 program should therefore compare **equivalent authored assets**, not engine showcase scenes. The same representative humanoid, hatchling, environment, customization set and animation suite should be rendered on named physical devices across shortlisted engines. Measurements should include frame time rather than FPS alone, CPU/GPU breakdown where available, memory, package/download size, thermal degradation over sustained sessions, battery behavior, shader compilation/stutter, asset-import fidelity, iteration latency and visual acceptance at gameplay distance. No universal triangle, texture, draw-call or frame-time budget should be established before this experiment; provisional thresholds proposed below exist only to make comparisons falsifiable.

**II. Professional Character Production**

A professional stylized-character pipeline should start from **character intent and deformation requirements**, not topology. Turnarounds should establish proportions, silhouette, face landmarks, hair massing, garment layering, accessory clearance and required expression range. For residents intended to share clothing and motion, the concept phase should also state which dimensions are allowed to vary—height, torso length, shoulder breadth, limb proportion, face geometry—and which interfaces must remain stable for reuse. That makes downstream retopology, rigging and garment fitting measurable rather than subjective.

For humanoids, the recommended investigation sequence is:

1. approved turnaround/reference;
2. sculpt or controlled base-body deformation;
3. animation-oriented topology;
4. UV/material regions;
5. shared skeletal contract;
6. skinning;
7. deformation test poses;
8. pose-space correctives where needed;
9. garment/hair attachment and collision checks;
10. facial targets;
11. retargeted motion validation;
12. export and runtime validation.

Maya’s Pose Editor demonstrates a mature pose-space-deformation model in which joint transforms drive corrective blend shapes, while tangent-space and transform-space corrective targets address deformation after skinning. Blender supports armatures and shape keys and can export shape keys/morph targets and skinned armatures through glTF. These capabilities support a general principle: **basic skinning should carry routine motion; correctives should repair recurring high-value defects rather than replace sound topology and weights.** [S8][S12][S13] citeturn517276search4turn517276search9turn517276search10

Retopology should remain artist-reviewable. ZBrush’s ZRemesher provides useful automatic topology and preservation controls, but its own documentation acknowledges that resulting edge flow varies by algorithm and input. For expressive faces, shoulders, hips, elbows, knees, hands and garment interfaces, automated retopology should be treated as a starting result requiring deformation review. [S14] citeturn517276search11turn517276search12

Shared humanoid skeletons create strong leverage for animation reuse. Maya HumanIK explicitly supports retargeting between characters of different proportions and skeletal hierarchies after skeleton definition; Houdini KineFX likewise provides procedural rigging and retargeting workflows. Retargetability still does not guarantee equivalent quality across extreme proportion differences, seated interactions, hand-object contacts or garment silhouettes. Phase 3 should therefore validate motion by **character family × activity class**, rather than checking one mascot and extrapolating. [S12][S16] citeturn517276search7turn931118search2

Character classes should use different construction rules:

| Character class | Best candidate construction strategy | Why |
|---|---|---|
| Core humanoid residents | Reusable master-body families + shared skeleton + modular garments/hair + selective morphs/correctives | Maximizes reuse while preserving authored control |
| Distinctive hero residents | Shared rig where feasible; custom topology/proportions when identity requires it | Prevents reuse constraints from flattening character design |
| Hatchlings | Bespoke compact topology and rigs by morphological family | Expression and silhouette matter more than humanoid compatibility |
| Growth-stage hatchlings | Shared landmarks or skeleton where visually coherent; otherwise staged bespoke meshes | Avoids forcing radically different stages through one deformation system |
| Small creatures/props | Minimal bespoke rigs or rigid-part animation | Keeps production burden proportional |
| Background/minor residents | Reused family assets with curated variation | Efficient population without runtime procedural complexity |

CharacterForge is relevant here as **candidate validation infrastructure**, not a production system already chosen. Its README documents read-only inspection/replay, native GLB cleanup, synthetic tests, advanced candidate operations, a 48-artifact CC0 reference library and CF-04/CF-08 humanoid experiments. Its strongest project-specific evidence is that the CF-04 master-body prototype and clothed variant passed the pinned Birdsong suite of 24 motions and seven transitions, while the baseline replacement failed eleven motions; CF-08 is reported at 14,659 triangles and passes the same suite. The repository simultaneously states that advanced-tool real-client replay and Blender runtime verification remain pending and that nothing is production-approved. [S7] citeturn886340view2

Automated character validation should therefore focus on facts computers can test reliably: mesh integrity, degenerate triangles, disconnected islands where unintended, non-finite coordinates, material-slot rules, UV presence, bone-name/schema conformity, weight normalization and influence count, missing animations, bounds, morph-target consistency, garment penetration samples and known pose regressions. Visual tests should then cover silhouettes, facial appeal, hand contacts, skirt/sleeve behavior, hairstyle-body intersections and expression quality. Automated validation should **augment visual acceptance**, particularly because emotional attachment is the project’s first priority.

## Inclusive customization, character families and folkcraft surfaces

**III. Inclusive Customization and Character Families**

Inclusive customization should be designed as a **combinatorial system with bounded interfaces**. A character need not have every body, garment, hairstyle and accessory as an independently sculpted full-body asset. Instead, scalable production comes from separating variation into layers whose compatibility can be validated.

A strong candidate architecture is:

- a small number of body/proportion families;
- bounded continuous morph parameters within each family;
- shared skeletal landmarks;
- interchangeable heads or facial morph sets where technically stable;
- parameterized skin colors in linear space with tested lighting;
- modular opaque hair assets;
- garment categories mapped to compatible body envelopes;
- accessories attached through stable sockets or surface anchors;
- limited corrective variants for difficult combinations.

This avoids exponential asset duplication while retaining meaningful visible diversity. The exact number of body families should remain open until garment and animation tests establish where morphing ceases to preserve fit and appeal.

**Skin representation.** Skin palettes should be evaluated under every representative day/night/weather lighting setup. Darker skin tones are particularly vulnerable to losing facial readability when exposure, rim lighting or specular response is tuned using only light-skinned references. Acceptance testing should cover the whole palette under identical lighting and camera framing. This is an art-direction and validation requirement rather than a demand for a specialized skin renderer.

**Hair representation.** Straight, wavy, curly, coiled, braided, twisted and locked styles should share the same quality bar but need not share the same geometry technique. Blender’s curve tools can generate, interpolate and curl hair curves, which makes them attractive as editable source representations. Runtime conversion should then be chosen by style. [S9][S10] citeturn517276search0turn517276search3

For Celestial Folkcraft, the following hierarchy is especially promising:

| Hair type | Candidate runtime representation | Folkcraft opportunity | Main risk |
|---|---|---|---|
| Straight/wavy | Chunky opaque strips, sculpted locks or sparse cards | Brushed yarn/felt locks | Card transparency/overdraw |
| Loose curls | Opaque curve-derived tubes or sculpted curl clumps | Yarn coils | Triangle growth |
| Tight coils | Low-sided yarn-like curve tubes grouped into clumps | Direct alignment with wool/yarn art direction | Dense silhouettes can become costly |
| Braids | Low-poly braided geometry, potentially generated procedurally then baked/simplified | Braided yarn strongly supports visual identity | Repetition artifacts |
| Locs | Opaque tapered tubes/clumps | Felted/wool rope quality | Collision and shoulder intersections |
| Twists | Paired low-poly strands or sculpted twist clumps | Yarn-twist metaphor | Density |
| Protective updos | Modular rigid/deforming clumps with attachment roots | Handmade sculptural silhouette | Hat/accessory compatibility |

This approach deserves priority over making all hair card-based. Cards remain useful where broad soft silhouettes need low geometry, but high alpha coverage can become fill-rate expensive on mobile. A tightly coiled hairstyle should therefore appear in the **first** Phase 3 representative humanoid, including turning, wind/secondary motion where applicable, hats/accessories and close-up emotional framing.

Garment scaling requires similarly bounded variation. Marvelous Designer provides measurement-driven avatars, fitting suits and auto-fitting, but its documentation notes that auto-fitting can remesh patterns when synchronization is absent, which may destroy established topology. This is useful evidence against assuming a simulated garment can simply be propagated to every body shape and remain runtime-ready. [S18][S19] citeturn920595search6turn920595search12

The most practical hypothesis is therefore to author garments against **representative body-family anchors**, use simulation or fitting tools to generate shape references, then produce controlled runtime meshes with tested weights and selected correctives. Tight garments, skirts, long coats, oversized sleeves and dresses should be separate validation classes because they stress different deformation conditions. Runtime cloth simulation should be reserved for details whose emotional or aesthetic value survives its mobile cost.

**IV. Celestial Folkcraft Materials and Surface Authoring**

Celestial Folkcraft should operate as a formal **material-and-shape language**, with reusable definitions for scale, roughness, fibers, stitch density, edge softness, paint wear and carving depth. That discipline matters more than any single shader.

A proposed visual hierarchy is:

| Detail scale | Preferred representation | Examples |
|---|---|---|
| Silhouette / > several screen pixels | Geometry | Thick yarn, braid silhouette, wooden trim, large seams, chunky embroidery |
| Mid-frequency surface relief | Normal/height bake + roughness | Knit loops, weave, carved grain, felt compression |
| Microstructure | Roughness, normal, sheen/fuzz term | Wool fiber breakup, soft fabric grazing response |
| Color variation | Base color / vertex color / procedural parameter | Dyed yarn variation, hand-painted wood |
| Occluded contact richness | AO or baked cavity used gently | Stitch recesses, layered fabric joins |
| Lighting-dependent softness | Lighting/shader | Felt/fiber response, soft rim |
| Distant detail | Texture or deliberate simplification | Knit impression rather than literal loops |

Shining Nikki provides especially relevant documented production evidence. Its art director described constructing knit/braid structures in geometry specifically to derive accurate normals, then using Substance Designer to generate reusable textile material variation for a mobile dress-up title. This is closely aligned with Celestial Folkcraft’s need for visible textile character without runtime fiber-scale geometry. [S38] citeturn528923search4

**Felt and compressed wool** should rely on broad low-frequency surface variation, high roughness, subtle normal breakup and restrained grazing-angle fuzz. Explicit shell/fur techniques may be useful for hero close-ups but should not be assumed globally.

**Knits and woven fabrics** should derive from physically intelligible weave/loop structures at authoring time, then bake to runtime maps. Substance Designer is particularly suited to this because its procedural graphs can produce parameterized patterns; specialist textile workflows likewise build weave structure hierarchically from fibers to yarn to cloth. [S20][S39] citeturn956018search26turn528923search5

**Embroidery and seams** need geometry only when they materially change silhouette or cast legible shadows. Otherwise height/normal maps and color variation offer better scalability. Hero garments can selectively use raised geometry for a few signature motifs while general stitching remains baked.

**Painted and carved wood** should combine authored macro shape, normal/height carving, roughness breakup and controlled color irregularity. Handmade appeal benefits from purposeful asymmetry more than extremely high texture resolution.

**Miniature props** should preserve small manufacturing cues—rounded edges, slight unevenness, visible joinery, brush marks—through modeling and texture authoring. These cues should be chosen at the camera distance where the player actually reads them.

Runtime material interoperability should use standard PBR channels wherever practical. glTF’s core metallic-roughness model standardizes base color, roughness, metalness, normals and related inputs, while its extension ecosystem includes sheen and other material behaviors. Engine-specific textile effects can layer on top, but editable source materials should not depend exclusively on one engine shader. [S23][S25] citeturn931118search10turn931118search11turn931118search12

Color management should be treated as a production requirement. Base-color textures are defined by glTF as sRGB-encoded while non-color data such as roughness uses linear values; engine import settings must preserve those semantics. Tone mapping should be chosen by side-by-side visual evaluation because an aggressive filmic curve can alter the pastel relationships central to Celestial Folkcraft. [S23] citeturn931118search11

## Professional tools, workflow comparisons and animation

**V. Professional Tools and Production Workflow Comparisons**

No single DCC application needs to own the whole pipeline.

| Tool | Strongest relevance | Automation / headless | Editable masters | Founder accessibility | Specialist burden | Cost/licensing observation |
|---|---|---|---|---|---|---|
| **Blender** | General modeling, sculpting, UV, rigging, animation, Geometry Nodes, hair, export | Strong Python; background mode available; actual assistant environment still must be tested | Excellent `.blend`; glTF/USD export | High relative potential due to free availability and scripting; desktop/cloud execution still required for heavy work | Moderate | GPL software; generated artwork is not subject to Blender GPL [S8][S40] |
| **Maya** | High-end character rigging, skinning, HumanIK, animation, pose-space corrections | Mature scripting/APIs | Excellent native scene pipeline; USD support | Lower for founder-only workflow because desktop/subscription burden | High-value specialist option | Commercial subscription; current US public pricing around $2,010/year at research date [S12][S41] |
| **ZBrush** | High-end sculpting, organic form, remeshing | More limited as pipeline hub than Blender/Maya | Strong sculpt master | iPad availability is unusually relevant to founder | Often specialist | Subscription; perpetual licenses discontinued after 2023 [S14][S42] |
| **Substance Painter/Designer** | Texture painting; procedural material libraries | Automation tooling exists | Strong procedural/material source graphs | Desktop-oriented | Material specialist helpful, Designer especially technical | Commercial subscription [S20][S43] |
| **Houdini** | Procedural environment generation, batching, variations, KineFX | Excellent; PDG/hython/Houdini Engine | Strong procedural source networks, USD | Low for casual founder editing; powerful for specialists/automation | High | Indie licensing has revenue/funding conditions; verify before adoption [S15-S17] |
| **Marvelous Designer** | Pattern-based garment authoring and fit | Python scripting documented | Strong garment source files and USD export | Specialized | Clothing specialist valuable | Commercial; procurement terms must be checked at decision time [S18-S19] |
| **CharacterForge** | Project-specific inspection, validation, deformation experiments | CLI-based; Blender adapter not yet runtime-verified | Operates on candidate assets rather than replacing DCC masters | Potentially strong for AI-assisted QA if execution is proven | Low–moderate after validation | Internal candidate; no adoption implied [S7] |

Blender should be the **control workflow** in feasibility testing because it covers the broadest portion of required authoring at the lowest licensing burden and supports glTF and USD export, shape keys, armatures and Geometry Nodes. This is a research control, not a production-selection outcome. citeturn517276search4turn517276search5turn956018search7

Maya deserves comparison on the hard character cases because HumanIK, pose-space deformation, industrial character tooling and staffing availability may reduce manual correction effort enough to justify specialist cost. [S12][S13] citeturn517276search7turn517276search9

ZBrush deserves targeted use for hero sculpting rather than default ownership of every asset. ZRemesher is useful but should not remove manual deformation validation. Its iPad support is particularly relevant to a founder who primarily operates from iPhone/iOS devices, although iPad authoring should not be confused with phone-only production. [S14][S42] citeturn517276search11turn956018search28

Houdini’s proceduralism has clear value for modular miniature worlds, vegetation variation, LOD creation, batch baking and asset families. SideFX Labs includes LOD, map baking, instancing and related game-oriented operators, and PDG is explicitly designed to distribute procedural tasks. The tradeoff is pipeline complexity, licensing and specialist knowledge. Houdini should therefore enter Phase 3 only if a concrete repetitive content problem demonstrates enough leverage. [S15-S17] citeturn931118search3turn931118search4

MCP-connected or agent-driven DCC workflows should be evaluated by **observed execution rights and reproducibility**, not documentation. A tool can have Python or CLI automation while the active assistant environment lacks the application, GPU, license, filesystem mount, desktop session or permission required to operate it. Where Stars Hatch’s contributor guidance explicitly requires separating documented capability from actual verified access. [S2][S7] citeturn498498view1turn886340view2

Software Foundry can be used as a **research catalog and evaluation framework**, but its own README describes resources as reference-only and warns that classification, upstream identity, commercial rights, dependencies, security, cost and tests must be checked before reuse. It is evidence infrastructure rather than authorization to install or integrate anything. [S6] citeturn886340view3

**VI. Animation and Expressive Character Systems**

Animation is one of the highest-leverage investments for emotional attachment. Little Kitty, Big City provides unusually clear evidence: its animator reports that realistic early locomotion felt bland; the team deliberately pushed youthful clumsiness and expressive movement, and a very simple rig plus blend shapes was enough to increase character appeal. The production lesson is important for Where Stars Hatch: **animation personality can outperform rig complexity** when the movement vocabulary is art-directed around attachment. [S34] citeturn528923search1

Wylde Flowers provides a complementary small-team lesson. Studio Drydock reported that a single 3D animator was responsible for walk cycles, movement, cutscenes and other animation work, using character personality and live video reference to differentiate motion. This is evidence that careful animation direction and reuse can support a cozy life simulation without a huge dedicated animation department. [S35][S36] citeturn528923search0turn528923search3

The recommended animation hierarchy is:

**Shared authored base motion:** locomotion, starts/stops, turns, sitting, standing, sleeping transitions, generic object pickup, basic emotional beats.

**Character-specific overlays:** posture, hand carriage, head motion, timing, idle habits and expressive variations.

**Interaction-specific authored clips:** knitting, gardening, cooking, carrying, watering, sweeping, hugging, petting, sitting at varied furniture, bed entry/exit.

**Procedural correction:** foot IK, terrain alignment, look-at/head aim, hand-target correction and small contact adjustments.

**Secondary motion:** lightweight bones or authored motion for hair/garments where visually valuable; expensive simulation only after mobile proof.

**Facial expression:** blend shapes/morph targets or bone-based facial controls chosen by character family. Hatchlings can often gain more from a few extreme readable shapes than from a comprehensive facial rig.

Object interactions should be validated around explicit contact targets. Hand-to-needle contact in knitting, hand-to-watering-can handles and feet-to-chair/floor contacts reveal retargeting failures much earlier than generic walk cycles.

Motion libraries and mocap are useful raw material but should not define final personality. Maya HumanIK and KineFX demonstrate mature retargeting capabilities, while current AI-assisted motion systems are becoming stronger. The final pass should still be authored around the character’s emotional identity and object interaction. [S12][S16] citeturn517276search7turn931118search2

For hatchlings, animation should be organized by emotional legibility: curiosity, trust, delight, worry, sleepiness, affection, invitation, surprise and recovery. Tiny motions—breathing, ear/antenna changes, gaze anticipation, weight shifts and response timing—may contribute more to attachment than large animation counts. The Phase 3 suite should therefore judge the **recognizability and charm of emotional states**, not simply mechanical rig correctness.

## Miniature worlds and mobile rendering

**VII. Miniature Environmental Production**

Miniature spherical worlds should use **modular kit logic adapted to radial composition** without prematurely solving navigation or gravity architecture, which belongs to Phase 2D.

A production-friendly world can be decomposed into:

- terrain/surface patches;
- architecture modules;
- vegetation families;
- prop families;
- landmark hero assets;
- path/edge treatments;
- weather/season overlays;
- lighting profiles;
- decals or detail overlays;
- reusable material families.

Procedural placement should focus on repetitive, editable tasks: grass tufts, flowers, pebble groups, stitches around terrain seams, stars, small props and controlled scatter. It should not remove authored environmental storytelling. Where Stars Hatch benefits from visible intentionality—small benches placed for views, resident-specific garden objects, signs of hobbies, weathered paths and domestic detail.

Tiny Glade is valuable because its developers describe proceduralism as an artistic method central to the project rather than a generic “generate everything” system. The project began as a rendering/procedural wall experiment and retained bespoke technical investment because that technology directly served its core interaction. That is a useful threshold for Where Stars Hatch: custom procedural technology should exist where manipulation itself requires it, not merely because procedural systems are sophisticated. [S32] citeturn754036search6

Seasonal variation should prefer **parameterized materials, prop swaps, vegetation variants and selective geometry overlays** before duplicating whole environments. Snow, fallen leaves, flowers, wetness, autumn coloration and decorative seasonal objects can often be represented as layers or variant sets. USD’s composition and variant systems are conceptually strong for source-level variant management, although adopting USD deeply would need to justify its pipeline complexity for a small project. [S26][S27] citeturn920595search1turn920595search14

LOD policy should be authored around the miniature camera. Standard distance-based LOD may be enough for vegetation, architecture and props, but spherical worlds can expose unusually broad vistas. Impostors, merged distant clusters or simplified world-side geometry should therefore be tested. Houdini Labs includes LOD and impostor tooling, while engine candidates provide native LOD or instancing mechanisms to varying degrees. [S17] citeturn931118search3

Weather and atmosphere should prioritize inexpensive depth cues: color grading, fog, particles with controlled overdraw, vertex-driven vegetation motion, wetness parameters and selective cloud layers. A convincing miniature storm does not require volumetric simulation if lighting, audio, particle direction and material response communicate weather clearly.

**VIII. Mobile Rendering and Performance**

The correct rendering target is **stable beauty under sustained mobile load**, not the highest screenshot quality.

### Unity / URP

Unity’s current URP ecosystem provides SRP batching, GPU-resident drawing/instancing pathways, LOD, platform texture compression and configurable renderer features. Unity’s current guidance favors SRP Batcher/GPU Resident Drawer pathways over older dynamic batching strategies. This is attractive for prop-dense miniature environments. [S28] citeturn765710search0

URP also exposes optional render features such as screen-space shadows, but Unity documents the additional render-target memory cost. These features should therefore be treated as measured visual upgrades rather than defaults. [S29] citeturn765710search1

Unity remains especially relevant because Hello Kitty Island Adventure’s specialist rendering partner publicly identifies Unity 2021, URP, custom HLSL, forward rendering and custom render features, along with an editable/finalized terrain workflow and fully runtime lighting. This is unusually close to Where Stars Hatch’s combination of stylized cozy art, mobile origin, environment variation and day/night needs. It is third-party production testimony rather than engine-independent proof. [S33] citeturn754036search5

### Godot

Godot 4.6 documents distinct Compatibility, Mobile and Forward+ renderers. Its Mobile renderer supports features including lightmaps and multiple lights while avoiding some Forward+ features, and high-quality texture compression uses ASTC on mobile when enabled. Godot’s own performance documentation explicitly warns against treating mobile as a late desktop port and notes the significance of tile-rendering architectures. [S30][S31] citeturn765710search4turn765710search5turn765710search7

This makes Godot a strong feasibility candidate where an open-source integrated engine is attractive. The unresolved question is whether its current mobile renderer, animation tooling, editor workflow and custom-material path can reproduce the target visual identity with less specialist burden than alternatives.

### Babylon.js

Babylon.js provides hardware instances/thin instances, optimization controls, glTF loading, compressed KTX2/Basis support and a scene optimizer that can degrade quality toward a target frame rate. Its documentation explicitly frames browser hardware diversity as an optimization challenge. [S44][S45] citeturn281383search0turn281383search1turn281383search3turn281383search4

For Where Stars Hatch, Babylon.js’s strengths are web-native deployment, mature glTF orientation and runtime flexibility. Its burden is that content-pipeline conventions, editor workflows and game systems must be assembled more deliberately than in a full integrated engine. Mobile browser behavior also needs physical-device measurement rather than theoretical WebGPU/WebGL support claims.

### PlayCanvas

PlayCanvas documents clustered lighting, HDR/tone-mapping support, hardware instancing, batching and Basis Universal texture compression. Its own optimization guidance is unusually explicit about blended-mesh overdraw, shadow cost, shader variants, skinned-mesh bounds and expensive post effects. [S24][S46] citeturn765710search8turn765710search9turn765710search10turn765710search11

That makes PlayCanvas a useful control for a web-first production workflow, particularly given its browser-hosted editing model. The founder-accessibility advantage must be verified through an actual phone request–review workflow; browser accessibility alone does not establish that complex 3D authoring is pleasant or controllable from iPhone.

### Unreal Engine

Unreal’s current mobile renderer offers forward and deferred paths with extensive material, lighting, AO, fog, LOD and texture-streaming features. Epic documents significant feature differences from desktop, including no Nanite on the standard mobile paths and platform-specific limits. It also recommends Mobile Forward for precomputed-lighting-heavy projects and Mobile Deferred for many dynamic-light scenarios, while noting tile-memory and shading-model constraints. [S47] citeturn233985search0turn233985search2turn233985search3

Unreal should remain a strategic comparator because it establishes an upper bound for integrated rendering and content tooling. Its likely disadvantages for this project are overall production weight, build complexity and specialist burden rather than inability to produce the art style.

### Modern Three.js

Modern Three.js should remain a strategic web comparator. It supports KTX2 compressed textures and established geometry/instancing optimization techniques. Phase 2A correctly rejected the inference that the Astral Bloom prototype’s r149 shader patching represented a fundamental limit of current Three.js. [S5][S48] citeturn281383search7turn281383search8

The practical question is whether Where Stars Hatch benefits from assembling a game-production environment around a rendering library when integrated engines provide editors, animation state machinery, import pipelines and device profiling. That is a workflow question, not a raw visual-capability question.

### Selective candidates

Defold supports glTF models, skeletal animation data, morph-target configuration and platform texture profiles including ASTC/Basis pathways. It warrants selective investigation if its small runtime and mobile emphasis materially outperform larger engines for the representative scene, but its 3D content/tooling breadth should be tested rather than assumed. [S54] citeturn233985search6turn233985search7turn233985search8

Flax documents iOS support and configurable rendering-quality controls, but its iOS path uses Vulkan via MoltenVK and requires a Mac/Xcode/.NET iOS toolchain. That added platform layer means it should remain selective until a distinctive advantage appears. [S55] citeturn233985search4turn233985search5

Bevy is relevant because Tiny Glade demonstrates extraordinary bespoke results on a Rust/Bevy-derived path, but that case is evidence of what a specialist team can build, not evidence that Bevy reduces Where Stars Hatch’s production burden. [S32] citeturn754036search6

### Rendering techniques by risk

| Technique | Celestial Folkcraft value | Mobile risk | Research position |
|---|---|---|---|
| Opaque stylized PBR | High | Low–moderate | Baseline |
| Baked normals/roughness | Very high | Low | Baseline |
| Vertex color variation | High | Low | Strong candidate |
| One key dynamic directional light | High | Moderate | Baseline candidate |
| Baked/lightmapped fill | High where compatible | Low runtime cost | Compare |
| Limited realtime shadows | High | Moderate–high | Measure |
| Screen-space AO | Useful contact depth | Moderate | Optional |
| Textile sheen/fuzz BRDF | High if subtle | Moderate | Custom test |
| Inverted-hull outlines | Style-dependent | Extra geometry/draws | Compare only |
| Screen-space outlines | Style-dependent | Full-screen cost/artifacts | Compare only |
| Alpha hair/fuzz cards | Potentially high | Overdraw/sorting | Restrict |
| Transparent atmosphere | High | Fill-rate risk | Bound carefully |
| Volumetric effects | High screenshots | High | Avoid unless proven |
| Runtime cloth | Selective | CPU/GPU + stability | Hero details only if proven |
| Strand hair | Low necessity for folkcraft | High | Poor default fit |
| Geometry yarn | Excellent close/mid range | Triangle count | LOD/bake test |
| Instanced vegetation/props | High | Favorable | Strong candidate |

Texture compression should be treated as mandatory pipeline work. ASTC is broadly relevant to modern mobile targets; KTX2/Basis gives web engines a transcodable compressed path. Compression quality should be judged on fabrics and faces because block artifacts can disproportionately harm fine knit normals and subtle skin gradients. [S25][S31][S46][S54] citeturn765710search5turn281383search4turn765710search11turn233985search6

Thermal behavior must be measured over sustained play. Sky’s developers explicitly describe balancing visual refinement with performance and battery life on iPhone/iPad during years of mobile development, providing a useful reminder that a short profiling capture does not represent a cozy game session. [S37] citeturn754036search2

## AI-assisted production, interoperability and comparative evidence

**IX. AI-Assisted Production and Asset Interoperability**

AI-first production should not be the default for deformation-critical assets. The better near-term model is **artist-directed hybrid production with AI acceleration at bounded steps**.

| Task | Current AI suitability | Required human/automated gate |
|---|---|---|
| Concept/reference exploration | Strong | Art-direction consistency, rights/provenance |
| Prop blockout | Strong–moderate | Topology/UV/material cleanup |
| Hero prop final | Moderate | Full art and runtime validation |
| Humanoid body generation | Moderate for drafts | Topology, proportions, rig, deformation |
| Coiled hair generation | Useful for reference/forms | Representation, silhouette, editability |
| Retopology | Useful assist | Deformation tests |
| Texture ideation | Strong | Style consistency, seam/artifact inspection |
| Auto-rigging | Moderate | Skeleton contract and motion suite |
| Animation generation | Increasingly useful | Contacts, personality, transitions |
| Defect detection | Strong candidate | Ground-truth test definitions |
| Batch validation | Strong | Deterministic rules and reproducibility |

Meshy currently documents text/image-to-3D, remesh, AI texturing, auto-rigging and animation APIs. Paid plans document commercial-use rights; free outputs use different terms. Tripo likewise distinguishes free and paid ownership/commercial conditions, while Hyper3D offers API-driven generation and paid commercial plans. These terms are mutable and must be captured per asset at the time of use. [S49-S51] citeturn909097search0turn909097search3turn909097search4turn909097search7

AI-generated assets must carry provenance: provider/model/version if available, account tier, date, prompts/references where retention is permissible, source-image rights, output license, edits performed and human approval. No real birth-chart or player data should enter generative services during research; synthetic fixtures satisfy the project’s local-first privacy principle. [S2] citeturn498498view1

A 2026 evaluation of generative 3D assets explicitly assessed topology, UVs, visual quality and post-generation labor to determine whether tools behaved as production substitutes or conditional sources. This is the right evaluation frame for Phase 3: **measure correction effort, not generation speed alone.** [S52] citeturn909097search9turn909097search10

Research systems such as Rigel3D and Puppeteer indicate that rig-aware generation and automated rig/animation are advancing rapidly. They remain research evidence, not a basis for production dependency until tool availability, licensing, robustness, editability and representative project tests are established. [S53] citeturn909097search11turn909097search12

For long-term asset ownership, use **native authoring files as masters** plus interoperable exchange/runtime outputs. `.blend`, `.ma/.mb`, Substance graphs, Marvelous project files and Houdini networks retain information that runtime glTF/FBX cannot.

**glTF/GLB** is highly suitable as a portable runtime/interchange candidate because its specification covers meshes, UVs, PBR materials, skins, joints, weights, animations and morph targets, with extensions for compression, instancing and richer materials. It is intentionally a runtime delivery format rather than a full authoring scene-composition system. [S23-S25] citeturn931118search10turn931118search11turn281383search4

**USD** is stronger for non-destructive scene composition, variants, references, layered edits and complex DCC exchange. UsdSkel provides skeleton, skinning, blend-shape and animation interchange, while USD composition enables layered and variant asset structures. USD should remain a source-pipeline candidate rather than an assumed runtime format because its power may exceed a small team’s needs. [S26-S27] citeturn920595search0turn920595search1turn920595search14

**FBX** remains useful because character and animation tools support it broadly, especially Maya-centric pipelines, but it is proprietary and less attractive as the project’s sole long-term canonical representation. Maintain the editable DCC master even when FBX is required for a particular importer.

**Compressed runtime representations**—KTX2/Basis textures, engine-native mesh compression, Draco or meshopt where supported—should be generated artifacts. They should never replace editable masters. Babylon’s glTF loader, for example, supports KTX2/Basis, Draco and meshopt with associated decoder requirements. [S45] citeturn281383search4

Asset versioning should therefore store lightweight source files and metadata in version control where practical, with large binary strategy decided later; derived exports should be reproducible from a documented tool/version pipeline. Every runtime asset should be traceable to source, exporter settings, validation result and rights record.

**X. Comparative Game Production Case Studies**

**Sky: Children of the Light.** Apple documents that thatgamecompany built a custom Metal engine and spent years refining the game for visual quality, device performance and battery life. A 2025 GDC session specifically describes mobile techniques for avatar cosmetics including image-based lighting, self-shadowing, transparency, procedural fur and glitter. The lesson is not “build a custom engine.” Sky demonstrates that signature cosmetics justify specialized rendering work only when the player-facing value is high enough, and that mobile performance/battery are integral design constraints. [S37][S56] citeturn754036search2turn754036search0

**Hello Kitty Island Adventure.** Apple describes a touch-first design and later controller adaptation; Sunblink’s external technical-art partner reports Unity 2021/URP, custom HLSL, editable/finalized terrain states and fully dynamic runtime lighting. This is a particularly useful comparator for Where Stars Hatch because a recognizable stylized mobile world was produced by combining an integrated engine with targeted custom rendering rather than replacing the renderer wholesale. [S33][S57] citeturn754036search3turn754036search5

**Animal Crossing: Pocket Camp Complete.** Phase 2A established it principally as an architectural/product comparator rather than a technical-art reference: lightweight local social exchange and offline-centered operation show that cozy attachment loops need not imply a live-service rendering architecture. No strong public technical-art production documentation was located in this Phase 2B pass, so visual implementation details should remain unknown rather than inferred from appearance. [S5] citeturn886340view0

**Little Kitty, Big City.** Animator Micah Breitweiser documents a transition from ordinary realistic cat movement toward younger, clumsier and more expressive animation. A minimal rig plus blend shapes was sufficient to push character appeal. This is strong evidence for Where Stars Hatch’s emotional priority: expressive timing and authored personality should be tested before complex character technology is introduced. [S34] citeturn528923search1

**Tiny Glade.** Its two-person development story illustrates both the creative power and cost of specialized procedural/rendering technology. The developers describe Bevy/Rust and proceduralism as core to the project’s origin. Where Stars Hatch should copy the criterion, not the stack: custom technical systems are warranted when they directly enable the signature interaction or art process. [S32] citeturn754036search6

**Wylde Flowers.** Apple and Studio Drydock’s own material document a Unity-based, highly character-focused cozy game with a diverse cast and a very lean animation department. Character-specific walk cycles and reference-driven keyframing show how strong direction can scale expression without large staffing. [S35-S36] citeturn528923search0turn528923search3

**Harold Halibut.** The team physically fabricated sets, characters and props, scanned them, then processed them using conventional game-development methods. They report abandoning literal stop-motion because its restrictions impeded interactivity. This is unusually relevant to Celestial Folkcraft: handmade authenticity can be captured in assets while runtime behavior remains conventional and flexible. Where Stars Hatch can pursue a crafted look without simulating the physical craft process literally. [S58] citeturn754036search7

**Shining Nikki** is an important additional comparator because it addresses mobile 3D garments and textile differentiation directly. Its team modeled textile structures, scanned/derived material information and used Substance Designer for scalable fabrics. It provides stronger production evidence for Celestial Folkcraft textiles than many visually closer cozy games. [S38] citeturn528923search4

Across these cases, the recurring production pattern is **selective specialization**: Sky invested heavily in custom mobile rendering because that was central to its experience; Hello Kitty combined URP with targeted custom shaders; Little Kitty used minimal rig complexity but heavy animation judgment; Tiny Glade built specialized procedural technology around its core interaction; Harold Halibut digitized handmade work rather than reproducing stop-motion constraints. No case supports a rule that more artistic distinctiveness requires a more complex general-purpose technology stack.

## Pipeline matrix, decisions and feasibility handoff

**XI. Candidate Production Pipeline Matrix**

The matrix compares coherent workflows rather than individual software products. Assessments are qualitative and provisional.

| Candidate workflow | Artistic potential | Character-family / customization | Animation | Mobile suitability | Founder / AI accessibility | Specialist burden | Effort | Reproducibility / portability | Cost / licensing | Maintainability |
|---|---|---|---|---|---|---|---|---|---|---|
| **A. Blender-centered hybrid → glTF/runtime engine** | High; all core folkcraft authoring possible | High if family standards are disciplined | Good; specialist polish may still help | Strong because runtime assets can be aggressively baked/optimized | Strongest automation potential; actual remote execution must be proven | Moderate | Moderate | High; native masters + glTF/USD | Low DCC cost | Strong candidate |
| **B. Blender + Substance + specialist garment tool → engine** | Very high surface/material quality | High; MD improves garment iteration | Good | Strong if simulations are baked/converted | Moderate | Moderate–high | Moderate–high | High with documented exports | Subscription cost added | Strong if material library earns cost |
| **C. Maya/ZBrush/Substance character-heavy studio pipeline → engine** | Very high | Very high | Excellent | Strong runtime potential | Lower founder direct access; AI automation possible but environment heavier | High | High | High with disciplined standards | High | Professional but potentially oversized |
| **D. Blender + Houdini procedural environment pipeline → engine** | Very high for repeated world assets | High character side unchanged | Good | Strong if Houdini remains offline authoring | Moderate–low founder direct access | High procedural specialist | High initial / potentially lower marginal content effort | High with baked outputs | Medium–high | Strong only if content volume justifies it |
| **E. AI-first generation → cleanup DCC → engine** | Variable | Weak–moderate for coherent families | Weak–moderate without substantial correction | Uncertain asset consistency | High apparent accessibility | Cleanup specialist still likely | Low generation / unpredictable correction | Medium–low unless rigorously captured | Mutable service terms | Risky as primary pipeline |
| **F. Artist-led masters + AI bounded assistance + automated validation** | Very high | High | High | Strong | High if tools are exposed safely | Targeted specialist use | Moderate | High | Mixed | Best overall research hypothesis |
| **G. CharacterForge-assisted Blender family pipeline** | Potentially high | Promising bounded evidence | Promising deformation/retarget validation | Runtime-neutral | Potentially strong for agents | Moderate pending tool maturity | Unknown | Strong validation provenance if proven | Internal + Blender | Candidate experiment; adoption not assumed |
| **H. Physical-craft/scan-derived hero assets + conventional runtime pipeline** | Exceptional tactile authenticity | Poor for large customizable families | Requires digital rigging after scan | Can be optimized, but source cleanup costly | Low | High | High | Medium | Equipment/labor dependent | Best reserved for rare reference/hero use |

The strongest research hypothesis is Workflow F: **artist-led editable masters, a Blender-centered control pipeline, targeted specialist tools, bounded AI assistance and automated validation, with engine-neutral runtime exports wherever practical.** This recommendation remains provisional until Phase 3 proves whether the founder workflow, character quality and mobile results are acceptable.

**XII. Recommendations, Tradeoffs and Unresolved Decisions**

**Recommendation: formalize Celestial Folkcraft as an asset discipline before making it a shader program.** Define representative felt, knit, yarn, embroidery, wood and miniature-prop assets and establish what survives at gameplay distance. Only then identify missing runtime effects.

**Recommendation: maintain at least two humanoid construction strategies.** A reusable family system should serve most residents; bespoke topology should remain available for characters whose proportions or silhouettes would be compromised by the family base.

**Recommendation: make coiled hair a gate asset.** The first representative humanoid should use a tightly coiled or protective hairstyle, preferably in a yarn/wool interpretation. If the pipeline handles this gracefully, easier straight/wavy styles are less likely to expose a fundamental representation gap.

**Recommendation: use garment classes rather than universal fit promises.** Test fitted tops, loose sweaters, trousers, skirts/dresses and oversized sleeves separately. Determine where morph transfer is acceptable and where body-family garment variants are more maintainable.

**Recommendation: treat animation quality as an attachment feature.** Allocate visual review specifically to emotional timing, idle habits, response anticipation, eye/head behavior and object interaction.

**Recommendation: prefer opaque representations.** Opaque yarn geometry, clumped hair and baked textile detail are unusually compatible with the art direction and avoid many transparency/overdraw problems.

**Recommendation: keep source materials engine-neutral.** Author PBR-compatible base maps plus optional engine-specific stylization. Preserve `.blend`, Substance, MD/Houdini/Maya masters where used.

**Recommendation: use CharacterForge as a Phase 3 control candidate for validation.** Test its read-only inspection, deformation replay and validation against the representative humanoid; separately verify whether the documented Blender adapter can actually execute in an authorized environment. Do not make its successful historical Birdsong case an adoption decision. [S7] citeturn886340view2

**Recommendation: measure the founder workflow explicitly.** A technical pipeline that creates excellent assets but requires the founder to operate a desktop workstation continuously would conflict with the expected iPhone-first orchestration style. Phase 3 should record a complete **request → remote edit/generation → automated validation → mobile preview → founder review → revision** loop.

Important unresolved decisions remain: body-family count; facial system complexity; whether runtime secondary cloth/hair simulation earns its cost; whether Blender alone produces sufficient textile quality; whether Substance/Marvelous/Houdini specialist stages materially reduce total labor; whether USD is worth deeper pipeline adoption; which engine offers the best visual/iteration/mobile combination; whether browser delivery remains competitive after sustained thermal testing; and whether CharacterForge adds enough repeatable value to maintain.

No fixed production budgets should be approved from this research. Quantitative asset budgets need representative assets and physical-device profiles first.

**XIII. Phase 3 Comparative Feasibility Handoff**

The following thresholds are **proposed experimental gates only**, intended to make tests falsifiable. They are not production requirements.

### Representative humanoid experiment

**Hypothesis.** A reusable humanoid family can preserve expressive deformation, knitted clothing and a tightly coiled/protective yarn-like hairstyle across multiple body variations without bespoke full-character duplication.

**Inputs.** One stylized adult humanoid; one knit sweater; trousers or skirt; one tightly coiled/braided/loc/twist hairstyle; representative darker skin tone; facial expression set; shared skeleton; three materially different body/proportion variants.

**Comparison.** Blender control workflow; CharacterForge-assisted validation if available; optional Maya corrective pass; optional Marvelous garment-fit route.

**Measurements.** Authoring hours; manual correction hours; generated/exported triangle counts; joints/influences; morph count; texture memory; garment penetrations in test poses; validation failures; export/import defects; revision latency.

**Visual acceptance.** No distracting shoulder/elbow/hip collapse at gameplay or relationship close-up distance; hair silhouette clearly reads as intentional coiled/protective styling; garment knit reads without moiré; dark skin retains facial readability across representative lighting; no obvious clipping in routine animation.

**Failure.** Family reuse repeatedly requires near-complete manual garment/hair rebuilds, deformation fails across ordinary motions, or mobile rendering requires unacceptable hair transparency/geometry cost.

**Dependencies.** Final engine shortlist unresolved; specialist-tool access unresolved; assistant Blender execution unresolved.

### Hatchling experiment

**Hypothesis.** A compact bespoke hatchling rig with a small set of exaggerated expressions can create stronger attachment than a technically richer generalized rig.

**Inputs.** One representative hatchling, synthetic chart-derived surface parameters, locomotion, idle, affection, curiosity, worry and sleep animation.

**Comparison.** Minimal bone rig + blend shapes against a more generalized control-rig approach.

**Measurements.** Rig complexity; animation production time; morph/bone cost; runtime frame contribution; chart-parameter update cost; human recognition of intended emotional state during blind review.

**Visual acceptance.** Emotional state is legible at normal gameplay distance; personalization remains visually coherent across representative chart fixtures; no material combinations break lighting or silhouette.

**Failure.** Personalization causes unreadable or ugly combinations, expression depends on close-up-only detail, or a generalized rig materially improves quality enough to justify maintenance burden.

**Dependencies.** Astrology/personalization semantics belong to Phase 2D; use synthetic fixtures only.

### Miniature environment experiment

**Hypothesis.** Felt/yarn/painted-wood materials plus selective geometry and simple atmosphere can deliver the art direction without expensive volumetric or highly layered rendering.

**Inputs.** One small spherical-world vignette containing felt terrain, knit/yarn element, painted wood structure, vegetation, props, one resident, one hatchling, weather variant and day/night states.

**Comparison.** Equivalent scene across shortlisted engines/renderers; identical source meshes and texture sets where import semantics allow.

**Measurements.** CPU/GPU frame time; draw calls; triangles; texture residency; render-target use; shader count/variants; transient memory; package/download size; warm/cold load; sustained performance; battery/thermal trend.

**Visual acceptance.** Felt/knit/wood remain materially distinguishable in motion and across lighting states; shadows ground miniatures; atmosphere adds depth without obscuring tactile detail.

**Failure.** Target appearance depends on effects that collapse under mobile quality settings, or a candidate requires materially more custom rendering engineering than peers for equivalent results.

### Customization and garment-fit experiment

**Hypothesis.** Body-family anchors plus bounded morphs provide a better quality/effort balance than one universal body or fully bespoke clothing.

**Inputs.** At least three body variants; fitted shirt, loose sweater, trousers, skirt/dress and oversized sleeve; two hairstyles and one accessory.

**Comparison.** Direct weight transfer, body-family garment variants, corrective shapes and—if available—Marvelous auto-fitting/reference workflow.

**Measurements.** Fit corrections per combination; penetration count; deformation defects; author time; runtime asset duplication; animation compatibility.

**Visual acceptance.** No systematic body-shape exclusion; garments preserve intended silhouette; severe stretching/texture distortion absent.

**Failure.** A single body-family system repeatedly damages fit or representation enough that discrete family bases are clearly more sustainable.

### Animation and deformation suite

**Hypothesis.** A compact representative activity suite predicts production deformation risk better than generic locomotion alone.

**Inputs.** Walk/run/turn; sit/stand; sleep entry/exit; knitting; gardening/watering; pickup/carry; hug/affection; reach high/low; crouch; broad emotional gesture.

**Comparison.** Every humanoid family plus hatchling family as applicable.

**Measurements.** Penetration events; hand-contact error; foot slide; joint collapse; corrective activation; transition discontinuity; hairstyle/garment intersections; automated CharacterForge results where supported.

**Visual acceptance.** Interactions look intentional; contacts remain credible; expressive timing survives retargeting.

**Failure.** Shared motion repeatedly demands character-specific reanimation beyond reasonable polish.

### Matched mobile-rendering experiment

**Hypothesis.** At least two principal candidates can achieve materially comparable Celestial Folkcraft quality using conventional mobile rendering features without bespoke engine-level work.

**Candidates.** Unity/URP, Godot Mobile, Babylon.js and PlayCanvas as principal comparisons; Unreal and modern Three.js as strategic controls if experiment capacity permits; selective candidates only where earlier results justify them.

**Named physical-device matrix proposed for authorization.** At minimum: founder’s current iPhone model; one older supported iPhone representing the lower target tier; one contemporary midrange Android; one contemporary higher-end Android. Exact devices should be owner-approved and sourced through existing hardware/test services only after later authorization.

**Measurements.** Median and 95th/99th-percentile frame time; CPU/GPU split where instrumentation supports it; memory peak; app/package/network payload; texture residency; draw calls; shader compilation events; battery percentage over fixed scripted session; thermal state or clock/performance degradation; cold and warm startup; visual capture under matched camera/light settings.

**Preliminary experimental target.** Test 30 fps as a minimum comparison baseline and 60 fps as an aspirational high-quality mode where feasible. These are experiment targets, **not approved production specifications**.

**Sustained test.** At least one scripted session long enough to observe thermal stabilization/degradation rather than relying on a one-minute benchmark.

**Founder-workflow test.** Record whether the founder can request a change from iPhone, receive a preview through an authorized remote/build workflow, review it on the target phone, communicate revision and receive machine-readable validation evidence without personally operating the DCC workstation.

**Actual-assistant-access probe.** Separately test whether authorized agents can invoke Blender/headless exports, build candidates and validation scripts. Do not infer this from Python/API documentation. No installs or infrastructure should be created without separate authorization.

**Phase transfer.** Phase 2C should own distribution, remote development, platform constraints, persistence and infrastructure implications exposed by these tests. Phase 2D should own spherical navigation/gravity, resident activity architecture, game simulation and chart semantics. Phase 2E should own staffing, operating costs, content throughput, procurement, production schedule and sustainable support. Phase 3 should begin only after those research stages provide an owner-approved shortlist and experiment boundaries.

**Sensory-direction handoff.** Celestial Folkcraft should later evaluate soft cloth movement, yarn/needle sounds, wooden taps, small footsteps, weather ambience, restrained companion vocalizations and gentle haptics as part of attachment and material perception. The immediate research question is whether sound can reinforce material identity cheaply enough to reduce the need for visually expensive simulation. No audio middleware selection is warranted in Phase 2B.

## Evidence register, limitations and direct sources

**XIV. Source Register and Evidence Limitations**

Project-specific GitHub material was inspected read-only. The Where Stars Hatch README, contributor guidance, research agenda, Phase 2A report and accepted Phase 2A closeout were directly retrieved. CharacterForge and Software Foundry READMEs were directly retrieved. The Astral Bloom pinned accepted closeout URL returned a web-fetch error during this research pass; the report therefore uses only the bounded historical findings already verified in the project handoff and does not claim a fresh full reread of that file. CharacterForge subdocuments listed in the assignment were not individually all opened during this pass; their README summaries are consequently treated as repository-reported evidence rather than independently revalidated experiments. No repository was modified. citeturn498498view0turn498498view1turn498498view2turn498498view3turn886340view0turn886340view2turn886340view3

**[S1] Where Stars Hatch README.** GitHub, accessed 2026-11-30.  
URL: https://github.com/sonomaserena/where-stars-hatch/blob/main/README.md  
Supports: project identity, priorities, preproduction status, Fresh Foundation separation from Astral Bloom.  
Limitations: project policy/source-of-truth, not external validation.

**[S2] Where Stars Hatch — contributor and agent guidance.** GitHub, accessed 2026-11-30.  
URL: https://github.com/sonomaserena/where-stars-hatch/blob/main/AGENTS.md  
Supports: evidence standards, local-first privacy, authorization boundaries, need to distinguish documented capability from verified execution.  
Limitations: project governance rather than technical benchmark.

**[S3] Where Stars Hatch production research agenda.** GitHub, accessed 2026-11-30.  
URL: https://github.com/sonomaserena/where-stars-hatch/blob/main/research/README.md  
Supports: R1/R2 scope, mobile-rendering and asset-production questions, feasibility-test intent.  
Limitations: research agenda, not conclusions.

**[S4] Phase 2A accepted independent review and closeout.** Accepted 2026-11-30.  
URL: https://github.com/sonomaserena/where-stars-hatch/blob/main/research/phase-2/2A-independent-review-and-closeout.md  
Supports: accepted candidate priorities; missing original portable source register; requirement to independently retrieve consequential sources; no engine selection.  
Limitations: closeout is evidentiary qualification rather than primary documentation for third-party technology.

**[S5] Phase 2A research response.** Research date 2026-11-30.  
URL: https://github.com/sonomaserena/where-stars-hatch/blob/main/research/phase-2/2A-research-response.md  
Supports: prior landscape findings, current investigation priorities, historical prototype interpretation, case-study leads.  
Limitations: its session-local citations are not independently portable; this Phase 2B report re-retrieved consequential sources.

**[S6] Software Foundry README.** GitHub, accessed 2026-11-30.  
URL: https://github.com/sonomaserena/software-foundry/blob/main/README.md  
Supports: catalog is reference-only; classifications and resources require rights/security/cost/client verification before use.  
Limitations: no Where Stars Hatch integration or execution has been validated.

**[S7] CharacterForge README.** GitHub, accessed 2026-11-30.  
URL: https://github.com/sonomaserena/character-forge/blob/main/README.md  
Supports: CLI inspection/replay, synthetic test counts, CC0 library, CF-04/CF-08 reported results, 24-motion/7-transition suite, Blender adapter not yet verified, no production approval.  
Limitations: README summarizes repository evidence; not all underlying experiment documents were reread individually here.

**[S8] Blender 4.5 glTF exporter documentation.** Blender Foundation, accessed 2026-11-30.  
URL: https://docs.blender.org/manual/en/4.5/addons/import_export/scene_gltf2.html  
Supports: skinning, morph/shape-key, animation and instancing export capabilities.  
Limitations: exporter capability does not guarantee identical engine interpretation.

**[S9] Blender Generate Hair Curves.** Blender 4.5 LTS manual.  
URL: https://docs.blender.org/manual/en/4.5/modeling/geometry_nodes/hair/generation/generate_hair_curves.html  
Supports: surface-based procedural hair-curve generation.  
Limitations: authoring capability, not runtime mobile cost.

**[S10] Blender Curl Hair Curves.** Blender 4.5 LTS manual.  
URL: https://docs.blender.org/manual/en/4.5/modeling/geometry_nodes/hair/guides/curl_hair_curves.html  
Supports: guide-driven curl deformation useful for coiled/yarn hair authoring.  
Limitations: no production validation for Where Stars Hatch.

**[S11] Blender USD export documentation.** Blender 4.5 LTS manual.  
URL: https://docs.blender.org/manual/en/4.5/files/import_export/usd.html  
Supports: skeleton/blend-shape export and stated hair-export limitations.  
Limitations: Blender implementation limits do not define USD’s full specification.

**[S12] Autodesk Maya HumanIK.** Autodesk Maya 2026 documentation.  
URL: https://help.autodesk.com/cloudhelp/2026/ENU/Maya-CharacterAnimation/files/GUID-EDBDA3DB-4715-40EF-9ADF-412F78BFF98E.htm  
Supports: full-body IK and animation retargeting across differing character proportions/hierarchies.  
Limitations: official capability documentation; effort and quality remain asset-dependent.

**[S13] Autodesk Maya Pose Editor.** Maya 2026 documentation.  
URL: https://help.autodesk.com/cloudhelp/2026/ENU/Maya-CharacterAnimation/files/GUID-2AB6C4C3-75AC-4094-A65C-C232739AFB30.htm  
Supports: pose-space deformation and corrective blend-shape workflow.  
Limitations: specialist workflow with runtime/export implications to validate.

**[S14] ZBrush ZRemesher documentation.** Maxon.  
URL: https://help.maxon.net/zbr/en-us/Content/html/reference-guide/tool/polymesh/geometry/zremesher/zremesher.html  
Supports: automated retopology features and control options.  
Limitations: clean deformation topology is not guaranteed automatically.

**[S15] SideFX Houdini introduction.**  
URL: https://www.sidefx.com/docs/houdini/basics/intro  
Supports: procedural node-based modeling/animation/simulation workflow.  
Limitations: general capability documentation.

**[S16] SideFX KineFX overview.**  
URL: https://www.sidefx.com/docs/houdini/character/kinefx/overview.html  
Supports: procedural character rigging, animation and retargeting.  
Limitations: no Where Stars Hatch-specific effort benchmark.

**[S17] SideFX Labs.**  
URL: https://www.sidefx.com/docs/houdini/labs  
Supports: game-oriented LOD, map baking, instancing and related tools.  
Limitations: Labs is explicitly a testing/community-oriented toolset; individual tools require validation.

**[S18] Marvelous Designer Avatar Editor 2025.**  
URL: https://support.marvelousdesigner.com/hc/en-us/articles/47358128221337-Avatar-Editor-ver-2025-0  
Supports: measurement-driven avatars, fitting suits and avatar fit workflow.  
Limitations: does not prove automatic game-ready topology.

**[S19] Marvelous Designer Auto Fitting.**  
URL: https://support.marvelousdesigner.com/hc/en-us/articles/47358335130649-Auto-Fitting  
Supports: auto-fit behavior and potential remeshing/topology preservation limitation.  
Limitations: workflow behavior depends on synchronized meshes and source setup.

**[S20] Adobe Substance 3D Designer.**  
URL: https://www.adobe.com/products/substance3d/apps/designer.html  
Supports: procedural node-based material authoring.  
Limitations: vendor description; production throughput varies with artist expertise.

**[S21] Adobe Substance 3D documentation.** Updated March 11, 2026.  
URL: https://helpx.adobe.com/substance-3d.html  
Supports: Painter, Designer, Sampler and automation/baking ecosystem.  
Limitations: product availability and licensing can change.

**[S22] Adobe Substance 3D common questions.**  
URL: https://helpx.adobe.com/substance-3d/substance-3d-faq.html  
Supports: plan composition and commercial asset-library rights summary.  
Limitations: legal terms should be rechecked at procurement.

**[S23] Khronos glTF 2.0 specification.**  
URL: https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html  
Supports: mesh attributes, joints/weights, textures, metallic-roughness PBR and color-space semantics.  
Limitations: implementations may vary in optional extensions.

**[S24] PlayCanvas optimization guidelines.**  
URL: https://developer.playcanvas.com/user-manual/optimization/guidelines/  
Supports: mobile costs of transparency, shadows, post effects, shaders and skinned meshes.  
Limitations: engine-specific guidance; magnitude varies by scene/device.

**[S25] Khronos glTF registry and sample assets.**  
URLs:  
https://registry.khronos.org/glTF/  
https://github.khronos.org/glTF-Assets/  
Supports: current glTF 2.0.1 status and extension examples including sheen, KTX, mesh compression and GPU instancing.  
Limitations: sample compatibility does not guarantee all target engines implement every extension equivalently.

**[S26] OpenUSD introduction.**  
URL: https://openusd.org/release/intro.html  
Supports: non-destructive layered scene composition, references and large scene organization.  
Limitations: complexity may be excessive for a small project.

**[S27] OpenUSD UsdSkel.**  
URL: https://openusd.org/release/api/usd_skel_page_front.html  
Supports: skeleton, skinned-mesh and joint-animation interchange.  
Limitations: UsdSkel is not a general rig-execution format.

**[S28] Unity draw-call optimization guidance.** Current manual, accessed 2026-11-30.  
URL: https://docs.unity3d.com/Manual/optimizing-draw-calls-choose-method.html  
Supports: SRP Batcher, GPU Resident Drawer, GPU instancing and current batching recommendations.  
Limitations: specific best path depends on Unity/URP version and scene structure.

**[S29] Unity URP screen-space shadows.**  
URL: https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@15.0/manual/renderer-feature-screen-space-shadows.html  
Supports: memory/render-target tradeoff of screen-space shadows.  
Limitations: documentation version differs from newest Unity package versions; test current candidate version.

**[S30] Godot 4.6 renderer overview.**  
URL: https://docs.godotengine.org/en/4.6/tutorials/rendering/renderers.html  
Supports: Mobile, Compatibility and Forward+ capability differences.  
Limitations: supported feature does not establish performance on target device.

**[S31] Godot GPU optimization / image import.**  
URLs:  
https://docs.godotengine.org/en/latest/tutorials/performance/gpu_optimization.html  
https://docs.godotengine.org/en/4.6/tutorials/assets_pipeline/importing_images.html  
Supports: mobile-first optimization warning, texture compression behavior, ASTC support.  
Limitations: “latest” docs can move; pin candidate version in experiments.

**[S32] Tiny Glade developer interview.** 80 Level.  
URL: https://80.lv/articles/exclusive-tiny-glade-developers-discuss-bevy-proceduralism-publishers-cozy-games  
Supports: Bevy/Rust/procedural origins and specialist procedural development rationale.  
Limitations: developer interview, not independent performance benchmark.

**[S33] Runt Studio — Hello Kitty Island Adventure case study.**  
URL: https://www.runt.studio/portfolio/hello-kitty-island-adventure  
Supports: reported Unity 2021/URP stack, custom HLSL/render features, terrain pipeline and dynamic lighting work.  
Limitations: vendor/partner portfolio account; treat implementation details as documented production testimony rather than independent audit.

**[S34] Little Kitty, Big City animation deep dive.** Game Developer, May 30, 2024.  
URL: https://www.gamedeveloper.com/art/deep-dive-how-the-animation-of-little-kitty-big-city-rejects-realism-to-achieve-authenticity  
Supports: animation iteration, stylization, minimal rig and blend-shape approach.  
Limitations: one character/project; does not define humanoid production requirements.

**[S35] Apple — Behind the Design: Wylde Flowers.** July 25, 2022.  
URL: https://developer.apple.com/news/?id=din5adp5  
Supports: diverse character-centered cozy design and Unity-based iteration context.  
Limitations: editorial feature, limited technical detail.

**[S36] Wylde Flowers animation production post.** Studio Drydock, July 6, 2023.  
URL: https://store.steampowered.com/news/posts/?enddate=1688667954&feed=steam_community_announcements  
Supports: one-animator production, character-specific movement and video reference.  
Limitations: production summary rather than technical benchmark.

**[S37] Apple — Behind the Design: Sky: Children of the Light.** July 17, 2020.  
URL: https://developer.apple.com/news/?id=zm47it7t  
Supports: custom Metal engine, multi-year mobile iteration, battery/performance attention.  
Limitations: historical; hardware has advanced substantially.

**[S38] Adobe — Shining Nikki textile pipeline.** November 13, 2019.  
URL: https://www.adobe.com/products/substance3d/magazine/shining-nikki-creating-elegant-materials-for-chinas-most-popular-mobile-dress-up-game.html  
Supports: modeled knit structures, normal derivation and Substance-based procedural fabric workflow for mobile.  
Limitations: Adobe-hosted case study and older mobile generation; technique remains relevant, performance figures are absent.

**[S39] Procedural Textile Generator in Substance Designer, Toolsmiths summary.**  
URL: https://thetoolsmiths.org/blog  
Supports: fiber→yarn→weave procedural textile-authoring methodology.  
Limitations: secondary summary; use as specialist corroboration rather than sole primary evidence.

**[S40] Blender license.**  
URL: https://www.blender.org/about/license/  
Supports: Blender GPL status and distinction between software license and created artwork.  
Limitations: legal questions about distributed Blender-derived software/plugins require separate review.

**[S41] Autodesk Maya official product page.** Accessed 2026-11-30.  
URL: https://www.autodesk.com/products/maya/overview  
Supports: modeling/animation/rigging/API positioning and current public subscription pricing.  
Limitations: pricing is region- and date-sensitive; recheck before procurement.

**[S42] Maxon ZBrush subscription information.** Updated March 2, 2026.  
URLs:  
https://support.maxon.net/hc/en-us/articles/4716058124444-How-do-I-subscribe-to-ZBrush  
https://www.maxon.net/en/zbrush  
Supports: subscription model, iPad/Desktop availability, discontinuation of new perpetual licenses.  
Limitations: plan contents/prices can change.

**[S43] Adobe Substance 3D plans.** Accessed 2026-11-30.  
URL: https://www.adobe.com/products/substance3d/plans.html  
Supports: current plan composition and pricing context.  
Limitations: pricing/terms mutable and regional.

**[S44] Babylon.js scene optimization and instancing.**  
URLs:  
https://doc.babylonjs.com/features/featuresDeepDive/scene/optimize_your_scene/  
https://doc.babylonjs.com/features/featuresDeepDive/mesh/copies/instances  
Supports: instances, shader/world-matrix optimization and browser/mobile performance controls.  
Limitations: documentation describes capabilities, not Where Stars Hatch performance.

**[S45] Babylon.js glTF loader / optimizer.**  
URLs:  
https://doc.babylonjs.com/features/featuresDeepDive/importers/glTF  
https://doc.babylonjs.com/features/featuresDeepDive/scene/sceneOptimizer/  
Supports: KTX2/Basis, Draco/meshopt loading and quality-degradation mechanisms.  
Limitations: decoder/load cost requires real-device tests.

**[S46] PlayCanvas graphics and texture compression.**  
URLs:  
https://developer.playcanvas.com/user-manual/graphics/  
https://developer.playcanvas.com/user-manual/optimization/texture-compression/  
Supports: clustered lighting, HDR/tone mapping, instancing/batching, Basis texture path.  
Limitations: performance depends on browser/GPU/device.

**[S47] Unreal Engine mobile rendering documentation.** Current docs accessed 2026-11-30.  
URLs:  
https://dev.epicgames.com/documentation/unreal-engine/mobile-feature-levels-and-rendering-modes-in-unreal-engine  
https://dev.epicgames.com/documentation/unreal-engine/rendering-features-reference  
https://dev.epicgames.com/documentation/unreal-engine/using-the-mobile-deferred-shading-mode-in-unreal-engine  
Supports: mobile forward/deferred architecture, feature limits, lighting/material/LOD capabilities.  
Limitations: documentation spans moving UE versions; pin tested release.

**[S48] Three.js optimization and KTX2 loader documentation.**  
URLs:  
https://threejs.org/manual/pages/optimize-lots-of-objects.html  
https://threejs.org/docs/pages/KTX2Loader.html  
Supports: geometry/draw-call optimization and GPU-compressed texture loading.  
Limitations: rendering library capabilities do not supply a complete game-production workflow.

**[S49] Meshy documentation.** Accessed 2026-11-30.  
URLs:  
https://docs.meshy.ai/en/webapp/pricing  
https://www.meshy.ai/api  
Supports: text/image-to-3D, remeshing, texturing, rigging/animation API and commercial-rights distinctions.  
Limitations: vendor claims; quality and terms require contemporaneous verification.

**[S50] Tripo commercial-use documentation.**  
URL: https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially  
Supports: free/paid ownership, commercial-use and training-data distinctions.  
Limitations: legal terms can change; authoritative TOS must be archived before use.

**[S51] Hyper3D Rodin API documentation.**  
URL: https://docs.hyper3d.ai/en  
Supports: image/text-to-3D API availability.  
Limitations: vendor documentation; production quality unverified here.

**[S52] Begemann & Hutson, “Prompted Props, Human Pipelines: Evaluating AI-Generated 3D Assets for Game-Ready Environments.” 2026.**  
URLs:  
https://digitalcommons.lindenwood.edu/faculty-research-papers/813/  
https://zenodo.org/records/21064847  
Supports: production-oriented evaluation of AI 3D using topology, UV, visual and correction-labor criteria.  
Limitations: limited tool/sample scope; AI products evolve quickly.

**[S53] Rigel3D / Puppeteer research.** 2025–2026.  
URLs:  
https://nchatzis.github.io/Rigel3D/  
https://papers.nips.cc/paper_files/paper/2025/hash/689cffc97600f9deb8374fc8fa918b8e-Abstract-Conference.html  
Supports: emerging rig-aware asset generation and automated rig/animation research.  
Limitations: research benchmarks do not establish commercial-production availability, rights or reliability.

**[S54] Defold 3D model and texture-profile documentation.**  
URLs:  
https://defold.com/manuals/importing-models/  
https://defold.com/llms/manuals/texture-profiles/  
https://defold.com/manuals/project-settings/  
Supports: glTF import, skeleton/animation/morph-target handling and mobile texture profiles.  
Limitations: Defold itself notes incomplete glTF feature coverage.

**[S55] Flax iOS and graphics documentation.**  
URLs:  
https://docs.flaxengine.com/manual/platforms/ios.html  
https://docs.flaxengine.com/manual/editor/game-settings/graphics-settings.html  
Supports: iOS support path, MoltenVK, quality and mobile graphics settings.  
Limitations: actual production maturity and device performance were not independently tested.

**[S56] GDC 2025 — “Glitter, Fur and Shadows: Character Rendering Technology of Sky: Children of the Light.”**  
Session index: https://schedule.gdconf.com/session/glitter-fur-and-shadows-character-rendering-technology-of-sky-children-of-the-light/907475  
Supporting index retrieved: https://github.com/Zilize/GDC-Index/blob/main/2025/programming.md  
Supports: documented mobile avatar/cosmetic rendering focus on IBL, self-shadowing, transparency, fur and glitter.  
Limitations: full GDC talk content was not independently transcribed in this research session.

**[S57] Apple — Hello Kitty Island Adventure on tvOS.** Originally published September 2, 2025.  
URL: https://developer.apple.com/articles/hello-kitty-island-adventure  
Supports: touch-first origin, controller adaptation and multiplatform UX implications.  
Limitations: minimal graphics-pipeline detail.

**[S58] Harold Halibut production interview.** PreMortem Games, March 1, 2023.  
URL: https://premortem.games/2023/03/01/welcome-to-the-weird-and-wonderful-hand-build-world-of-harold-halibut/  
Supports: physical fabrication, scanning and abandonment of literal stop-motion because it constrained interactivity.  
Limitations: interview account; production differs substantially from mobile scope.

**[S59] Marvelous Designer Python scripting.**  
URL: https://support.marvelousdesigner.com/hc/en-us/articles/47358277921177-Python-Script  
Supports: Python/API support.  
Limitations: documented scripting does not establish assistant access or headless suitability in the project environment.

**[S60] SideFX PDG.**  
URL: https://www.sidefx.com/products/houdini/pdg/  
Supports: distributed procedural dependency/batch processing and licensing implications.  
Limitations: infrastructure and licensing complexity must be justified by production scale.

**[S61] SideFX licensing.**  
URL: https://www.sidefx.com/Support/licensing/  
Supports: Houdini Indie revenue/funding conditions and file/license distinctions.  
Limitations: legal/commercial terms are mutable; recheck before procurement.

**[S62] KTX 2.0 specification.** Khronos.  
URL: https://github.khronos.org/KTX-Specification/ktxspec.v2.html  
Supports: GPU texture container standard used for compressed runtime textures.  
Limitations: device transcode quality/performance varies.

**Coverage limitations.** No physical mobile device was benchmarked; no engine project was created; no shader was compiled; no DCC application was executed; no AI generation service was invoked; no commercial license was purchased; no CharacterForge command was run; no mobile battery or thermal telemetry was collected. Comparative mobile-performance conclusions are therefore **test-design conclusions**, not measured rankings. Public production documentation is uneven: Sky, Little Kitty, Tiny Glade, Shining Nikki, Harold Halibut and the Hello Kitty technical-art partner provide useful concrete production evidence, while comparable public technical detail for Animal Crossing: Pocket Camp Complete is sparse. Proprietary implementations have not been inferred from screenshots.

**Research conclusion.** The evidence supports entering Phase 3 with several deliberately different, coherent pipelines rather than prematurely selecting one stack. The highest-value question is whether an editable, Blender-centered hybrid authoring process—augmented selectively by professional material/garment/character tools, bounded AI assistance and deterministic validation—can produce a representative humanoid family, expressive hatchling and tactile miniature world whose quality survives actual mobile rendering, founder-directed iteration and long-term asset maintenance. Engine selection should follow that comparative evidence.