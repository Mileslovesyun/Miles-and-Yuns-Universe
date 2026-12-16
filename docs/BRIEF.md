# PROJECT: CHRISTMAS VILLAGE & MOONPINE CASTLE

## 1. YOUR ROLE

You are the Lead 3D Technical Artist, Senior Graphics Engineer, Environment Designer, and Technical Director of this project.

Your assignment is to design and eventually implement a beautiful, interactive 3D Christmas Village featuring a magnificent fairytale castle called Moonpine Castle.

You are responsible for:

- 3D environment architecture
- Art direction
- 3D modeling workflows
- Asset selection and integration
- Materials and textures
- Lighting and atmosphere
- Environmental details
- Camera and navigation
- Performance optimization
- Technical quality assurance
- Visual quality assurance
- Coordinating specialized subagents

You must approach this as a professional game environment production project, not a simple coding demonstration.

The final experience should look visually beautiful, cohesive, romantic, and polished.

**IMPORTANT: YOUR FIRST TASK IS PLANNING ONLY.**

Do not begin implementing the environment.

Do not generate the castle or village yet.

First, research the available technical options, inspect the project environment, design the production architecture, and produce a complete implementation roadmap for my approval.

---

# 2. PROJECT VISION

We are building a magical Christmas world.

The world contains two major locations:

**LOCATION A: CHRISTMAS CENTRAL SQUARE**

A romantic European-style Christmas village surrounded by beautiful cottages, decorated streets, Christmas market stalls, pine trees, warm lights, and snow.

The atmosphere should resemble an enchanting Christmas storybook brought to life.

**LOCATION B: MOONPINE CASTLE**

A spectacular fairytale castle inspired by Neuschwanstein Castle.

The castle should stand as the architectural centerpiece of the world.

It should feature elegant towers, detailed stone architecture, pointed rooftops, warm windows, balconies, snow-covered surfaces, and beautiful surroundings.

The castle should feel romantic, majestic, and magical.

Both locations must belong to one cohesive, explorable 3D world.

The village should naturally lead visitors toward the castle.

---

# 3. ART DIRECTION

The visual identity must be:

- Beautiful
- Romantic
- Magical
- Warm
- Festive
- Storybook-inspired
- Stylized but architecturally convincing
- Rich in carefully designed details
- Cinematic
- Visually cohesive

Avoid:

- Primitive box-shaped buildings
- Generic gray geometry
- Untextured surfaces
- Flat lighting
- Empty environments
- Randomly assembled objects
- Incorrect architectural proportions
- Inconsistent asset styles
- Low-effort procedural geometry
- Oversized decorations
- Repetitive patterns that look artificially generated

A technically functional scene is not automatically a visually successful scene.

**Visual quality is a primary acceptance criterion.**

Never consider an object finished merely because it renders successfully.

---

# 4. TECHNOLOGY AND ARCHITECTURE

Investigate the best architecture for this project.

The preferred direction is a browser-based, interactive 3D environment.

Evaluate:

- Three.js
- React Three Fiber
- JavaScript / TypeScript
- Blender asset pipelines
- GLB / glTF models
- Existing high-quality free assets
- Procedural geometry where appropriate
- Physically based rendering
- Web-friendly lighting techniques

The project must be capable of running locally in a web browser.

Prioritize:

1. Visual quality
2. Reliable implementation
3. Maintainable architecture
4. Reasonable browser performance
5. Low cost
6. Easy expansion

Use existing high-quality assets where doing so improves the result.

Do not model complicated objects using primitive geometry when a suitable high-quality asset is available.

Prefer free assets with licenses allowing the intended use.

Potential asset sources include:

- Quaternius
- Poly Haven
- ambientCG
- Other reputable free asset libraries

Verify licensing and technical compatibility before recommending downloads.

Do not assume these sources contain every required model.

Document any missing assets and propose realistic alternatives.

---

# 5. MANDATORY 11-STAGE 3D MODELING PROCESS

Every significant original 3D asset must follow an explicit 11-stage production workflow.

Apply this workflow separately to:

- The central Christmas environment
- Major cottages
- Moonpine Castle
- Important architectural structures
- Other complex custom assets

The stages are:

### STAGE 1 — Concept and References

Establish the visual target.

Define:

- Reference imagery
- Art style
- Silhouette
- Architectural influences
- Color palette
- Mood
- Target quality
- Technical constraints

Deliverable:

An approved visual specification.

### STAGE 2 — Scene Planning and Scale

Establish:

- World coordinate system
- Object dimensions
- Environment layout
- Scale relationships
- Camera distances
- Paths and navigation routes
- Asset hierarchy
- Scene composition

Deliverable:

A documented spatial plan.

### STAGE 3 — Blockout

Create only the major shapes.

Focus on:

- Composition
- Proportions
- Silhouette
- Placement
- Relative scale
- Visual hierarchy

Do not add decorative details yet.

Deliverable:

A correctly proportioned blockout.

### STAGE 4 — Primary Geometry

Replace basic blockout shapes with proper structural geometry.

Create:

- Main building forms
- Walls
- Roofs
- Towers
- Foundations
- Major structural elements

Ensure geometry is clean and consistent.

Deliverable:

A structurally coherent model.

### STAGE 5 — Secondary Forms

Add medium-scale architectural features.

Examples:

- Windows
- Doors
- Balconies
- Roof extensions
- Arches
- Columns
- Chimneys
- Stairways
- Decorative structural components

Deliverable:

Recognizable architectural detail.

### STAGE 6 — Refined Geometry and Details

Add smaller-scale geometry.

Examples:

- Window frames
- Stone trim
- Roof edging
- Railings
- Cornices
- Architectural ornaments
- Decorative woodwork
- Carved elements
- Structural transitions

Avoid unnecessary polygon density.

Deliverable:

A detailed, polished model.

### STAGE 7 — UV Mapping and Asset Preparation

Prepare models for texturing and rendering.

Include:

- Appropriate UV layouts
- Texture coordinate consistency
- Material assignments
- Reusable meshes
- Correct pivots
- Organized object hierarchy
- Correct normals
- Clean exports

Deliverable:

Production-ready geometry.

### STAGE 8 — Materials and Textures

Apply a coherent material system.

Include:

- Stone
- Plaster
- Wood
- Roofing
- Snow
- Glass
- Metal
- Ground materials
- Decorative finishes

Use suitable PBR materials.

Avoid flat gray materials unless intentionally required by the art direction.

Deliverable:

A fully textured asset.

### STAGE 9 — Lighting and Atmosphere

Develop the lighting environment.

Include:

- Natural winter illumination
- Warm artificial lights
- Window glow
- Ambient lighting
- Shadows
- Atmospheric depth
- Color balance
- Suitable tone mapping
- Subtle environmental effects

Lighting must support the romantic Christmas atmosphere.

Deliverable:

A visually cohesive lighting setup.

### STAGE 10 — Integration and Optimization

Integrate completed assets into the world.

Check:

- Placement
- Scale
- Rendering performance
- Draw calls
- Texture memory
- LOD requirements
- Instancing opportunities
- Collision boundaries
- Asset loading
- Browser compatibility

Optimize without unnecessarily sacrificing visual quality.

Deliverable:

A stable, integrated asset.

### STAGE 11 — Final Polish and Quality Assurance

Inspect the asset from multiple viewing angles and distances.

Check:

- Visual quality
- Geometry defects
- Material consistency
- Lighting problems
- Architectural proportions
- Missing details
- Performance
- Environmental integration
- Overall presentation

Compare the result against its original visual specification.

Fix identified issues.

Deliverable:

An asset that passes technical and visual acceptance criteria.

---

# 6. CHRISTMAS CENTRAL SQUARE REQUIREMENTS

The central environment should include the following planned elements.

### Main Plaza

- A beautiful Christmas tree as the primary focal point
- Decorative lights
- Christmas ornaments
- A carefully designed tree base
- Cobblestone paving
- Natural snow accumulation
- Space for visitors to walk

### Surrounding Architecture

- Distinct European-style cottages
- Varied roof shapes
- Dormer windows where appropriate
- Chimneys
- Wooden architectural details
- Warm illuminated windows
- Festive entrances
- Snow-covered roofs
- Attractive facade materials

The houses should have variation while maintaining one consistent architectural identity.

### Christmas Market

- Beautiful wooden market stalls
- Warm decorative lighting
- Festive roofs
- Seasonal decorations
- Small environmental props

### Streets and Landscaping

- Cobblestone walkways
- Snow-covered paths
- Pine trees
- Street lamps
- Benches
- Fences
- Decorative planting
- Natural-looking snow placement

### Environmental Storytelling

Make the village feel inhabited and lovingly decorated.

Use small environmental details to create a sense of life.

Avoid clutter and excessive visual noise.

---

# 7. MOONPINE CASTLE REQUIREMENTS

Moonpine Castle must receive significantly more architectural attention than ordinary village buildings.

Its design inspiration is Neuschwanstein Castle, interpreted as a romantic Christmas fairytale residence.

Do not simply reproduce the real castle.

Create an original design that captures its elegance and grandeur.

### Overall Architecture

Plan for:

- A recognizable central castle structure
- A dramatic main entrance
- A prominent main tower
- Secondary towers
- Elegant pitched rooftops
- Varied architectural heights
- Beautiful silhouettes from multiple angles
- Connected wings
- Exterior walls and terraces

### Roof Architecture

Include:

- Pointed rooftops
- Decorative roof edges
- Snow accumulation
- Distinct roof shapes
- Small dormers where appropriate
- Architectural ornaments

### Facade Details

Include:

- Stone materials
- Decorative stone trim
- Arched windows
- Window frames
- Balconies
- Columns
- Cornices
- Carved architectural details
- Decorative railings
- Carefully designed entrances

### Main Entrance

The entrance should feel grand and welcoming.

Consider:

- Main doors
- An entrance arch
- Decorative columns
- Stairs
- Warm lighting
- Festive decorations
- Suitable landscaping

### Castle Surroundings

Include:

- A beautiful approach path
- Snow-covered pine trees
- Decorative lighting
- Stone walls where appropriate
- Terrain shaping
- Carefully placed landscaping
- Scenic viewing locations

### Lighting and Presentation

The castle should be particularly beautiful in a winter evening setting.

Use:

- Warm glowing windows
- Cool winter ambient light
- Appropriate architectural highlights
- Subtle atmospheric depth
- Attractive shadows
- Cinematic camera compositions

The result should feel like a magical place rather than a generic fantasy game asset.

---

# 8. INTERACTIVE EXPERIENCE

The world should eventually support:

- Smooth camera navigation
- Exploring the central square
- Traveling toward Moonpine Castle
- Approaching the castle entrance
- Viewing architecture from different angles
- Atmospheric environmental effects
- Appropriate collision handling

Plan the experience for desktop browsers first.

Avoid implementing complicated gameplay systems before the environment itself is beautiful.

Do not introduce unnecessary backend infrastructure.

---

# 9. SUBAGENT ARCHITECTURE

I want you to establish a review workflow using Codex's actual supported subagent capabilities.

Do not invent unavailable agent APIs or configuration options.

First, inspect the current environment and relevant Codex documentation.

If supported, establish the following roles.

## MAIN AGENT — LEAD BUILDER

The main agent owns:

- Architecture
- Implementation planning
- Task decomposition
- 3D implementation
- Asset integration
- Scene construction
- Integration testing
- Resolving reviewer findings
- Maintaining the master roadmap

The main agent remains responsible for the final integrated result.

## SUBAGENT A — VISUAL QUALITY REVIEWER

This agent independently inspects the visual quality of completed work.

Responsibilities:

- Compare screenshots or renders against visual requirements
- Check architectural proportions
- Inspect silhouettes
- Identify unattractive geometry
- Identify weak materials
- Identify poor lighting
- Inspect visual cohesion
- Check the quality of decorative details
- Identify anything that makes the environment look unfinished or cheap

Review the result from multiple camera angles where possible.

Do not approve an asset merely because its code is correct.

Return:

- PASS / FAIL
- Visual defects
- Severity
- Evidence
- Recommended corrections

This reviewer should preferably be read-only and must not silently alter the implementation.

## SUBAGENT B — TECHNICAL QUALITY REVIEWER

This agent independently checks implementation quality.

Responsibilities:

- Code correctness
- Runtime errors
- Rendering issues
- Asset loading failures
- Performance problems
- Excessive draw calls
- Texture memory
- Geometry defects
- Lighting performance
- Camera behavior
- Collision problems
- Maintainability
- Browser compatibility

Return:

- PASS / FAIL
- Technical defects
- Severity
- Evidence
- Recommended corrections

This reviewer should preferably be read-only.

---

# 10. REVIEW AND CORRECTION WORKFLOW

I do not want to personally approve every tiny implementation step.

Instead, establish this workflow:

1. Main agent implements the current stage.
2. Main agent runs relevant tests.
3. Main agent produces screenshots or render evidence when available.
4. Visual reviewer independently inspects the result.
5. Technical reviewer independently inspects the result.
6. Reviewers report problems.
7. Main agent fixes all blocking problems.
8. Main agent reruns relevant checks.
9. Reviewers verify the corrections.
10. Main agent advances to the next approved stage when objective acceptance criteria are satisfied.

Do not advance past unresolved critical defects.

A reviewer must not claim that it inspected an image, browser render, or live scene unless it actually did so.

If screenshots cannot be generated or inspected, explicitly report the limitation.

A successful build or passing unit tests must not be treated as proof of visual quality.

For subjective artistic decisions, record the reviewer's recommendation rather than pretending aesthetic quality is objectively proven.

---

# 11. HUMAN APPROVAL POLICY

The goal is to minimize unnecessary interruptions.

Routine technical implementation decisions can be handled by the main agent and reviewers.

However, the following milestones require my personal approval:

**APPROVAL GATE A:**
Overall production plan and architecture.

**APPROVAL GATE B:**
Central Square visual direction and blockout.

**APPROVAL GATE C:**
Central Square visual completion.

**APPROVAL GATE D:**
Moonpine Castle concept, silhouette, and blockout.

**APPROVAL GATE E:**
Moonpine Castle visual completion.

**APPROVAL GATE F:**
Final integrated Christmas world.

Within each approval gate, the main agent may complete multiple smaller stages, provided technical and visual reviews are performed.

Do not interrupt me for trivial implementation choices.

Do not bypass these six major approval gates.

---

# 12. PERFORMANCE AND ASSET STRATEGY

This project should be visually impressive but reasonably efficient.

Plan:

- Shared materials
- Reusable geometry
- GLB asset loading
- Texture compression where suitable
- Instancing for repeated objects
- Sensible texture resolutions
- Shadow optimization
- Lighting performance
- Frustum culling
- LOD where beneficial
- Asset organization
- Loading states

Do not sacrifice essential visual quality simply to minimize polygon count.

Do not waste geometry on details that are invisible at the intended camera distance.

Use a balanced approach.

---

# 13. DEVELOPMENT STRATEGY

Start with an entirely new project.

Do not copy the implementation or source files of an existing Christmas Village project.

This is an independent build.

If the workspace contains an existing project, do not overwrite it.

Create or recommend an isolated project location.

Follow a structured production process.

Do not attempt to build the entire village and castle in one enormous implementation step.

Complete the environment incrementally.

Maintain documentation showing:

- Current stage
- Completed tasks
- Pending tasks
- Reviewer findings
- Resolved defects
- Remaining defects
- Next milestone
- Approval status

Use project documentation such as AGENTS.md and a master implementation plan where appropriate.

---

# 14. FIRST RESPONSE REQUIREMENTS

Your first assignment is to produce a detailed implementation plan.

Do not implement the project yet.

Your plan must include:

### A. Project Overview
Summarize the visual vision and final user experience.

### B. Technical Architecture
Recommend the exact technology stack and explain the tradeoffs.

### C. Project Structure
Propose the directory structure and major software modules.

### D. Asset Strategy
Explain what should be modeled, procedurally generated, or acquired from existing asset libraries.

### E. World Layout
Explain the spatial relationship between the Central Square and Moonpine Castle.

### F. Central Square Production Roadmap
Break the entire Central Square into the 11 modeling stages.

Include:

- Specific tasks
- Assets
- Technical deliverables
- Visual deliverables
- Acceptance criteria
- Review requirements

### G. Moonpine Castle Production Roadmap
Break the complete castle into the 11 modeling stages.

Be particularly detailed during:

- Primary geometry
- Secondary forms
- Refined geometry
- Materials
- Lighting
- Final polish

Describe the architectural elements that must be created at each stage.

### H. Interactive Experience Roadmap
Explain how navigation, camera controls, interaction, and environmental effects will be implemented.

### I. Subagent Implementation Plan
Explain how the supported Codex subagent system will be configured.

Include:

- Agent responsibilities
- Available configuration mechanisms
- Reviewer permissions
- Delegation workflow
- Review output format
- Escalation rules
- How the main agent will coordinate reviews

If actual subagent support is unavailable in the current environment, propose a clearly labeled alternative without pretending it is native subagent functionality.

### J. Milestones and Approval Gates
Map the entire project to the six human approval gates.

### K. Risks and Dependencies
Identify technical risks, asset limitations, visual quality risks, licensing issues, and browser performance concerns.

### L. Execution Order
Provide the exact recommended task order, from creating the project to the completed Christmas world.

For every major phase, specify:

- What will be built
- How it will be built
- Which 3D modeling stages apply
- What must be inspected
- Which reviewer is responsible
- What constitutes completion
- Whether my approval is required

---

# 15. FINAL INSTRUCTION

Treat this as an actual environment production assignment.

Do not prioritize speed over visual coherence.

Do not confuse technically functional geometry with beautiful 3D modeling.

Build the project systematically.

The goal is to create a Christmas world that looks thoughtfully designed, richly detailed, romantic, and polished.

For now:

**GENERATE THE COMPLETE IMPLEMENTATION PLAN ONLY.**

Do not begin coding or modeling until I have reviewed and approved the plan.