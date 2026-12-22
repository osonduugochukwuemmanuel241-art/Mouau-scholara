import type { ModuleSeed } from './types';

export const CEET1_TEACHINGS: Record<string, ModuleSeed> = {
  'ENG 111::0': {
    summary:
      'Professional engineering in Nigeria is regulated by COREN and the Nigerian Society of Engineers (NSE), binding practitioners to public safety, environmental stewardship, and zero-tolerance ethical integrity.',
    learningObjectives: [
      'Distinguish the roles of COREN (statutory regulator) and NSE (professional society) in Nigeria.',
      'Trace the four engineering cadre tiers (Artisan, Craftsman, Technologist, Registered Engineer).',
      'Apply core clauses of the COREN Code of Ethics in whistleblowing, safety sign-offs, and conflict of interest.',
      'Contrast branches of engineering across MOUAU CEET departments.',
    ],
    coreTeaching: String.raw`### 1. Engineering Regulation in Nigeria: COREN vs. NSE
- **COREN (Council for the Regulation of Engineering in Nigeria):** Statutory federal body (Act CAP E11) empowered to **accredit** university engineering programs, register practitioners ('R.Eng.'), and prosecute quacks. Practicing or signing drawings as an Engineer in Nigeria without COREN registration is illegal.
- **NSE (Nigerian Society of Engineers):** Voluntary umbrella professional body promoting continuing education, technical conferences, and peer networking.

### 2. The Four-Tier Engineering Family
| Cadre | Typical Academic Qualification | Core Workplace Focus |
| :--- | :--- | :--- |
| **Engineer ('R.Eng.')** | B.Eng. / B.Sc. (5 yrs) + 4 yrs supervised practice | System design, mathematical modeling, project sign-off |
| **Technologist** | HND / B.Tech. | Equipment calibration, lab supervision, fabrication ops |
| **Technician** | OND | Maintenance troubleshooting, wiring, component assembly |
| **Craftsman / Artisan** | Trade Test / Nabteb | Welding, lathe machining, masonry, plumbing execution |

### 3. Core Ethical Canons
1. **Paramount Public Safety:** Hold the safety, health, and welfare of the public above employer profit or deadline pressure.
2. **Competence Boundary:** Undertake assignments strictly within verified training/competence.
3. **Integrity & Anti-Bribery:** Never falsify concrete cube crush tests, soil bearing reports, or tender bids.`,
    keyFormulasOrRules: [
      'COREN = Statutory licensing & accreditation regulator; NSE = Professional association',
      'Public safety ALWAYS overrides client cost-cutting or contractor deadlines',
      'Design Safety Factor: $\\text{FoS} = \\frac{\\text{Ultimate or Yield Strength}}{\\text{Working Design Stress}} > 1$',
      'B.Eng. graduates register first as Graduate Engineers, complete 4 years pupillage, then pass COREN interview',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Resolving a Building Site Ethical Conflict',
        problem: String.raw`A site contractor asks a junior engineer to sign off concrete beam pours despite missing 28-day cube strength results. What must the engineer do under COREN ethics?`,
        solution: String.raw`Refuse immediately to falsify sign-off (**Canon of Public Safety & Honesty**), document the missing cube test in writing to the Resident Engineer/Client, and mandate non-destructive Schmidt Hammer / core testing before loading the slab.`,
      },
      {
        title: 'Example 2 · Safety Factor & Inclined Load Verification',
        problem: String.raw`A scaffold tie-rod rated at $50\text{ kN}$ yield tension holds a diagonal brace at $\theta = 30^\circ$ carrying vertical component $V = 12\text{ kN}$. Find axial force ($V = F\sin 30^\circ$) and Factor of Safety.`,
        solution: String.raw`Axial load $F = \frac{12}{\sin 30^\circ} = 24\text{ kN}$. Thus $\text{FoS} = \frac{50}{24} = 2.08 > 2.0$ (safe!).`,
      },
    ],
    examPitfalls: [
      'Confusing **COREN** (statutory licensing) with **NSE** (voluntary society).',
      'Thinking a B.Eng. certificate alone grants `R.Eng.` seal authority without 4 years post-graduation practice and registration.',
      'Signing unverified test reports "just to avoid project delay".',
    ],
    practiceQuestions: [
      {
        question: 'Distinguish the statutory mandate of COREN from that of the NSE.',
        answer: '**COREN** legally licenses practitioners and accredits degrees in Nigeria; **NSE** is the voluntary professional fellowship advancing engineering welfare and CPD.',
      },
      {
        question: 'List the four recognized cadres in the Nigerian engineering team.',
        answer: '**Engineer, Engineering Technologist, Engineering Technician, and Craftsman/Artisan**.',
      },
      {
        question: 'What is an engineer’s highest ethical obligation?',
        answer: 'Holding **public safety, health, and welfare paramount**.',
      },
    ],
    nigerianContext:
      'Building collapse tragedies in Nigerian cities underscore why COREN engineering ethics is taught from 100 Level in CEET.',
  },

  'ENG 111::1': {
    summary:
      'Technical drawing communicates exact 3D engineering geometry unambiguously using multi-view Orthographic Projection (First vs. Third Angle), 3D Isometric projection ($30^\circ$ axes), and standardized line conventions.',
    learningObjectives: [
      'Interpret BS 308 / ISO line types (visible outlines, hidden dashed, centerlines, section hatching).',
      'Construct Front, Top (Plan), and Side views in both First-Angle and Third-Angle Orthographic Projection.',
      'Draw 3D Isometric views along $30^\circ$ receding axes and explain isometric scaling.',
      'Apply dimensioning, title block, and section-view conventions cleanly.',
    ],
    coreTeaching: String.raw`### 1. Orthographic Projection: First vs. Third Angle
Orthographic projection maps 3D objects onto mutually perpendicular 2D planes:
| Feature | First-Angle (European / Nigerian ISO) | Third-Angle (US / ASME) |
| :--- | :--- | :--- |
| **Arrangement** | Object sits **between** observer & plane | Plane sits **between** observer & object |
| **Top View (Plan)** | Placed **BELOW** Front View | Placed **ABOVE** Front View |
| **Left Side View** | Drawn on the **RIGHT** of Front View | Drawn on the **LEFT** of Front View |
| **ISO Symbol** | Cone frustum -> Circle on **right** | Circle on **left** -> Cone frustum |

### 2. Isometric Projection ($30^\circ$ Axes)
- Vertical lines remain vertical ($90^\circ$); horizontal depth/width edges recede at **$30^\circ$ above horizontal**.
- **True Isometric Scale:** Foreshortened by $\cos 35.26^\circ \approx 0.8165$ (though *isometric drawing* uses full $1:1$ lengths for speed).
- Circles in isometric become **ellipses** constructed via the 4-center method.

### 3. Line Hierarchy
Thick continuous ('0.5–0.7 mm') = visible edges; Thin continuous ('0.25 mm') = dimension/extension/hatching ($45^\circ$); Medium dashed = **hidden details**; Thin chain (long-short dash) = **centerlines & symmetry axes**.`,
    keyFormulasOrRules: [
      'First Angle: View projects **behind** the object (Top goes BELOW Front; Right side goes LEFT)',
      'Third Angle: View stays on the **same side** you look from (Top goes ABOVE Front)',
      'Always state the Projection Symbol in the bottom-right **Title Block**',
      'Isometric axes stand at $120^\circ$ apart ($30^\circ$ left, $30^\circ$ right, $90^\circ$ vertical)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Positioning Views Correctly in First- vs. Third-Angle',
        problem: String.raw`You inspect a stepped machine bracket from the Front and from Above (Plan). Where does the Plan sit relative to the Front view in First-Angle vs. Third-Angle?`,
        solution: String.raw`- **First-Angle:** Looking from top pushes the projection downward onto the horizontal plane, so **Plan sits directly BELOW Front View**.
- **Third-Angle:** The transparent glass box sits between eye and object, so **Plan sits directly ABOVE Front View**.`,
      },
      {
        title: 'Example 2 · Computing Isometric Projected Height Using Sine/Cosine',
        problem: String.raw`An oblique bracket edge of true length $L = 100\text{ mm}$ is drawn along a $30^\circ$ isometric axis on paper. Calculate its horizontal ($x$) and vertical ($y$) screen offsets.`,
        solution: String.raw`$\Delta x = 100\cos 30^\circ = 86.60\text{ mm}$, and $\Delta y = 100\sin 30^\circ = 50.00\text{ mm}$. Every $30^\circ$ isometric line rises exactly half its length vertically!`,
      },
    ],
    examPitfalls: [
      'Mixing First-Angle and Third-Angle layout within the same drawing sheet.',
      'Crossing dimension extension lines needlessly or placing dimensions inside hidden outlines.',
      'Drawing hidden edges with solid lines instead of uniform short dashes.',
    ],
    practiceQuestions: [
      {
        question: 'In First-Angle Projection, where is the Right-Hand Side View placed relative to the Front Elevation?',
        answer: 'Directly to the **LEFT** of the Front Elevation.',
      },
      {
        question: 'At what angle to the horizontal are the left and right receding axes drawn in Isometric Projection?',
        answer: '**$30^\circ$** (forming $120^\circ$ angles between all three axes).',
      },
      {
        question: 'Which line style represents an internal bore or hidden edge behind a solid face?',
        answer: 'A medium **dashed line**.',
      },
    ],
    nigerianContext:
      'Every CEET engineering student takes Engineering Drawing in 100 Level using drawing boards and AutoCAD.',
  },

  'ENG 111::2': {
    summary:
      'Manufacturing tolerances define permissible dimensional bounds (Clearance, Transition, and Interference Fits) verified precisely using Vernier calipers, micrometers, and dial indicators.',
    learningObjectives: [
      'Define Nominal Size, Limits, Tolerance, Allowance, and Clearance/Interference Fits.',
      'Compute Hole Basis fits (Upper/Lower deviation) for shafts and holes.',
      'Read metric Vernier calipers ($0.02\text{ mm}$ / $0.05\text{ mm}$) and micrometer screw gauges ($0.01\text{ mm}$) including zero-error correction.',
      'Explain calibration and care of workshop metrology instruments.',
    ],
    coreTeaching: String.raw`### 1. Limits, Fits & Tolerance Mathematics
No machine produces an exact mathematical dimension; **Tolerance** ($= \text{Upper Limit} - \text{Lower Limit}$) bounds acceptable variation:
- **Clearance Fit:** Hole is **always larger** than shaft ($\text{Min Hole} > \text{Max Shaft}$ -> free rotation/sliding).
- **Interference Fit:** Shaft is **always larger** than hole ($\text{Max Hole} < \text{Min Shaft}$ -> shrink/press fit for gears).
- **Transition Fit:** Tolerance zones overlap (tight location fit).

### 2. Precision Metrology Instruments
| Instrument | Standard Least Count | Best Measured Feature | Zero-Error Rule |
| :--- | :--- | :--- | :--- |
| **Steel Rule** | $0.5\text{–}1.0\text{ mm}$ | Rough cut lengths | Align eye perpendicular (no parallax) |
| **Vernier Caliper** | $0.02\text{ mm}$ (50-div) | Outside/inside diameters & depth | Subtract $+ve$ error; add $-ve$ error |
| **Micrometer Screw Gauge** | $0.01\text{ mm}$ ($0.5\text{ mm}$ pitch / 50) | High-precision shaft/wire diameter | Use ratchet thimble lightly—never over-torque! |`,
    keyFormulasOrRules: [
      'Tolerance $= \\text{Max Limit} - \\text{Min Limit}$',
      'Minimum Clearance $= \\text{Smallest Hole} - \\text{Largest Shaft}$',
      'Total Reading = Main Scale Reading + (Coinciding Vernier/Thimble Division $\\times$ Least Count) $-$ Zero Error',
      'Micrometer pitch $= 0.5\text{ mm}$ per revolution with 50 thimble marks $\\implies \\text{LC} = 0.01\text{ mm}$',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Reading a Micrometer with Positive Zero Error',
        problem: String.raw`A micrometer has $+0.03\text{ mm}$ zero error. Measuring a pump shaft shows main sleeve at $12.5\text{ mm}$ and thimble division $34$ aligned ($\text{LC} = 0.01\text{ mm}$). Find the true shaft diameter.`,
        solution: String.raw`Observed reading $= 12.5 + (34 \times 0.01) = 12.84\text{ mm}$.
Subtract positive zero error: $\text{True Diameter} = 12.84 - 0.03 = 12.81\text{ mm}$.`,
      },
      {
        title: 'Example 2 · Sine Bar Angle Measurement Verification',
        problem: String.raw`A machinist checks a tapered shaft using a $200\text{ mm}$ precision **sine bar** resting on slip gauges stacked to height $h = 51.76\text{ mm}$. Compute the taper angle $\theta$.`,
        solution: String.raw`By geometry, $\sin\theta = \frac{h}{L} = \frac{51.76}{200} = 0.2588 \implies \theta = \arcsin(0.2588) = 15.0^\circ$. Sine bars convert linear gauge blocks into sub-arcminute angular metrology!`,
      },
    ],
    examPitfalls: [
      'Adding instead of subtracting a **positive** zero error.',
      'Forgetting the half-millimetre ($0.5\text{ mm}$) mark on a micrometer main sleeve.',
      'Confusing **Clearance Fit** (always gap) with **Transition Fit** (ranges may overlap).',
    ],
    practiceQuestions: [
      {
        question: 'A hole is $25.00^{+0.02}_{-0.00}\text{ mm}$ and shaft is $24.98^{+0.00}_{-0.02}\text{ mm}$. Classify the fit and find maximum clearance.',
        answer: '**Clearance fit** (smallest hole $25.00 >$ largest shaft $24.98$). Max clearance $= 25.02 - 24.96 = \mathbf{0.06\text{ mm}}$.',
      },
      {
        question: 'What is the least count of a standard metric micrometer whose spindle advances $0.5\text{ mm}$ per turn with 50 thimble divisions?',
        answer: '$0.5 / 50 = \mathbf{0.01\text{ mm}}$.',
      },
      {
        question: 'Why must you tighten a micrometer using its friction ratchet rather than the main thimble?',
        answer: 'To apply uniform light contact pressure so you neither compress soft workpieces nor bend the precision screw threads.',
      },
    ],
    nigerianContext:
      'Metrology and sine-bar inspection labs are core practicals in MOUAU’s Mechanical & Production Engineering workshop.',
  },

  'ENG 111::3': {
    summary:
      'Engineering workshop practice enforces strict PPE and machine-guard discipline across hand fitting (filing, hacksawing, tapping) and powered centre-lathe/drilling operations with calibrated cutting speeds.',
    learningObjectives: [
      'Enforce mandatory workshop PPE (goggles, steel-toe boots, tucked sleeves, zero loose jewelry/ties).',
      'Execute fitting operations: marking out, cross/draw filing, hacksaw blade tensioning, and thread tapping.',
      'Explain primary centre-lathe operations (facing, cylindrical turning, taper turning, boring, parting).',
      'Calculate spindle RPM ($N = 1000 V / (\pi D)$) for safe lathe and drill press feeds.',
    ],
    coreTeaching: String.raw`### 1. Golden Rules of Workshop Safety
- Wear **safety goggles** at every turning/drilling/grinding station; wear **steel-toe boots**; NEVER wear loose sleeves, neckties, rings, or gloves near rotating chucks!
- **NEVER leave a chuck key inside the lathe chuck** (if switched on, it launches like a projectile!).

### 2. Fitting vs. Machining Operations
- **Hand Fitting:** Scribing & centre-punching -> Hacksawing (teeth pointing **forward**, cutting on forward stroke) -> Flat/draw filing -> **Tapping** internal threads (Taper -> Second -> Bottoming taps, backing half-turn to break chips).
- **Centre Lathe Operations:**
  - *Facing:* Cutting flat perpendicular end faces.
  - *Plain Turning:* Reducing outer diameter parallel to axis.
  - *Taper Turning:* Swiveling the compound slide by angle $\alpha$ ($\tan\alpha = \frac{D - d}{2L}$).
- **Spindle Speed Formula:**
  $$N\text{ (RPM)} = \frac{1000\,V}{\pi D}$$
  where $V$ is cutting speed ($\text{m/min}$) and $D$ is diameter ($\text{mm}$).`,
    keyFormulasOrRules: [
      'Spindle Speed: $N = \\frac{1000 V}{\\pi D}$ (RPM) — smaller drill/workpiece diameter needs HIGHER RPM',
      'Always remove the lathe chuck key immediately after tightening!',
      'Hacksaw blades cut strictly on the **forward stroke** with light lift on return',
      'Drill bit lip clearance angle & coolant prevent work hardening and snapped bits',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Selecting Safe Lathe Spindle Speed (RPM)',
        problem: String.raw`A mild-steel shaft of diameter $D = 40\text{ mm}$ is turned with HSS tooling at recommended cutting speed $V = 30\text{ m/min}$. Calculate the spindle RPM.`,
        solution: String.raw`$$N = \frac{1000 \times 30}{\pi \times 40} = \frac{30{,}000}{125.66} \approx 238.7\text{ RPM}$$
Set the lathe gearbox to the nearest available speed below or near $240\text{ RPM}$ and apply cutting coolant.`,
      },
      {
        title: 'Example 2 · Oscillating Crank-Shaper Stroke Velocity via Sine',
        problem: String.raw`In workshop shaping machines, reciprocating ram velocity approximates $v(t) = 0.8\sin(4\pi t)\text{ m/s}$. Find peak mid-stroke velocity ($t = 0.125\text{ s}$) and reversal velocity ($t = 0.25\text{ s}$).`,
        solution: String.raw`At $t = 0.125\text{ s}$: $v = 0.8\sin(\pi/2) = 0.8\text{ m/s}$ (maximum cut speed). At $t = 0.25\text{ s}$: $v = 0.8\sin(\pi) = 0$ (ram stops cleanly to reverse stroke).`,
      },
    ],
    examPitfalls: [
      'Wearing loose cotton gloves near a spinning lathe chuck or drill spindle (entanglement hazard!).',
      'Mixing units in $N = 1000V/(\pi D)$ ($V$ is in $\text{m/min}$, $D$ is in $\text{mm}$).',
      'Forcing a tap continuously without reversing periodically to snap swarf chips.',
    ],
    practiceQuestions: [
      {
        question: 'Why must you NEVER wear gloves or loose long sleeves while operating a centre lathe or pillar drill?',
        answer: 'Rotating chucks or drill flutes can **snag fabric/gloves and pull your hand violently into the machine**.',
      },
      {
        question: 'Calculate the required drill press RPM for a $10\text{ mm}$ HSS drill bit cutting aluminum at $V = 62.8\text{ m/min}$.',
        answer: '$N = \frac{1000 \times 62.8}{\pi \times 10} \approx \mathbf{2{,}000\text{ RPM}}$.',
      },
      {
        question: 'Name the three taps in a standard metric hand-tapping set in exact order of use.',
        answer: '**Taper tap -> Second (Plug) tap -> Bottoming tap**.',
      },
    ],
    nigerianContext:
      'CEET 100-level students complete fitting, foundry, welding, and lathe turning workshops on campus at Umudike.',
  },

  'ENG 121::0': {
    summary:
      'Structured engineering algorithms translate physical problems into unambiguous finite steps represented cleanly via ANSI flowcharts and language-independent pseudocode before coding.',
    learningObjectives: [
      'Identify standard ANSI flowchart symbols (Terminal, Process, Decision, Input/Output, Connector).',
      'Express sequence, selection (`IF-ELSE`), and iteration (`FOR` / `WHILE`) constructs in clean pseudocode.',
      'Trace algorithm correctness step-by-step using dry-run variable trace tables.',
      'Spot off-by-one loop errors, infinite loops, and uninitialized accumulators.',
    ],
    coreTeaching: String.raw`### 1. Five Essential Properties of an Algorithm
1. **Finiteness** (must terminate) | 2. **Definiteness** (unambiguous steps) | 3. **Inputs** ($\ge 0$) | 4. **Outputs** ($\ge 1$) | 5. **Effectiveness** (executable basic operations).

### 2. ANSI Flowchart Symbols
| Shape | Meaning | Rule |
| :--- | :--- | :--- |
| **Oval / Stadium** | Start / Stop | Exactly 1 entry or 1 exit |
| **Parallelogram** | Input / Output | 'READ x', 'PRINT y' |
| **Rectangle** | Processing / Assignment | 'sum <- sum + x' |
| **Diamond** | Decision / Branch | **Must have 2 labeled exits** ('True/Yes', 'False/No') |

### 3. Structured Pseudocode Control Blocks
Every engineering program combines **Sequence**, **Selection** ('IF ... THEN ... ELSE ... ENDIF'), and **Iteration** ('WHILE ... DO ... ENDWHILE' or 'FOR i <- 1 TO N'). Always guard divisions against zero denominators!`,
    keyFormulasOrRules: [
      'Diamond decision blocks MUST label Yes/No or True/False exit branches clearly',
      'Initialize accumulators (`sum = 0`, `prod = 1`) BEFORE entering a loop',
      'Guard physical equations against invalid domains (e.g., divide-by-zero, negative square root)',
      'Trace tables verify logic on small $N$ before typing a single line of Python/MATLAB',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Pseudocode & Trace Table for Engineering Mean & Max',
        problem: String.raw`Write pseudocode to compute the average of $N$ positive sensor readings and trace it on $[12, 18, 15]$.`,
        solution: String.raw`1. 'INPUT N' (verify $N > 0$); 'sum <- 0'
2. 'FOR i <- 1 TO N: INPUT x; sum <- sum + x; ENDFOR'
3. 'avg <- sum / N; PRINT avg'
**Trace:** $i=1 \implies sum=12$; $i=2 \implies sum=30$; $i=3 \implies sum=45 \implies avg = 45/3 = 15$.`,
      },
      {
        title: 'Example 2 · Generating a Tabulated Sine Wave Algorithmically',
        problem: String.raw`Trace a loop 'FOR k <- 0 TO 4: theta <- k * pi / 4; y <- 10 * sin(theta)' to verify waveform output.`,
        solution: String.raw`- $k=0$: $\theta=0, y=0$ | $k=1$: $\theta=\pi/4, y=7.07$ | $k=2$: $\theta=\pi/2, y=10.0$ | $k=3$: $y=7.07$ | $k=4$: $y=0$. Clean half-cycle synthesis!`,
      },
    ],
    examPitfalls: [
      'Forgetting to initialize `sum = 0` or `count = 0` before loops.',
      'Drawing decision diamonds without labeling Yes/No exit arrows.',
      'Using a `WHILE` loop whose control variable never updates (infinite loop!).',
    ],
    practiceQuestions: [
      {
        question: 'Which flowchart shape represents an `IF (x > 0)` decision branch?',
        answer: 'A **Diamond** (with clearly labeled True/Yes and False/No exit arrows).',
      },
      {
        question: 'What happens if `prod` is initialized to `0` instead of `1` before a factorial multiplication loop?',
        answer: 'Every multiplication produces **`0`**, returning the wrong result `0` instead of $N!$.',
      },
      {
        question: 'State the three universal control structures of structured programming.',
        answer: '**Sequence, Selection (branching), and Iteration (looping)**.',
      },
    ],
    nigerianContext:
      'ENG 121 prepares CEET freshers for numerical computing, MATLAB labs, and PLC control logic.',
  },

  'ENG 121::1': {
    summary:
      'Systems of linear engineering equations $Ax = b$ (truss forces, nodal circuits, mass balances) are solved systematically via Gaussian Elimination with Partial Pivoting and checked by matrix norms.',
    learningObjectives: [
      'Formulate engineering equilibrium/nodal systems into matrix equation $Ax = b$.',
      'Execute Forward Elimination and Back Substitution by hand and in Python/MATLAB.',
      'Explain why Partial Pivoting prevents divide-by-zero and round-off explosion.',
      'Verify solution accuracy using the residual vector $r = b - Ax$.',
    ],
    coreTeaching: String.raw`### 1. Gaussian Elimination Phases
Given $n$ equations in $n$ unknowns ($Ax = b$), build the augmented matrix $[A \mid b]$:
1. **Partial Pivoting:** At column $k$, swap row $k$ with the row $p \ge k$ having the **largest $|a_{pk}|$** (avoids zero pivots and minimizes floating-point roundoff).
2. **Forward Elimination:** Zero out all entries below pivot $a_{kk}$ using multiplier $m_{ik} = a_{ik}/a_{kk}$ and $R_i \leftarrow R_i - m_{ik}R_k$, leaving an **upper-triangular** system $Ux = c$.
3. **Back Substitution:** Solve bottom-up:
   $$x_n = \frac{c_n}{u_{nn}}, \qquad x_i = \frac{1}{u_{ii}}\left(c_i - \sum_{j=i+1}^{n} u_{ij}x_j\right)$$

### 2. Singularity & Residual Verification
If any pivot $u_{kk} = 0$ after row swaps, $\det(A) = 0$ (**singular** — no unique solution). Always check residual $\|r\|_\infty = \|b - A\hat{x}\|_\infty \approx 0$!`,
    keyFormulasOrRules: [
      'Gaussian Elimination complexity is $O(n^3/3)$ flops (far faster than Cramer’s Rule $O((n+1)!)$!)',
      'Row swap before dividing = **Partial Pivoting**',
      'In NumPy/MATLAB: `np.linalg.solve(A, b)` or `A \\ b` uses LU/Gaussian elimination automatically',
      'Orthogonal rotation matrices $R(\\theta)$ preserve vector length because $\\sin^2\\theta + \\cos^2\\theta = 1$',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Solving a $2\times 2$ Nodal System with Partial Pivoting',
        problem: String.raw`Solve $\begin{cases} 0x_1 + 2x_2 = 6 \\ 4x_1 + 2x_2 = 10 \end{cases}$ using partial pivoting.`,
        solution: String.raw`1. **Swap $R_1 \leftrightarrow R_2$** (zero pivot in row 1!): $\begin{bmatrix} 4 & 2 & | & 10 \\ 0 & 2 & | & 6 \end{bmatrix}$ (already upper-triangular!).
2. **Back substitution:** $x_2 = 6/2 = 3$; $4x_1 + 2(3) = 10 \implies x_1 = 1$. Residual $Ax - b = [0, 0]^T$.`,
      },
      {
        title: 'Example 2 · Inverting a 2D Trigonometric Rotation Matrix',
        problem: String.raw`Given $R(\theta) = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$ at $\theta = 30^\circ$, solve $R(30^\circ)x = [1, 0]^T$.`,
        solution: String.raw`Since $\det R = \cos^2\theta + \sin^2\theta = 1$, $R^{-1} = R^T = \begin{bmatrix} \cos 30^\circ & \sin 30^\circ \\ -\sin 30^\circ & \cos 30^\circ \end{bmatrix}$. Thus $x = [\cos 30^\circ, -\sin 30^\circ]^T = [0.8660, -0.5000]^T$.`,
      },
    ],
    examPitfalls: [
      'Dividing by a tiny/zero pivot without swapping rows first.',
      'Forgetting to apply row operations to the RHS vector $b$ alongside $A$.',
      'Computing huge determinants via Cramer’s Rule in code instead of Gaussian Elimination.',
    ],
    practiceQuestions: [
      {
        question: 'Why does engineering software prefer Gaussian Elimination over Cramer’s Rule for $100 \times 100$ systems?',
        answer: 'Gaussian elimination takes ~$O(n^3)$ steps (~330k ops), whereas Cramer’s rule requires computing $n+1$ determinants (~$10^{158}$ steps!).',
      },
      {
        question: 'What is the purpose of Partial Pivoting?',
        answer: 'Swapping rows to place the largest-magnitude entry on the diagonal prevents division by zero and reduces floating-point rounding error.',
      },
      {
        question: 'What does $\\|b - Ax\\| = 0$ confirm?',
        answer: 'That $x$ satisfies all original linear equations accurately (zero residual).',
      },
    ],
    nigerianContext:
      'Power-flow load studies, structural frame stiffness matrices, and chemical process balances all solve $Ax=b$.',
  },

  'ENG 121::2': {
    summary:
      'Nonlinear engineering equations $f(x)=0$ that defy closed-form algebra are solved numerically by bracketing (**Bisection**) or tangent-slope iteration (**Newton-Raphson**).',
    learningObjectives: [
      'Apply Intermediate Value Theorem ($f(a)f(b) < 0$) to bracket roots for Bisection.',
      'Execute Bisection iterations and compute exact error bound $(b-a)/2^n$.',
      'Derive and run Newton-Raphson iteration $x_{k+1} = x_k - f(x_k)/f\'(x_k)$.',
      'Compare Bisection (guaranteed linear convergence) vs. Newton-Raphson (fast quadratic, can diverge if $f\' \approx 0$).',
    ],
    coreTeaching: String.raw`### 1. Bisection Method (Guaranteed Bracketing)
If continuous $f(x)$ satisfies $f(a) \cdot f(b) < 0$, a root lies in $[a, b]$:
1. Midpoint $c = \frac{a+b}{2}$.
2. If $f(a)f(c) < 0$, set $b \leftarrow c$; else set $a \leftarrow c$.
3. Max error after $n$ halvings: $|e_n| \le \frac{b_0 - a_0}{2^n}$. **Always converges**, linearly.

### 2. Newton-Raphson Method (Quadratic Speed)
Approximate $f(x)$ by its tangent line at $x_k$:
$$x_{k+1} = x_k - \frac{f(x_k)}{f'(x_k)}$$
**Doubles correct decimal digits every iteration** near a simple root, **provided $f'(x_k) \ne 0$** and initial guess $x_0$ is reasonably close.

### 3. Comparison Table
| Criterion | Bisection | Newton-Raphson |
| :--- | :--- | :--- |
| **Needs Derivative $f'(x)$?** | **No** | **Yes** |
| **Convergence Speed** | Slow (Linear, halves interval) | Very Fast (**Quadratic**) |
| **Guaranteed to Converge?** | **Yes** (if $f(a)f(b)<0$) | No (fails near flat slope $f'=0$) |`,
    keyFormulasOrRules: [
      'Bracketing Condition: $f(a)\\cdot f(b) < 0$',
      'Newton-Raphson: $x_{k+1} = x_k - \\frac{f(x_k)}{f\'(x_k)}$',
      'Bisection Steps for tolerance $\\epsilon$: $n \\ge \\lceil \\log_2((b-a)/\\epsilon) \\rceil$',
      'Relative approximate error: $\\epsilon_a = \\left|\\frac{x_{k+1}-x_k}{x_{k+1}}\\right| \\times 100\\%$',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Two Iterations of Bisection on $f(x) = x^3 - x - 2$',
        problem: String.raw`Start with $[1, 2]$ ($f(1) = -2, f(2) = 4$). Perform 2 bisection steps.`,
        solution: String.raw`- **Step 1:** $c_1 = 1.5$, $f(1.5) = 3.375 - 1.5 - 2 = -0.125 < 0$. Since $f(1.5)f(2) < 0$, new bracket $= [1.5, 2]$.
- **Step 2:** $c_2 = 1.75$, $f(1.75) = 5.359 - 1.75 - 2 = +1.609 > 0$. New bracket $= [1.5, 1.75]$ (true root $\approx 1.5214$).`,
      },
      {
        title: 'Example 2 · Newton-Raphson on a Transcendental Sine Equation',
        problem: String.raw`Solve $f(x) = x - 2\sin x = 0$ (non-zero root) starting at $x_0 = 2.0\text{ rad}$ for 1 Newton-Raphson step.`,
        solution: String.raw`Derivative: $f'(x) = 1 - 2\cos x$.
At $x_0 = 2.0$: $f(2) = 2 - 2\sin(2) = 2 - 2(0.9093) = 0.1814$; $f'(2) = 1 - 2(-0.4161) = 1.8323$.
$$x_1 = 2.0 - \frac{0.1814}{1.8323} = 1.9010\text{ rad}$$
(True root $= 1.8955\text{ rad}$ — within $0.3\%$ in just ONE step!).`,
      },
    ],
    examPitfalls: [
      'Evaluating $\sin x$ in **degrees** instead of **radians** during Newton-Raphson ($d(\sin x)/dx = \cos x$ holds ONLY in radians!).',
      'Dividing by zero when $f\'(x_k) = 0$ at a local max/min.',
      'Forgetting to check $f(a)f(b) < 0$ before starting Bisection.',
    ],
    practiceQuestions: [
      {
        question: 'How many bisection iterations shrink an interval of width 1.0 down to error $\\le 0.001$?',
        answer: '$2^n \\ge 1000 \\implies n = \\mathbf{10\\text{ iterations}}$ ($2^{10}=1024$).',
      },
      {
        question: 'When can Newton-Raphson diverge or fail?',
        answer: 'When $f\'(x_k) = 0$ (horizontal tangent), near inflection points, or when $x_0$ starts too far from the root.',
      },
      {
        question: 'Write the Newton-Raphson update formula for $f(x) = x^2 - A$.',
        answer: '$x_{k+1} = x_k - \\frac{x_k^2 - A}{2x_k} = \\frac{1}{2}\\left(x_k + \\frac{A}{x_k}\\right)$.',
      },
    ],
    nigerianContext:
      'Solves pipe friction factor (Colebrook-White), chemical VLE bubble points, and diode I-V equations across CEET courses.',
  },

  'ENG 121::3': {
    summary:
      'Engineering data analysis transforms noisy lab measurements into clean plots (log-log, semi-log, residual charts) and best-fit models using Least-Squares Regression and $R^2$ goodness-of-fit.',
    learningObjectives: [
      'Choose appropriate plot types (scatter, semi-log, log-log, error bars) for engineering datasets.',
      'Derive and apply Least-Squares Linear Regression ($y = mx + c$) normal equations.',
      'Linearize power-law ($y = ax^b$) and exponential ($y = ae^{bx}$) relations using logarithms.',
      'Interpret Coefficient of Determination $R^2$ and inspect residual plots for overfitting.',
    ],
    coreTeaching: String.raw`### 1. Least-Squares Linear Regression
Given $n$ data pairs $(x_i, y_i)$, minimize the sum of squared residuals $S = \sum (y_i - (mx_i + c))^2$:
$$m = \frac{n\sum x_i y_i - (\sum x_i)(\sum y_i)}{n\sum x_i^2 - (\sum x_i)^2}, \qquad c = \bar{y} - m\bar{x}$$
**Goodness of Fit:** $R^2 = 1 - \frac{SS_{\text{res}}}{SS_{\text{tot}}} \in [0, 1]$.

### 2. Linearization & Visualization Choice
| Underlying Law | Linearized Form | Best Plot Paper / Axes |
| :--- | :--- | :--- |
| **Linear** $y = mx + c$ | Direct | Standard Cartesian scatter + line |
| **Exponential** $y = ae^{bx}$ | $\ln y = \ln a + bx$ | **Semi-log** ($\ln y$ vs. $x$) |
| **Power Law** $y = ax^b$ | $\log y = \log a + b\log x$ | **Log-Log** ($\log y$ vs. $\log x$) |
| **Sinusoidal** $y = A\sin\omega t + B\cos\omega t$ | Linear in $A, B$ at known $\omega$ | Time-series + harmonic curve |`,
    keyFormulasOrRules: [
      'Always label plot axes with Variable Name AND SI Units (e.g., Stress $\\sigma$ [MPa])',
      'Log-Log straight line slope = exponent $b$ in $y = ax^b$',
      'High $R^2$ alone does not prove linearity—always inspect residuals for systematic curvature!',
      'Avoid extrapolating far outside measured domain without physical justification',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Least-Squares Calibration of a Load Cell',
        problem: String.raw`Masses $x = [1, 2, 3]\text{ kg}$ give voltages $y = [2.1, 3.9, 6.0]\text{ V}$. Compute regression slope $m$ and intercept $c$.`,
        solution: String.raw`$\sum x = 6, \sum y = 12, \bar{x} = 2, \bar{y} = 4, \sum x^2 = 14, \sum xy = 2.1 + 7.8 + 18.0 = 27.9$.
$$m = \frac{3(27.9) - 6(12)}{3(14) - 36} = \frac{83.7 - 72}{42 - 36} = \frac{11.7}{6} = 1.95\text{ V/kg}$$
$$c = 4 - 1.95(2) = 0.10\text{ V} \implies \hat{y} = 1.95x + 0.10$$`,
      },
      {
        title: 'Example 2 · Sinusoidal Curve Fitting via Linearized Basis',
        problem: String.raw`Daily solar panel temperature data fits $T(t) = T_0 + A\sin\left(\frac{\pi t}{12}\right)$ with $T_0 = 28^\circ\text{C}$ and fitted $A = 14^\circ\text{C}$. Predict residual error if $T(6) = 42.5^\circ\text{C}$.`,
        solution: String.raw`Model predicts $\hat{T}(6) = 28 + 14\sin(\pi/2) = 42.0^\circ\text{C}$. Residual $e = 42.5 - 42.0 = +0.5^\circ\text{C}$ ($1.18\%$ error).`,
      },
    ],
    examPitfalls: [
      'Plotting experimental discrete points connected jaggedly dot-to-dot instead of markers + smooth fitted trendline.',
      'Forgetting units on axis labels in lab reports.',
      'Fitting a 9th-degree polynomial through 10 noisy points (severe overfitting!).',
    ],
    practiceQuestions: [
      {
        question: 'Which plot axes turn $y = 4x^{1.8}$ into a straight line, and what is its slope?',
        answer: '**Log–Log axes** ($\log y$ vs. $\log x$); the straight line has slope **$1.8$**.',
      },
      {
        question: 'What does $R^2 = 0.992$ mean physically?',
        answer: 'That **99.2% of the variance** in the measured dependent variable is explained by the fitted regression model.',
      },
      {
        question: 'Why do engineers inspect a residual plot ($e_i = y_i - \\hat{y}_i$)?',
        answer: 'Random scatter around zero confirms the model structure fits; a U-shaped curve reveals an unmodeled non-linearity.',
      },
    ],
    nigerianContext:
      'Essential for CEET practical reports, Python `matplotlib`/NumPy plotting, and final-year experimental validation.',
  },

  'ABE 312::0': {
    summary:
      'Agricultural tractors convert diesel chemical energy into drawbar pull, PTO torque, and hydraulic power via 4-stroke compression-ignition engines and multi-stage gear/differential transmissions.',
    learningObjectives: [
      'Contrast 4-stroke Compression-Ignition (Diesel) vs. Spark-Ignition (Otto) thermodynamic cycles.',
      'Compute Indicated Power (IHP), Brake Power (BHP), Mechanical Efficiency, and Torque.',
      'Trace tractor power flow through clutch, gearbox, differential, final drive, PTO (540/1000 RPM), and drawbar.',
      'Calculate tractive slip ($s\\%$) and specific fuel consumption (SFC).',
    ],
    coreTeaching: String.raw`### 1. 4-Stroke Diesel Cycle & Power Equations
A 4-stroke engine completes one power stroke every **2 crankshaft revolutions** ($N/2$ power strokes/min):
- **Strokes:** Intake (air only in diesel!) -> Compression ($r_c = 15\text{–}22:1$) -> Power (fuel injected near TDC) -> Exhaust.
- **Indicated Power:** $\text{IP} = \frac{P_m L A N k}{60 \times 2}$ ($\text{W}$, with $P_m$ MEP in Pa, $L$ stroke m, $A$ bore area $\text{m}^2$, $N$ RPM, $k$ cylinders).
- **Brake Power & Torque:** $\text{BP} = \frac{2\pi N T}{60}$ ($\text{W}$); Mechanical Efficiency $\eta_m = \frac{\text{BP}}{\text{IP}} \times 100\%$.

### 2. Tractor Power Outlets & Wheel Slip
- **Drawbar Power:** $P_{\text{db}} = F_{\text{draft}} \times v_{\text{actual}}$
- **PTO Standard Speeds:** **540 RPM** (6-spline) and **1000 RPM** (21-spline).
- **Wheel Slip:** $s = \left(1 - \frac{v_{\text{loaded}}}{v_{\text{no-load}}}\right) \times 100\%$ (optimal agricultural slip $= 10\text{–}15\%$).`,
    keyFormulasOrRules: [
      '4-Stroke Cycle uses $n_{\\text{cycles}} = N/2$ per minute; 2-Stroke uses $N$',
      'Torque–Power Link: $\\text{BP (kW)} = \\frac{2\\pi N T}{60{,}000}$ ($T$ in N$\\cdot$m, $N$ in RPM)',
      'Drawbar Power = Draft Force (kN) $\\times$ Ground Speed (m/s)',
      'Differential lock engages both rear axles equally when one wheel spins in wet mud',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Computing Tractor Brake Power & Mechanical Efficiency',
        problem: String.raw`A 4-cylinder 4-stroke diesel tractor runs at $2{,}000\text{ RPM}$ developing $T = 240\text{ N}\cdot\text{m}$ brake torque. If friction power loss is $12\text{ kW}$, compute Brake Power and Mechanical Efficiency.`,
        solution: String.raw`1. $\text{BP} = \frac{2\pi(2000)(240)}{60{,}000} \approx 50.27\text{ kW}$.
2. $\text{IP} = \text{BP} + \text{FP} = 50.27 + 12.0 = 62.27\text{ kW}$.
3. $\eta_m = \frac{50.27}{62.27} \times 100\% = 80.73\%$.`,
      },
      {
        title: 'Example 2 · Slider-Crank Piston Velocity via Sine',
        problem: String.raw`A tractor piston crank of radius $r = 65\text{ mm}$ spins at $\omega = 200\text{ rad/s}$. Approximate instantaneous piston speed $v(\theta) \approx \omega r\sin\theta$ at crank angle $\theta = 60^\circ$.`,
        solution: String.raw`$v(60^\circ) = 200 \times 0.065 \times \sin 60^\circ = 13 \times 0.8660 \approx 11.26\text{ m/s}$ (approaching peak mid-stroke velocity at $\theta \approx 90^\circ$).`,
      },
    ],
    examPitfalls: [
      'Forgetting to divide RPM by **2** when calculating Indicated Power of a **4-stroke** engine.',
      'Confusing Brake Power (measured at flywheel) with Drawbar Power (delivered at hitch after tire slip & rolling resistance losses).',
      'Engaging a differential lock permanently while making sharp turns on tarmac.',
    ],
    practiceQuestions: [
      {
        question: 'Why do diesel tractors achieve higher thermal efficiency than petrol spark-ignition engines?',
        answer: 'Diesel engines compress air only, allowing much higher **compression ratios ($16:1$ to $22:1$)** without pre-ignition knocking.',
      },
      {
        question: 'State the two international ASABE standard PTO rotational speeds.',
        answer: '**540 RPM** and **1000 RPM**.',
      },
      {
        question: 'A tractor travels 100 m with no load in 40 s, and 85 m in 40 s while pulling a plough. Compute wheel slip (%).',
        answer: '$s = (1 - 85/100) \times 100\% = \mathbf{15\%}$.',
      },
    ],
    nigerianContext:
      'Guides tractor sizing and maintenance at MOUAU’s Agricultural Engineering machinery yard and state agro-hiring centers.',
  },

  'ABE 312::1': {
    summary:
      'Tillage implement mechanics balances soil cutting forces, 3-point hitch line-of-draft geometry, and ASABE specific draft equations to size tractors without excessive wheel slip or hitch overload.',
    learningObjectives: [
      'Resolve implement soil resistance into Draft (horizontal), Vertical (suction), and Side force components.',
      'Compute implement draft using the ASABE formula $D = F_i[A + B(S) + C(S^2)]WT$.',
      'Explain 3-point hitch weight transfer and Center of Resistance (Line of Draft) alignment.',
      'Adjust disc angle, tilt angle, and coulter depth to optimize penetration.',
    ],
    coreTeaching: String.raw`### 1. Forces Acting on a Tillage Implement
- **Draft ($D$):** Horizontal force parallel to travel direction resisting forward motion.
- **Vertical Force ($V$):** Downward soil suction keeping share/disc buried (or upward soil push requiring ballast).
- **Side Force ($S_f$):** Lateral thrust on moldboard/disc ploughs countered by the rear furrow wheel.

### 2. ASABE Standard Draft Equation
$$D = F_i\big[A + B(S) + C(S^2)\big]\,W\,T$$
where $F_i$ is soil texture factor ($1.0$ fine, $0.70$ medium, $0.45$ coarse), $A, B, C$ are implement coefficients, $S$ is forward speed ($\text{km/h}$), $W$ is width ($\text{m}$), and $T$ is depth ($\text{cm}$).

### 3. 3-Point Hitch & Angle Geometry
When an implement pulls along a hitch link tilted at angle $\theta$ to the ground, total hitch tension $P$ splits into Draft $D = P\cos\theta$ and dynamic weight transfer onto the rear drive axle $W_t = P\sin\theta$—improving traction!`,
    keyFormulasOrRules: [
      'ASABE Draft increases roughly with width $W$, depth $T$, and speed squared ($S^2$)',
      'Drawbar Power $P_{\\text{db}} (\\text{kW}) = D (\\text{kN}) \\times v (\\text{m/s})$',
      'Disc Angle ($42^\\circ\\text{–}45^\\circ$) controls cut width; Tilt Angle ($15^\\circ\\text{–}25^\\circ$) controls penetration',
      'Draft Control on hydraulic 3-point hitches automatically lifts slightly in hard soil to stop wheel spin',
    ],
    workedExamples: [
      {
        title: 'Example 1 · ASABE Draft & Required Tractor Drawbar Power',
        problem: String.raw`A $1.2\text{ m}$ wide chisel plough works $20\text{ cm}$ deep at $S = 6\text{ km/h}$ ($1.667\text{ m/s}$) in medium soil ($F_i=0.85$) with $A=91, B=5.4, C=0$. Compute Draft $D$ (kN) and Drawbar Power.`,
        solution: String.raw`1. $D = 0.85 [91 + 5.4(6)] \times 1.2 \times 20 = 0.85(123.4)(24) \approx 2{,}517\text{ N} = 2.52\text{ kN}$.
2. $P_{\text{db}} = 2.52 \times 1.667 \approx 4.20\text{ kW}$. (With ~55% tractive efficiency, needs ~8 kW PTO/engine power per unit).`,
      },
      {
        title: 'Example 2 · Resolving Angled Pull Force Using Sine & Cosine',
        problem: String.raw`A trailed disc harrow pulls with line tension $P = 8.0\text{ kN}$ angled $\theta = 15^\circ$ downward from the tractor drawbar ($\sin 15^\circ = 0.2588$, $\cos 15^\circ = 0.9659$). Compute horizontal draft and vertical rear-axle weight transfer.`,
        solution: String.raw`- Horizontal Draft: $D = 8.0\cos 15^\circ = 7.73\text{ kN}$.
- Dynamic downward weight added to rear tires: $V = 8.0\sin 15^\circ = 2.07\text{ kN}$ (boosts tire grip!).`,
      },
    ],
    examPitfalls: [
      'Doubling tillage depth needlessly—draft rises linearly/faster with depth, burning excessive diesel.',
      'Forgetting unit conversions ($S$ in $\text{km/h}$ inside ASABE formula vs. $v$ in $\text{m/s}$ for kW power).',
      'Setting disc tilt angle to $0^\circ$ on hard dry soil—disc won’t penetrate.',
    ],
    practiceQuestions: [
      {
        question: 'If forward tillage speed increases while depth stays fixed, what happens to draft force?',
        answer: 'Draft increases (linearly + quadratically with speed via $A + BS + CS^2$) because soil accelerates faster.',
      },
      {
        question: 'What is the purpose of a furrow wheel on a 3-furrow disc plough?',
        answer: 'It absorbs the **side (lateral) soil thrust** to keep the plough tracking straight behind the tractor.',
      },
      {
        question: 'Calculate Drawbar Power (kW) when Draft $= 12\text{ kN}$ at $5.4\text{ km/h}$.',
        answer: '$v = 5.4/3.6 = 1.5\text{ m/s} \implies P_{\text{db}} = 12 \times 1.5 = \mathbf{18\text{ kW}}$.',
      },
    ],
    nigerianContext:
      'Optimizing tillage speed and depth cuts diesel cost per hectare on heavy Nigerian clay-loam valleys.',
  },

  'ABE 312::2': {
    summary:
      'Machinery sizing matches implement width and tractor horsepower to strict planting/harvesting weather windows using Theoretical Field Capacity, Field Efficiency, and total annual fixed + variable costs.',
    learningObjectives: [
      'Compute Theoretical Field Capacity ($C_t = SW/10$) and Effective Field Capacity ($C_e = C_t \cdot E_f$).',
      'Explain causes of field time losses (turning, refilling hoppers, adjustments, overlaps).',
      'Select minimum implement width $W$ to finish $H$ hectares inside available weather days.',
      'Compare Straight-Line depreciation, interest, and operating (fuel/repair) costs.',
    ],
    coreTeaching: String.raw`### 1. Field Capacity & Efficiency Equations
- **Theoretical Field Capacity ($C_t$, ha/h):** Rate if full width $W$ ($\text{m}$) ran nonstop at speed $S$ ($\text{km/h}$):
  $$C_t = \frac{S \times W}{10}$$
- **Effective Field Capacity ($C_e$, ha/h):** Actual average coverage accounting for **Field Efficiency ($E_f$, decimal)**:
  $$C_e = \frac{S \times W \times E_f}{10}$$
- **Total Required Hours:** $t = \frac{\text{Area (ha)}}{C_e}$.

### 2. Typical ASABE Values & Machinery Costing
- **Field Efficiency $E_f$:** Ploughing $75\text{–}85\%$, Planting $60\text{–}75\%$ (seed/fertilizer refills), Combine Harvesting $65\text{–}75\%$.
- **Annual Costs:** **Fixed Costs** (Depreciation, Interest, Shelter, Insurance — independent of hours) + **Variable Costs** (Fuel, Oil, Repairs, Operator Labour — proportional to hours).`,
    keyFormulasOrRules: [
      'C_t (ha/h) = (Speed km/h × Width m) / 10 (exact conversion since 1 ha = 10,000 m²)',
      'C_e = C_t × Field Efficiency (Ef)',
      'Material Capacity (t/h) = Ce (ha/h) × Crop Yield (t/ha)',
      'Long rectangular fields minimize headlands and raise Field Efficiency above irregular small plots',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Sizing Planting Hours for a 25 ha Estate',
        problem: String.raw`A 4-row planter ($0.75\text{ m}$ row spacing $\implies W = 3.0\text{ m}$) operates at $S = 6.5\text{ km/h}$ with $E_f = 78\%$. Find $C_t$, $C_e$, and hours for $25\text{ ha}$.`,
        solution: String.raw`1. $C_t = \frac{6.5 \times 3.0}{10} = 1.95\text{ ha/h}$.
2. $C_e = 1.95 \times 0.78 = 1.521\text{ ha/h}$.
3. Hours $= \frac{25}{1.521} \approx 16.44\text{ hours}$ (~2 working days).`,
      },
      {
        title: 'Example 2 · Seasonal Weather-Window Risk via Sine Curve',
        problem: String.raw`Workable dry field hours per day in a planting window vary roughly as $h(d) = 8 + 3\sin\left(\frac{\pi d}{10}\right)$ hours. On Day $d=15$ ($\sin(1.5\pi)=-1$), only $5\text{ h/day}$ remain dry. What happens if $C_e$ was sized optimistically?`,
        solution: String.raw`At $5\text{ h/day}$ instead of $8\text{ h/day}$, planting falls behind schedule, causing severe yield penalty—so engineers size width $W$ for conservative rainy-window hours!`,
      },
    ],
    examPitfalls: [
      'Dividing by $100$ instead of **$10$** in $C_t = SW/10$.',
      'Forgetting to multiply row count by row spacing to get working width $W$.',
      'Confusing fixed depreciation with hourly variable fuel costs.',
    ],
    practiceQuestions: [
      {
        question: 'A 2.4 m harrow runs at 7.5 km/h with 80% field efficiency. Calculate $C_t$ and $C_e$.',
        answer: '$C_t = (7.5 \times 2.4)/10 = \mathbf{1.80\text{ ha/h}}$; $C_e = 1.80 \times 0.80 = \mathbf{1.44\text{ ha/h}}$.',
      },
      {
        question: 'Give three operational factors that lower a planter’s Field Efficiency below 100%.',
        answer: 'Headland turns, stopping to refill seed/fertilizer hoppers, and slight pass-to-pass overlap.',
      },
      {
        question: 'Why does high annual usage reduce tractor hourly fixed cost?',
        answer: 'Fixed costs (depreciation, insurance) spread over more working hours per year.',
      },
    ],
    nigerianContext:
      'Critical for sizing cooperative tractor pools and estate mechanization fleets across Nigeria.',
  },

  'ABE 312::3': {
    summary:
      'Crop establishment and harvesting machines rely on calibrated seed metering plates, nozzle pressure-flow laws ($Q \propto \sqrt{P}$), and threshing/cleaning aerodynamics to minimize grain damage and loss.',
    learningObjectives: [
      'Compare plate, fluted-roller, and pneumatic seed metering mechanisms and calibrate seeding rate.',
      'Calculate boom sprayer application rate ($\text{L/ha}$), nozzle spacing, and pressure-flow scaling.',
      'Explain combine harvester functions: cutting, feeding, threshing, separating, and winnowing.',
      'Diagnose and reduce header shatter vs. cylinder crack harvest losses.',
    ],
    coreTeaching: String.raw`### 1. Planters & Calibration
- **Precision Planters:** Single-seed spacing (maize/cowpea) via horizontal edge-drop plates or vacuum discs; **Grain Drills:** Continuous fluted rollers (rice/wheat).
- **Seeding Rate:** Raise drive-wheel off ground, spin $n$ turns covering area $A = n \cdot \pi D_{\text{wheel}} \cdot W$, weigh discharged seed $m$, rate $= m / A$.

### 2. Sprayer Hydraulics
$$\text{Application Rate (L/ha)} = \frac{600 \times \text{Total Flow (L/min)}}{S\text{ (km/h)} \times W\text{ (m)}}, \qquad \frac{Q_2}{Q_1} = \sqrt{\frac{P_2}{P_1}}$$
*(Doubling nozzle flow requires **4× the pressure**, which excessively drifts fine droplets!)*

### 3. Harvester Mechanics
Combine steps: **Reel & Cutter-bar** (reduces shatter) -> **Threshing Drum/Concave** (impact/rubbing detaches grain) -> **Straw Walkers** -> **Cleaning Shoe & Fan** (separates chaff by terminal air velocity).`,
    keyFormulasOrRules: [
      'Sprayer Flow scales with square root of Pressure: $Q \\propto \\sqrt{P}$',
      'Application Rate (L/ha) = (600 × Q_total L/min) / (Speed km/h × Swath Width m)',
      'Raise peripheral drum speed for tough damp crops; widen concave clearance for fragile beans to prevent breakage',
      'Keep boom sprayer height matched to nozzle spray fan angle (e.g., $80^\\circ$ or $110^\\circ$) for uniform double overlap',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Boom Sprayer Calibration & Pressure Scaling',
        problem: String.raw`A boom with 8 nozzles ($0.5\text{ m}$ spacing $\implies W = 4.0\text{ m}$) discharges $1.2\text{ L/min}$ per nozzle at $200\text{ kPa}$ and $S = 6\text{ km/h}$. Find application rate ($\text{L/ha}$) and flow per nozzle if pressure rises to $450\text{ kPa}$.`,
        solution: String.raw`1. Total flow $Q = 8 \times 1.2 = 9.6\text{ L/min}$.
2. Rate $= \frac{600 \times 9.6}{6 \times 4.0} = 240\text{ L/ha}$.
3. At $450\text{ kPa}$: $Q_2 = 1.2\sqrt{\frac{450}{200}} = 1.2 \times 1.5 = 1.8\text{ L/min}$ per nozzle.`,
      },
      {
        title: 'Example 2 · Harvester Cutter-Bar Knife Motion via Sine',
        problem: String.raw`A reciprocating mower knife driven by a crank ($r = 38\text{ mm}$) at $\omega = 60\text{ rad/s}$ cuts stems at $v(\theta) = \omega r\sin\theta$. Find knife cut speed at $\theta = 90^\circ$.`,
        solution: String.raw`$v_{\max} = 60 \times 0.038 \times \sin 90^\circ = 2.28\text{ m/s}$—ensuring clean shear rather than bending stalks.`,
      },
    ],
    examPitfalls: [
      'Cranking sprayer pressure 4× expecting 4× flow (it only doubles flow and causes toxic chemical drift!).',
      'Setting combine threshing cylinder too tight/fast on dry soybeans or maize (cracks seed embryos!).',
      'Using wrong wheel circumference when field-calibrating a drill.',
    ],
    practiceQuestions: [
      {
        question: 'If a nozzle delivers 1.0 L/min at 100 kPa, what pressure is needed to deliver 2.0 L/min?',
        answer: '$P_2 = 100 \times (2.0/1.0)^2 = \mathbf{400\text{ kPa}}$ (4× pressure to double flow).',
      },
      {
        question: 'What are the four core sequential stages inside a combine harvester?',
        answer: '**Cutting/Feeding, Threshing, Separation (straw walkers), and Cleaning/Winnowing**.',
      },
      {
        question: 'How do you safely change sprayer application rate (L/ha) without altering droplet spectrum via extreme pressure?',
        answer: 'Either change **tractor forward speed** or swap to larger/smaller **orifice nozzle tips**.',
      },
    ],
    nigerianContext:
      'Essential for post-harvest loss reduction in Nigerian rice, maize, and cowpea mechanization centers.',
  },

  'CHE 311::0': {
    summary:
      'Open-flow chemical engineering thermodynamics governs steady-state pumps, compressors, heat exchangers, and turbines via the First Law (SFEE) and Second Law entropy balance.',
    learningObjectives: [
      'Derive and simplify the Steady-Flow Energy Equation (SFEE) for turbines, compressors, nozzles, and valves.',
      'Distinguish shaft work ($W_s$), enthalpy ($H = U + PV$), kinetic energy, and potential energy terms.',
      'Apply Second Law entropy generation ($\dot{S}_{\text{gen}} \ge 0$) and isentropic efficiency to real machinery.',
      'Contrast reversible Carnot limits with actual Rankine/refrigeration cycles.',
    ],
    coreTeaching: String.raw`### 1. First Law for Steady-State Open Flow (SFEE)
For a control volume with single inlet ($1$) and outlet ($2$):
$$\dot{Q} + \dot{W}_s = \dot{m}\left[(h_2 - h_1) + \frac{v_2^2 - v_1^2}{2} + g(z_2 - z_1)\right]$$
- **Turbine / Compressor:** Adiabatic ($\dot{Q} \approx 0$), negligible $\Delta KE, \Delta PE \implies \dot{W}_s = \dot{m}(h_2 - h_1)$ (negative work out for turbine, positive work in for compressor).
- **Heat Exchanger:** $\dot{W}_s = 0 \implies \dot{Q} = \dot{m}(h_2 - h_1)$.
- **Throttle Valve:** Adiabatic, no shaft work $\implies \mathbf{h_2 = h_1}$ (**isenthalpic** expansion!).

### 2. Second Law & Isentropic Efficiency
Entropy balance: $\dot{S}_{\text{gen}} = \dot{m}(s_2 - s_1) - \frac{\dot{Q}}{T_b} \ge 0$.
- **Turbine Efficiency:** $\eta_T = \frac{h_1 - h_2}{h_1 - h_{2s}}$; **Compressor Efficiency:** $\eta_C = \frac{h_{2s} - h_1}{h_2 - h_1}$.`,
    keyFormulasOrRules: [
      'Enthalpy combines internal energy and flow work: $H = U + PV$',
      'Throttling valves conserve enthalpy ($h_1 = h_2$) while increasing entropy irreversibly',
      'For an ideal gas adiabatic compressor: $T_{2s}/T_1 = (P_2/P_1)^{(\\gamma-1)/\\gamma}$',
      'Every real process generates positive entropy ($\\dot{S}_{\\text{gen}} > 0$)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Adiabatic Steam Turbine Power & Efficiency',
        problem: String.raw`Steam enters a turbine at $\dot{m} = 4\text{ kg/s}$ with $h_1 = 3200\text{ kJ/kg}$, exits at $h_2 = 2560\text{ kJ/kg}$ (ideal isentropic $h_{2s} = 2400\text{ kJ/kg}$). Find actual power output and isentropic efficiency.`,
        solution: String.raw`Actual power $= \dot{m}(h_1 - h_2) = 4(3200 - 2560) = 2{,}560\text{ kW} = 2.56\text{ MW}$.
Efficiency $\eta_T = \frac{3200 - 2560}{3200 - 2400} = \frac{640}{800} = 80\%$.`,
      },
      {
        title: 'Example 2 · Periodic Solar-Powered Heat-Exchanger Heat Load',
        problem: String.raw`Daytime thermal input to a process heater follows $\dot{Q}(t) = 150\sin\left(\frac{\pi(t-6)}{12}\right)\text{ kW}$ ($6\text{ am}$ to $6\text{ pm}$). Find fluid enthalpy rise $\Delta h$ at noon ($t=12$) if $\dot{m} = 0.5\text{ kg/s}$.`,
        solution: String.raw`At $t=12$: $\dot{Q}(12) = 150\sin(\pi/2) = 150\text{ kW} \implies \Delta h = \frac{150}{0.5} = 300\text{ kJ/kg}$.`,
      },
    ],
    examPitfalls: [
      'Using internal energy $\\Delta u$ instead of enthalpy $\\Delta h$ in **open** steady-flow equipment (open systems include $PV$ flow work!).',
      'Inverting $\\eta_C$ and $\\eta_T$ ratios (efficiency must ALWAYS be $\\le 1$!).',
      'Neglecting $1/2\\,v^2$ conversion to $\\text{kJ/kg}$ (divide $\\text{m}^2/\\text{s}^2$ by $1000$!).',
    ],
    practiceQuestions: [
      {
        question: 'Which thermodynamic property remains strictly constant across an insulated throttling valve?',
        answer: '**Enthalpy ($h_1 = h_2$)**.',
      },
      {
        question: 'Why does $\\Delta h$ replace $\\Delta u$ in steady-flow open systems?',
        answer: 'Because moving fluid streams carry both internal energy ($u$) and boundary **flow work ($Pv$)**, combined as $h = u + Pv$.',
      },
      {
        question: 'If a compressor requires 80 kJ/kg isentropically and 100 kJ/kg actually, compute $\\eta_C$.',
        answer: '$\\eta_C = 80/100 = \\mathbf{80\\%}$.',
      },
    ],
    nigerianContext:
      'Governs Nigerian refinery steam turbines, LNG gas compressors, and agro-industrial boilers.',
  },

  'CHE 311::1': {
    summary:
      'Real gases depart from ideal behavior at high pressure and low temperature, modeled accurately via Compressibility Factor ($Z$), Virial expansions, and cubic Peng-Robinson Equations of State.',
    learningObjectives: [
      'Define Compressibility Factor $Z = PV/(RT)$ and explain intermolecular attraction ($Z<1$) vs. repulsion ($Z>1$).',
      'Apply the truncated Virial EOS ($Z = 1 + BP/(RT)$) and Lee-Kesler reduced coordinates ($T_r, P_r$).',
      'Formulate cubic Equations of State (van der Waals, SRK, Peng-Robinson) using critical $T_c, P_c, \omega$.',
      'Compute isothermal work and enthalpy/entropy departure functions for real gases.',
    ],
    coreTeaching: String.raw`### 1. Ideal Gas Limits & Compressibility $Z$
Ideal gas ($PV = RT$) ignores molecular volume and attraction. Real-gas deviation is measured by $Z = \frac{PV}{RT}$:
- $Z < 1$: Attractive forces dominate (moderate high pressure).
- $Z > 1$: Repulsive hard-core volume dominates (very high pressure).

### 2. Virial & Peng-Robinson Equations of State
- **Virial EOS:** $Z = 1 + \frac{B(T)}{V} + \frac{C(T)}{V^2} + \dots \approx 1 + \frac{B(T)P}{RT}$ (valid up to moderate density; $B(T)$ depends only on $T$!).
- **Peng-Robinson (PR) Cubic EOS (1976):** Gold standard in oil, gas & petrochemical engineering:
  $$P = \frac{RT}{V - b} - \frac{a(T)}{V(V + b) + b(V - b)}$$
  where $a(T_c) = 0.45724\frac{R^2 T_c^2}{P_c}\,\alpha(T_r, \omega)$ and $b = 0.07780\frac{R T_c}{P_c}$ (using acentric factor $\omega$).`,
    keyFormulasOrRules: [
      'Reduced Properties: $T_r = T / T_c$, $P_r = P / P_c$ (Always use Kelvin and absolute pressure!)',
      'Principle of Corresponding States: Different fluids at identical $(T_r, P_r, \\omega)$ share nearly identical $Z$',
      'Peng-Robinson outperforms van der Waals accurately for hydrocarbon VLE and LNG density',
      'Isothermal Ideal Gas Work: $W = nRT\\ln(P_1/P_2)$ (compression from $P_1$ to $P_2$)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Isothermal Methane Compression Work & Heat',
        problem: String.raw`Compress $2\text{ kmol}$ methane ($\text{ideal gas}$) isothermally at $320\text{ K}$ from $1\text{ bar}$ to $12\text{ bar}$ ($R = 8.314\text{ kJ/kmol}\cdot\text{K}$). Compute $W$, $Q$, and $\Delta S$.`,
        solution: String.raw`Isothermal ideal gas $\implies \Delta U = 0$:
$$W = nRT\ln\left(\frac{P_2}{P_1}\right) = 2(8.314)(320)\ln(12) = 5320.96 \times 2.4849 \approx +13{,}222\text{ kJ}$$
Since $\Delta U = Q + W = 0$, heat rejected $Q = -13{,}222\text{ kJ}$; $\Delta S = \frac{Q}{T} = -41.32\text{ kJ/K}$.`,
      },
      {
        title: 'Example 2 · Oscillating Pipeline Surge & Real-Gas Pressure Check',
        problem: String.raw`A compressor discharge gauge fluctuates as $P(t) = 60 + 15\sin(\pi t)\text{ bar}$ ($T = 320\text{ K}$, $T_c = 190.6\text{ K}$, $P_c = 46\text{ bar}$). Find $T_r$ and peak $P_r$.`,
        solution: String.raw`$T_r = \frac{320}{190.6} = 1.679$; peak $P = 75\text{ bar}$ ($\sin=1$) gives $P_r = \frac{75}{46} = 1.630$—far above ideal-gas assumptions ($P_r > 0.1$), requiring Peng-Robinson $Z$ correction!`,
      },
    ],
    examPitfalls: [
      'Plugging Celsius or gauge pressure into EOS instead of **Kelvin** and **absolute pressure**.',
      'Assuming $Z = 1$ at $50\text{–}100\text{ bar}$ natural gas pipeline conditions.',
      'Forgetting that second virial coefficient $B$ is strictly a function of **temperature only** for a pure gas.',
    ],
    practiceQuestions: [
      {
        question: 'What physical molecular force dominates when Compressibility Factor $Z < 1$?',
        answer: '**Intermolecular attractive forces** (pulling molecules closer than ideal gas predictions).',
      },
      {
        question: 'Which three pure-component parameters does the Peng-Robinson EOS require?',
        answer: '**Critical Temperature ($T_c$), Critical Pressure ($P_c$), and Acentric Factor ($\\omega$)**.',
      },
      {
        question: 'State the Principle of Corresponding States.',
        answer: 'All fluids compared at the same reduced temperature ($T_r$) and reduced pressure ($P_r$) exhibit approximately equal compressibility factor $Z$.',
      },
    ],
    nigerianContext:
      'Peng-Robinson EOS is the everyday simulation core in Nigerian LNG plants and Niger Delta gas processing.',
  },

  'CHE 311::2': {
    summary:
      'Phase equilibria (VLE) require equal temperature, pressure, and chemical potential/fugacity across vapor and liquid phases, quantified practically by Raoult’s Law, Modified Raoult’s Law, and Flash calculations.',
    learningObjectives: [
      'State the universal criteria for Vapor–Liquid Equilibrium ($T^V = T^L$, $P^V = P^L$, $\hat{f}_i^V = \hat{f}_i^L$).',
      'Define Fugacity ($f_i$) and Activity Coefficient ($\gamma_i$) and link them to excess Gibbs energy $G^E$.',
      'Calculate Bubble Point, Dew Point, and Azeotropes using Raoult’s and Modified Raoult’s Laws.',
      'Solve isothermal flash splits via the Rachford-Rice equation.',
    ],
    coreTeaching: String.raw`### 1. Chemical Potential & Fugacity Criterion
Equilibrium between phases $\alpha$ and $\beta$ holds when chemical potentials match ($\mu_i^\alpha = \mu_i^\beta$), expressed practically in pressure units as **isofugacity**:
$$\hat{f}_i^V = \hat{f}_i^L \implies y_i\,\hat{\phi}_i\,P = x_i\,\gamma_i\,f_i^{\text{sat}}$$

### 2. Raoult’s Law & Modified Raoult’s Law
- **Ideal Solution + Ideal Gas (Raoult’s Law):** $y_i P = x_i P_i^{\text{sat}}(T)$, $K_i = \frac{y_i}{x_i} = \frac{P_i^{\text{sat}}}{P}$.
- **Non-Ideal Liquid (Modified Raoult’s Law):** $y_i P = x_i \gamma_i P_i^{\text{sat}}(T)$.
  - $\gamma_i > 1$ (positive deviation, e.g., Ethanol–Water): can form a **minimum-boiling azeotrope** ($x_i = y_i$!).
  - $\gamma_i < 1$ (negative deviation): can form a **maximum-boiling azeotrope**.`,
    keyFormulasOrRules: [
      'Phase Equilibrium: $\\hat{f}_i^V = \\hat{f}_i^L$ for every component $i$',
      'Modified Raoult’s Law: $y_i P = x_i \\gamma_i P_i^{\\text{sat}}(T)$',
      'Bubble Point Condition: $\\sum y_i = \\sum K_i x_i = 1$; Dew Point: $\\sum x_i = \\sum y_i/K_i = 1$',
      'Gibbs Phase Rule: $F = 2 - \\pi + N$ (degrees of freedom)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Bubble-Point Pressure via Raoult’s Law',
        problem: String.raw`At $90^\circ\text{C}$, $P_{\text{benzene}}^{\text{sat}} = 136.1\text{ kPa}$ and $P_{\text{toluene}}^{\text{sat}} = 54.2\text{ kPa}$. Compute bubble pressure $P$ and vapor composition $y_1$ for a $40\text{ mol\%}$ benzene liquid ($x_1 = 0.40$).`,
        solution: String.raw`$P = x_1 P_1^{\text{sat}} + x_2 P_2^{\text{sat}} = 0.40(136.1) + 0.60(54.2) = 54.44 + 32.52 = 86.96\text{ kPa}$.
Vapor benzene mole fraction: $y_1 = \frac{54.44}{86.96} = 0.626$ (vapor enriched in volatile benzene!).`,
      },
      {
        title: 'Example 2 · Asymmetric Margules Activity Coefficient Using Sine/Polynomial Fit',
        problem: String.raw`Suppose a binary mixture's activity coefficient deviates across concentration angle $\theta = \frac{\pi x_1}{2}$ roughly as $\ln\gamma_1 \approx 0.6\cos^2\theta = 0.6(1 - \sin^2\theta)$. Find $\gamma_1$ at $x_1 = 0$ ($\theta = 0$) vs. $x_1 = 1$ ($\theta = \pi/2$).`,
        solution: String.raw`- At infinite dilution ($x_1 = 0, \sin 0 = 0$): $\ln\gamma_1^\infty = 0.6 \implies \gamma_1^\infty = e^{0.6} \approx 1.822 > 1$ (positive deviation!).
- Pure liquid ($x_1 = 1, \sin(\pi/2) = 1$): $\ln\gamma_1 = 0 \implies \gamma_1 = 1.000$ (Lewis-Randall standard state!).`,
      },
    ],
    examPitfalls: [
      'Treating Ethanol–Water distillation with Raoult’s Law ($\gamma = 1$)—you’ll miss the **95.6 wt% azeotrope**!',
      'Using **Bubble Point** formula ($\sum K_i x_i = 1$) when solving a **Dew Point** ($\sum y_i / K_i = 1$).',
      'Forgetting Antoine $T$ units ($^\circ\text{C}$ vs. $\text{K}$).',
    ],
    practiceQuestions: [
      {
        question: 'State the three equality conditions required for Vapor–Liquid Equilibrium.',
        answer: '**Thermal** ($T^V = T^L$), **Mechanical** ($P^V = P^L$), and **Chemical/Phase** ($\hat{f}_i^V = \hat{f}_i^L$).',
      },
      {
        question: 'What condition defines an azeotrope in binary distillation?',
        answer: 'Liquid and vapor compositions become equal (**$x_i = y_i$**), making simple fractional separation impossible.',
      },
      {
        question: 'Using Gibbs Phase Rule ($F = 2 - \\pi + N$), find $F$ for pure water at its triple point ($N=1, \\pi=3$).',
        answer: '$F = 2 - 3 + 1 = \\mathbf{0}$ (invariant fixed point!).',
      },
    ],
    nigerianContext:
      'Drives bio-ethanol dehydration from cassava starch, crude oil distillation towers, and LPG fractionators.',
  },

  'CHE 311::3': {
    summary:
      'Chemical reaction equilibrium determines maximum theoretical reactor conversion via standard Gibbs free energy change ($\\Delta G^\\circ = -RT\\ln K$), Van ’t Hoff temperature shifts, and Le Chatelier pressure effects.',
    learningObjectives: [
      'Calculate reaction equilibrium constant $K(T)$ from $\\Delta G_r^\\circ(T)$.',
      'Predict temperature effects on $K$ for exothermic vs. endothermic reactions via Van ’t Hoff equation.',
      'Relate $K$ to equilibrium conversion $\\varepsilon_e$ for gas-phase and liquid-phase reactions.',
      'Apply Le Chatelier’s Principle to pressure, inert gas addition, and reactant ratios.',
    ],
    coreTeaching: String.raw`### 1. Gibbs Energy & Equilibrium Constant
$$\Delta G_r^\circ(T) = -RT\ln K(T) \implies K = \exp\left(-\frac{\Delta G_r^\circ}{RT}\right)$$
Note $K$ depends **ONLY on temperature** ($T$), **NEVER** on pressure or catalysts!
- **Van ’t Hoff Equation:** $\frac{d(\ln K)}{dT} = \frac{\Delta H_r^\circ}{RT^2}$ (constant $\Delta H_r^\circ$ gives $\ln\frac{K_2}{K_1} = -\frac{\Delta H_r^\circ}{R}\left(\frac{1}{T_2} - \frac{1}{T_1}\right)$).
  - *Endothermic ($\Delta H^\circ > 0$):* Higher $T \implies$ **higher $K$**.
  - *Exothermic ($\Delta H^\circ < 0$):* Higher $T \implies$ **lower $K$**!

### 2. Relating $K$ to Mole Fractions ($y_i$) in Gas Phase
$$\prod_i (y_i\,\hat{\phi}_i)^{\nu_i} \left(\frac{P}{P^\circ}\right)^{\Delta\nu} = K(T), \qquad \Delta\nu = \sum_{\text{products}} |\nu_i| - \sum_{\text{reactants}} |\nu_i|$$
If $\Delta\nu < 0$ (e.g., Haber ammonia $\text{N}_2 + 3\text{H}_2 \rightleftharpoons 2\text{NH}_3$, $\Delta\nu = -2$), **raising pressure $P$** boosts equilibrium conversion even though $K$ stays unchanged!`,
    keyFormulasOrRules: [
      '$\\Delta G_r^\\circ = -RT\\ln K$ (Remember $R = 8.314\\text{ J/mol}\\cdot\\text{K}$ — convert $\\Delta G^\\circ$ from kJ to J!)',
      '$K$ depends ONLY on Temperature; Catalysts speed up reaching $K$ without shifting $K$',
      'Van ’t Hoff: Exothermic reactions lose equilibrium conversion at excessively high $T$',
      'Gas-phase extent $\\varepsilon$: $n_i = n_{i0} + \\nu_i\\varepsilon$, $y_i = n_i / (n_0 + \\Delta\\nu\\varepsilon)$',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Equilibrium Constant & Van ’t Hoff Shift',
        problem: String.raw`For a reaction at $298\text{ K}$, $\Delta G^\circ = -5{,}700\text{ J/mol}$ and $\Delta H^\circ = -40{,}000\text{ J/mol}$. Compute $K_{298}$ and $K_{400}$ ($R = 8.314$).`,
        solution: String.raw`1. $\ln K_{298} = \frac{5700}{8.314 \times 298} = 2.301 \implies K_{298} = e^{2.301} \approx 9.98$.
2. Van ’t Hoff to $400\text{ K}$: $\ln\frac{K_{400}}{9.98} = -\frac{-40{,}000}{8.314}\left(\frac{1}{400} - \frac{1}{298}\right) = 4811.2(-0.0008557) = -4.117 \implies K_{400} = 9.98 e^{-4.117} \approx 0.163$. (Exothermic conversion drops steeply at high $T$!).`,
      },
      {
        title: 'Example 2 · Oscillating Feed Temperature Impact on Exothermic Conversion',
        problem: String.raw`Suppose cooling-water fouling causes reactor temperature to drift periodically as $T(t) = 450 + 30\sin(\pi t)\text{ K}$, altering $\ln K \approx 2.0 - 0.02(T - 450)$. Compare $K$ at peak $T=480\text{ K}$ vs. $T=420\text{ K}$.`,
        solution: String.raw`- At $T = 480\text{ K}$ ($\sin = +1$): $\ln K = 2.0 - 0.6 = 1.4 \implies K \approx 4.06$.
- At $T = 420\text{ K}$ ($\sin = -1$): $\ln K = 2.0 + 0.6 = 2.6 \implies K \approx 13.46$.
Controlling coolant oscillations stabilizes fertilizer/ammonia reactor yield!`,
      },
    ],
    examPitfalls: [
      'Mixing **kJ** for $\Delta G^\circ$ with **J** in $R = 8.314\text{ J/mol}\cdot\text{K}$ (off by factor of $1000$!).',
      'Claiming a **catalyst** shifts equilibrium conversion toward products.',
      'Forgetting $(P/P^\circ)^{\Delta\nu}$ when solving gas-phase equilibrium mole fractions.',
    ],
    practiceQuestions: [
      {
        question: 'Does adding an iron catalyst increase the equilibrium constant $K$ of ammonia synthesis?',
        answer: '**No** — catalysts lower activation energy to reach equilibrium faster, but $K$ depends exclusively on **temperature**.',
      },
      {
        question: 'For $\\text{N}_2 + 3\\text{H}_2 \\rightleftharpoons 2\\text{NH}_3$ ($\\Delta H^\\circ < 0$), what temperature & pressure favor maximum equilibrium yield?',
        answer: '**Low temperature** (exothermic) and **high pressure** ($\\Delta\\nu = -2 < 0$).',
      },
      {
        question: 'What is $K$ when $\\Delta G^\\circ = 0$?',
        answer: '$K = e^0 = \\mathbf{1}$.',
      },
    ],
    nigerianContext:
      'Directly governs Nigerian urea/ammonia fertilizer plants (Eleme, Dangote) and methanol synthesis units.',
  },
};
