import type { ModuleSeed } from './types';

export const CEET2_TEACHINGS: Record<string, ModuleSeed> = {
  'CVE 314::0': {
    summary:
      'Support reactions maintain global beam equilibrium while Shear Force (SFD) and Bending Moment Diagrams (BMD) map internal load transfer along every cross-section.',
    learningObjectives: [
      'Calculate pin, roller, and fixed support reactions using global static equilibrium equations.',
      'Construct Shear Force and Bending Moment diagrams accurately using section cuts and differential load relationships.',
      'Locate points of zero shear (maximum bending moment) and points of contraflexure (zero moment).',
      'Resolve inclined loads into normal and axial beam components using sine and cosine.',
    ],
    coreTeaching: String.raw`### 1. Support Types & Equilibrium
For a planar beam under static loads, three equilibrium equations solve statically determinate reactions ($r \le 3$):
$$\sum F_x = 0, \qquad \sum F_y = 0, \qquad \sum M_z = 0$$
- **Roller support:** 1 unknown reaction perpendicular to rolling surface.
- **Pin (hinge) support:** 2 unknown components ($R_x, R_y$).
- **Fixed (cantilever) support:** 3 unknowns ($R_x, R_y, M_0$).

### 2. Differential Shear–Moment–Load Relations
Along a beam carrying downward distributed load $w(x)$ ($\text{kN/m}$):
$$\frac{dV}{dx} = -w(x), \qquad \frac{dM}{dx} = V(x)$$
| Load Region | $V(x)$ Shape | $M(x)$ Shape | Key Critical Feature |
| :--- | :--- | :--- | :--- |
| **Zero distributed load ($w=0$)** | Horizontal constant | Linear inclined line | Jumps at point loads |
| **Uniform load ($w = w_0$)** | Linear inclined line | Parabolic curve | Peak moment where $V(x)=0$ |
| **Linearly varying load (UVL)** | Parabolic curve | Cubic curve | Peak moment at $V(x)=0$ |

### 3. Sign Convention
Looking left of cut section $x$: upward external force gives positive shear ($+V$); clockwise moment from left forces gives positive sagging moment ($+M$, bottom fibers in tension).`,
    keyFormulasOrRules: [
      String.raw`Global Statics: $\sum F_x = 0$, $\sum F_y = 0$, $\sum M = 0$`,
      String.raw`Differential Relations: $\Delta V = -\int w(x)\,dx$ and $\Delta M = \int V(x)\,dx$`,
      String.raw`Simply supported UDL ($w$ over span $L$): $R_A = R_B = \frac{wL}{2}$, $M_{\max} = \frac{wL^2}{8}$`,
      String.raw`Inclined Point Load $P$ at angle $\theta$ to beam axis: $P_\perp = P\sin\theta$ (produces shear/bending), $P_\parallel = P\cos\theta$ (axial force)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Simply Supported Beam with Point Load & UDL',
        problem: String.raw`A $6\text{ m}$ simply supported beam $AB$ carries a UDL of $w = 10\text{ kN/m}$ over the entire span plus a downward point load $P = 30\text{ kN}$ at $2\text{ m}$ from left pin $A$. Compute $R_A, R_B$ and $M_{\max}$.`,
        solution: String.raw`1. **Reactions:** Take moments about $A$:
   $$\sum M_A = 0 \implies R_B(6) - 30(2) - (10 \times 6)(3) = 0 \implies 6R_B = 60 + 180 = 240 \implies R_B = 40\text{ kN}$$
   $$\sum F_y = 0 \implies R_A = 30 + 60 - 40 = 50\text{ kN}$$
2. **Locate Zero Shear:** For $0 \le x < 2\text{ m}$, $V(x) = 50 - 10x > 0$ (at $x=2^-$, $V = +30\text{ kN}$; after $30\text{ kN}$ drop at $x=2^+$, $V = 0\text{ kN}$!).
3. **Maximum Moment (at $x = 2\text{ m}$):** Area under $V(x)$ from $0$ to $2$:
   $$M_{\max} = \frac{50 + 30}{2} \times 2 = 80\text{ kN}\cdot\text{m}$$`,
      },
      {
        title: 'Example 2 · Sinusoidally Distributed Wind/Floor Load on a Bridge Deck',
        problem: String.raw`A $10\text{ m}$ simply supported pedestrian footbridge carries a symmetric half-sine distributed load $w(x) = 12\sin\left(\frac{\pi x}{10}\right)\text{ kN/m}$. Find the support reactions and mid-span bending moment.`,
        solution: String.raw`1. **Total Load:** $W = \int_0^{10} 12\sin\left(\frac{\pi x}{10}\right)dx = 12\left[-\frac{10}{\pi}\cos\left(\frac{\pi x}{10}\right)\right]_0^{10} = \frac{240}{\pi} \approx 76.39\text{ kN}$.
2. **By symmetry:** $R_A = R_B = \frac{120}{\pi} \approx 38.20\text{ kN}$.
3. **Mid-span Moment ($x=5\text{ m}$):** By integrating $M''(x) = -w(x)$ twice with $M(0)=M(10)=0$:
   $$M(x) = \frac{12 \times 10^2}{\pi^2}\sin\left(\frac{\pi x}{10}\right) \implies M(5) = \frac{1200}{\pi^2}\sin\left(\frac{\pi}{2}\right) \approx 121.59\text{ kN}\cdot\text{m}$$`,
      },
    ],
    examPitfalls: [
      'Forgetting that an internal bending moment diagram jumps only at concentrated applied couples, whereas a shear diagram jumps at concentrated point forces.',
      'Measuring distance $x$ from the wrong end when calculating moments of a triangular load (always use centroid $\frac{1}{3}$ from the tall edge).',
      'Omitting axial reaction $R_{Ax}$ when an external load acts at an angle $\theta \ne 90^\circ$.',
    ],
    practiceQuestions: [
      {
        question: String.raw`A $4\text{ m}$ cantilever fixed at $A$ carries a tip load of $15\text{ kN}$ downward. What are the shear force and bending moment at fixed support $A$?`,
        answer: String.raw`$V_A = +15\text{ kN}$ upward reaction; $M_A = -15 \times 4 = -60\text{ kN}\cdot\text{m}$ (hogging).`,
      },
      {
        question: String.raw`Where does the maximum bending moment occur on any beam segment with continuous loading?`,
        answer: String.raw`Where the shear force $V(x)$ equals zero or crosses zero (since $dM/dx = V$).`,
      },
      {
        question: String.raw`A force $P = 20\text{ kN}$ acts at $60^\circ$ above a horizontal beam. What transverse component causes bending?`,
        answer: String.raw`$P_\perp = 20\sin 60^\circ \approx 17.32\text{ kN}$.`,
      },
    ],
    nigerianContext:
      'Vital for structural slab, lintel, and reinforced concrete beam design under BS 8110 / Eurocode 2 taught in Nigerian Civil Engineering.',
  },

  'CVE 314::1': {
    summary:
      'Normal bending stress varies linearly from the neutral axis, transverse shear stress distributes parabolically across cross-sections, and circular shafts resist torque through shear twist.',
    learningObjectives: [
      'Compute second moment of area $I$ and section modulus $Z = I/y_{\max}$ using the Parallel Axis Theorem.',
      'Apply the flexure formula $\sigma = My/I$ to find peak tensile and compressive bending stresses.',
      'Calculate transverse shear stress $\tau = VQ/(Ib)$ and torsional shear stress $\tau = Tr/J$.',
      'Determine maximum principal and shear stresses from Mohr’s Circle or transformation sine equations.',
    ],
    coreTeaching: String.raw`### 1. Pure Bending (Euler–Bernoulli Flexure Equation)
Under bending moment $M$ acting about a centroidal neutral axis:
$$\frac{M}{I} = \frac{\sigma}{y} = \frac{E}{R} \implies \sigma_{\max} = \frac{M y_{\max}}{I} = \frac{M}{Z}$$
For a rectangle of width $b$ and depth $h$: $I = \frac{bh^3}{12}$ and $Z = \frac{bh^2}{6}$. Use the **Parallel Axis Theorem** for built-up I-sections or T-beams: $I = \sum (I_{ci} + A_i d_i^2)$.

### 2. Transverse Shear & Circular Torsion
- **Jourawski Shear Formula:** $\tau = \frac{VQ}{Ib}$, where $Q = A'\bar{y}'$ is the first moment of area above the cut fiber. For a rectangle, $\tau_{\max} = 1.5\frac{V}{A}$ at the neutral axis.
- **Circular Shaft Torsion:** $\frac{T}{J} = \frac{\tau}{r} = \frac{G\theta}{L}$, where polar moment $J = \frac{\pi d^4}{32}$ (solid) and angle of twist $\theta$ is in **radians**.

### 3. Stress Transformation (Mohr’s Circle Equations)
For element under $(\sigma_x, \sigma_y, \tau_{xy})$ rotated by $\theta$:
$$\sigma_{x'} = \frac{\sigma_x+\sigma_y}{2} + \frac{\sigma_x-\sigma_y}{2}\cos 2\theta + \tau_{xy}\sin 2\theta, \qquad \tau_{\max} = \sqrt{\left(\frac{\sigma_x-\sigma_y}{2}\right)^2 + \tau_{xy}^2}$$`,
    keyFormulasOrRules: [
      String.raw`Flexural stress: $\sigma = \frac{My}{I}$; Parallel Axis: $I_x = I_{xc} + Ad^2$`,
      String.raw`Rectangular max shear: $\tau_{\max} = \frac{3V}{2bh}$; Circular max shear: $\tau_{\max} = \frac{4V}{3A}$`,
      String.raw`Torsion: $\tau_{\max} = \frac{16T}{\pi d^3}$ (solid shaft), power $P = T\omega = \frac{2\pi NT}{60}$`,
      String.raw`In-plane shear transformation: $\tau_{x'y'} = -\frac{\sigma_x-\sigma_y}{2}\sin 2\theta + \tau_{xy}\cos 2\theta$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Maximum Bending & Shear Stress in a Timber Joist',
        problem: String.raw`A rectangular Nigerian mahogany timber beam ($b = 100\text{ mm}, h = 250\text{ mm}$) carries max bending moment $M = 15\text{ kN}\cdot\text{m}$ and max shear $V = 25\text{ kN}$. Find $\sigma_{\max}$ and $\tau_{\max}$.`,
        solution: String.raw`1. **Section properties:** $I = \frac{100 \times 250^3}{12} = 1.302 \times 10^8\text{ mm}^4$, $y_{\max} = 125\text{ mm}$.
2. **Peak Bending Stress:**
   $$\sigma_{\max} = \frac{15\times 10^6 \times 125}{1.302\times 10^8} \approx 14.40\text{ MPa}$$
3. **Peak Transverse Shear Stress (at neutral axis):**
   $$\tau_{\max} = \frac{3V}{2bh} = \frac{3(25\times 10^3)}{2(100)(250)} = 1.50\text{ MPa}$$`,
      },
      {
        title: 'Example 2 · Principal Plane Angle & Shear via Sine Transformation',
        problem: String.raw`A bridge gusset plate experiences $\sigma_x = 80\text{ MPa}$, $\sigma_y = 20\text{ MPa}$, and $\tau_{xy} = 40\text{ MPa}$. Find the maximum shear stress and normal/shear stresses on a weld seam inclined at $\theta = 15^\circ$.`,
        solution: String.raw`1. **Max in-plane shear stress:** $\tau_{\max} = \sqrt{\left(\frac{80-20}{2}\right)^2 + 40^2} = \sqrt{30^2 + 40^2} = 50\text{ MPa}$.
2. **Stresses at $\theta = 15^\circ$ ($2\theta = 30^\circ$, $\sin 30^\circ = 0.5$, $\cos 30^\circ = 0.8660$):**
   $$\sigma_{x'} = 50 + 30(0.8660) + 40(0.5) = 50 + 25.98 + 20 = 95.98\text{ MPa}$$
   $$\tau_{x'y'} = -30(0.5) + 40(0.8660) = -15 + 34.64 = 19.64\text{ MPa}$$`,
      },
    ],
    examPitfalls: [
      'Using radius $d/2$ incorrectly in $J = \frac{\pi d^4}{32}$ (or mixing mm and m between $M$ in kN·m and $I$ in mm⁴).',
      'Assuming maximum transverse shear occurs at the extreme outer fiber (that is where $\tau = 0$; peak shear occurs at the neutral axis).',
      'Using $\theta$ instead of $2\theta$ in Mohr’s Circle transformation formulas.',
    ],
    practiceQuestions: [
      {
        question: String.raw`Doubling the depth $h$ of a rectangular beam multiplies its bending stiffness ($I$) and bending strength ($Z$) by what factors?`,
        answer: String.raw`$I \propto h^3$ increases $8\times$; $Z \propto h^2$ increases $4\times$.`,
      },
      {
        question: String.raw`What torque can a $40\text{ mm}$ diameter solid steel shaft transmit if allowable shear stress is $60\text{ MPa}$?`,
        answer: String.raw`$T = \frac{\pi d^3 \tau_{\text{all}}}{16} = \frac{\pi (0.04)^3 (60\times 10^6)}{16} \approx 753.98\text{ N}\cdot\text{m}$.`,
      },
      {
        question: String.raw`At principal planes, what is the value of shear stress $\tau_{x'y'}$?`,
        answer: String.raw`Zero ($\tau = 0$), because principal planes are pure normal-stress planes.`,
      },
    ],
    nigerianContext:
      'Essential for sizing Nigerian hardwood rafters, steel I-beam floor girders, and palm-nut cracker drive shafts.',
  },

  'CVE 314::2': {
    summary:
      "Elastic beam deflection is governed by $EI\\,y'' = M(x)$, solved seamlessly across discontinuous loadings using Double Integration and Macaulay’s singularity brackets.",
    learningObjectives: [
      'Relate beam curvature $1/R$, slope $dy/dx$, deflection $y(x)$, bending moment $M(x)$, and shear $V(x)$ through fourth-order differential beam equations.',
      'Apply boundary and continuity conditions at pin, roller, and fixed supports to solve constants of integration.',
      'Use Macaulay’s singularity bracket $\langle x - a \rangle^n$ to write a single global moment equation across multiple loads.',
      'Combine standard deflection formulas using the Principle of Superposition.',
    ],
    coreTeaching: String.raw`### 1. Euler–Bernoulli Elastic Curve Differential Equation
For small deflections and linear elastic bending stiffness $EI$ (flexural rigidity):
$$EI\frac{d^2y}{dx^2} = M(x), \qquad EI\frac{dy}{dx} = \int M(x)\,dx + C_1, \qquad EI\,y = \iint M(x)\,dx + C_1 x + C_2$$
**Standard Boundary Conditions:**
- **Pin or Roller at $x = a$:** $y(a) = 0$.
- **Fixed Support at $x = 0$:** $y(0) = 0$ AND slope $y'(0) = 0$.
- **Free End:** No displacement constraint ($V = 0, M = 0$).

### 2. Macaulay’s Method (Singularity Functions)
Define bracket $\langle x - a \rangle^n$: evaluates to $(x - a)^n$ when $x > a$, and $0$ when $x \le a$.
- Point load $P$ at $x = a$: moment term $-P\langle x - a \rangle^1$.
- Partial UDL starting at $x = a$: extend UDL to beam end and add an equal upward UDL starting where original stops!
- Applied couple $M_0$ at $x = a$: multiply by $\langle x - a \rangle^0$ so integration gives $M_0\langle x - a \rangle^1$ directly.

### 3. Common Reference Cases
| Beam & Load | End Slope $\theta_{\max}$ | Max Deflection $\delta_{\max}$ |
| :--- | :--- | :--- |
| **Cantilever, tip load $P$** | $\frac{PL^2}{2EI}$ | $\frac{PL^3}{3EI}$ |
| **Cantilever, full UDL $w$** | $\frac{wL^3}{6EI}$ | $\frac{wL^4}{8EI}$ |
| **Simply supported, mid-point $P$** | $\frac{PL^2}{16EI}$ | $\frac{PL^3}{48EI}$ |
| **Simply supported, full UDL $w$** | $\frac{wL^3}{24EI}$ | $\frac{5wL^4}{384EI}$ |`,
    keyFormulasOrRules: [
      String.raw`Sign rule: $\langle x - a \rangle = 0$ whenever $x \le a$ (never expand brackets into standard polynomials!)`,
      String.raw`Integrate $\int \langle x - a \rangle^n dx = \frac{\langle x - a \rangle^{n+1}}{n+1}$ directly`,
      String.raw`Simply supported mid-span UDL check: $\delta_{\max} = \frac{5wL^4}{384EI} \le \frac{L}{360}$ (serviceability limit)`,
      String.raw`Sinusoidal load $M(x) = M_0\sin\left(\frac{\pi x}{L}\right)$ yields exact deflection $y(x) = -\frac{M_0 L^2}{\pi^2 EI}\sin\left(\frac{\pi x}{L}\right)$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Macaulay’s Method on an Off-Center Point Load',
        problem: String.raw`A $4\text{ m}$ simply supported steel beam ($EI = 1.2\times 10^4\text{ kN}\cdot\text{m}^2$) carries $P = 24\text{ kN}$ at $x = 1\text{ m}$ from left support $A$. Find $R_A$ and mid-span deflection $y(2\text{ m})$.`,
        solution: String.raw`1. **Reactions:** $R_B(4) = 24(1) \implies R_B = 6\text{ kN}$, $R_A = 18\text{ kN}$.
2. **Macaulay Equation:**
   $$EI\,y'' = 18x - 24\langle x - 1 \rangle^1$$
   Integrate twice:
   $$EI\,y' = 9x^2 - 12\langle x - 1 \rangle^2 + C_1$$
   $$EI\,y = 3x^3 - 4\langle x - 1 \rangle^3 + C_1 x + C_2$$
3. **Boundary Conditions:** At $x=0$, $y=0 \implies C_2 = 0$. At $x=4$, $y=0$:
   $$0 = 3(64) - 4(3)^3 + 4C_1 = 192 - 108 + 4C_1 \implies C_1 = -21\text{ kN}\cdot\text{m}^2$$
4. **Mid-span deflection ($x = 2\text{ m}$):**
   $$EI\,y(2) = 3(8) - 4(2 - 1)^3 - 21(2) = 24 - 4 - 42 = -22\text{ kN}\cdot\text{m}^3$$
   $$y(2) = \frac{-22}{1.2\times 10^4} = -1.83\text{ mm (downward)}$$`,
      },
      {
        title: 'Example 2 · Eigenmode / Sine-Curve Deflection of a Simply Supported Beam',
        problem: String.raw`Suppose a simply supported beam of span $L = 6\text{ m}$ bends into the first sinusoidal elastic curve $y(x) = -\delta_0\sin\left(\frac{\pi x}{L}\right)$ with $\delta_0 = 15\text{ mm}$ and $EI = 9000\text{ kN}\cdot\text{m}^2$. Find the maximum slope at support $A$ and peak bending moment.`,
        solution: String.raw`1. **Slope:** $y'(x) = -\delta_0\frac{\pi}{L}\cos\left(\frac{\pi x}{L}\right)$. At $x=0$:
   $$\theta_A = |y'(0)| = \frac{0.015 \times \pi}{6} = 0.00785\text{ rad} \approx 0.45^\circ$$
2. **Bending Moment:** $M(x) = EI\,y''(x) = EI\,\delta_0\left(\frac{\pi}{L}\right)^2\sin\left(\frac{\pi x}{L}\right)$.
   At mid-span ($x=3\text{ m}$, $\sin(\pi/2) = 1$):
   $$M_{\max} = 9000 \times 0.015 \times \left(\frac{\pi}{6}\right)^2 \approx 37.01\text{ kN}\cdot\text{m}$$`,
      },
    ],
    examPitfalls: [
      'Expanding Macaulay brackets $\langle x - a \rangle^2$ into $x^2 - 2ax + a^2$, which breaks the piecewise zeroing rule for $x \le a$.',
      'Forgetting to add the neutralizing upward UDL when an actual UDL terminates before the right support.',
      'Confusing beam upward/downward sign convention ($y$ positive upward gives downward deflections negative).',
    ],
    practiceQuestions: [
      {
        question: String.raw`By what factor does mid-span deflection change if a beam’s span $L$ doubles under the same point load $P$?`,
        answer: String.raw`Since $\delta = PL^3/(48EI)$, deflection increases by $2^3 = 8$ times.`,
      },
      {
        question: String.raw`What is the Macaulay moment term for an applied clockwise couple $M_0 = 10\text{ kN}\cdot\text{m}$ at $x = 3\text{ m}$?`,
        answer: String.raw`$+10\langle x - 3 \rangle^0$, integrating first to $+10\langle x - 3 \rangle^1$ and second to $+5\langle x - 3 \rangle^2$.`,
      },
      {
        question: String.raw`In the Euler–Bernoulli equation $EI\,y'' = M(x)$, what physical quantity is $EI\,y'''$?`,
        answer: String.raw`The internal shear force $V(x) = dM/dx$.`,
      },
    ],
    nigerianContext:
      'Deflection checks prevent plaster cracking and ponding on Nigerian flat concrete roofs and long steel warehouse purlins.',
  },

  'CVE 314::3': {
    summary:
      'Pin-jointed trusses carry purely axial tension or compression resolved via sine and cosine equilibrium, while influence lines track moving vehicle loads.',
    learningObjectives: [
      'Verify static determinacy and geometric stability of plane trusses using $m + r = 2j$.',
      'Identify zero-force members by inspection before writing equilibrium equations.',
      'Calculate member axial forces via Method of Joints (sine/cosine resolution) and Method of Sections.',
      'Construct and evaluate Influence Lines (IL) for reactions, shear, and bending moments under moving axle loads.',
    ],
    coreTeaching: String.raw`### 1. Determinacy & Truss Methods
A pin-jointed plane truss with $m$ bars, $r$ support reactions, and $j$ joints is statically determinate when $m + r = 2j$.
- **Zero-Force Rules:** (i) At an unloaded 2-member non-collinear joint, both bars carry $0$ force. (ii) At an unloaded 3-member joint where 2 bars are collinear, the third bar carries $0$ force.
- **Method of Joints:** Solve $\sum F_x = 0$ and $\sum F_y = 0$ starting at joints with $\le 2$ unknowns. For bar force $F$ at angle $\theta$ from horizontal: $F_x = F\cos\theta$, $F_y = F\sin\theta$.
- **Method of Sections:** Pass a cut dividing the truss into two free bodies across $\le 3$ unknown bars and take moments about intersections of two unknowns to solve the third in one line.

### 2. Influence Lines for Moving Loads
An **Influence Line (IL)** plots the value of a single function (reaction $R_A$, shear $V_C$, moment $M_C$) as a unit load $1\text{ kN}$ moves across the span from $x=0$ to $x=L$.
- Maximum effect from a single point load $P$ occurs when $P$ sits at peak ordinate $y_{\max}$.
- Maximum effect from a UDL $w$ occurs when $w$ covers the positive (or negative) lobe area of the IL: $\text{Effect} = w \times \text{Area}_{\text{IL}}$.`,
    keyFormulasOrRules: [
      String.raw`Determinacy check: $m + r = 2j$ (static); if $m + r > 2j$, degree of indeterminacy $i = m + r - 2j$`,
      String.raw`Joint equilibrium: $\sum F_y = F\sin\theta + P_y = 0$, $\sum F_x = F\cos\theta + P_x = 0$`,
      String.raw`Simply supported $M_C$ Influence Line (section at $a$ from left, $b=L-a$ from right): triangle of peak height $\frac{ab}{L}$`,
      String.raw`Müller–Breslau Principle: The influence line for a reaction or internal force equals the deflected shape produced by releasing that restraint by unit displacement`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Diagonal Roof Truss Force Using Sine Equilibrium',
        problem: String.raw`At left pin support $A$ of a symmetrical warehouse roof truss, upward reaction $R_{Ay} = 24\text{ kN}$. Diagonal rafter $AB$ slopes upward at $\theta = 36.87^\circ$ ($\sin\theta = 0.6$, $\cos\theta = 0.8$), and bottom chord $AC$ is horizontal. Find forces $F_{AB}$ and $F_{AC}$.`,
        solution: String.raw`1. Assume both member forces pull away from joint $A$ (Tension $+ve$).
2. **Vertical equilibrium ($\sum F_y = 0$):**
   $$R_{Ay} + F_{AB}\sin 36.87^\circ = 0 \implies 24 + 0.6\,F_{AB} = 0 \implies F_{AB} = -40\text{ kN (Compression)}$$
3. **Horizontal equilibrium ($\sum F_x = 0$):**
   $$F_{AC} + F_{AB}\cos 36.87^\circ = 0 \implies F_{AC} - 40(0.8) = 0 \implies F_{AC} = +32\text{ kN (Tension)}$$`,
      },
      {
        title: 'Example 2 · Influence Line Peak Moment Under Moving Truck Axles',
        problem: String.raw`A $12\text{ m}$ bridge girder has section $C$ at $x = 4\text{ m}$ from left support $A$. Find the maximum positive bending moment $M_C$ caused by a moving UDL of $w = 15\text{ kN/m}$ plus a single $80\text{ kN}$ axle load.`,
        solution: String.raw`1. **IL for $M_C$:** Triangle spanning $0$ to $12\text{ m}$ with peak at $C$ ($a = 4\text{ m}, b = 8\text{ m}$):
   $$y_{\max} = \frac{ab}{L} = \frac{4 \times 8}{12} = \frac{32}{12} = 2.667\text{ m}$$
2. **Area of IL triangle:** $\text{Area} = \frac{1}{2} \times 12 \times 2.667 = 16.0\text{ m}^2$.
3. **Max $M_C$ (UDL over whole bridge, axle at $C$):**
   $$M_{C,\max} = 15(16.0) + 80(2.667) = 240 + 213.33 = 453.33\text{ kN}\cdot\text{m}$$`,
      },
    ],
    examPitfalls: [
      'Drawing a bending moment diagram (BMD) when asked for an influence line (BMD is for fixed loads across x; IL is for ONE function as unit load moves).',
      'Confusing compression vs. tension signs when reversing joint arrow directions mid-problem.',
      'Cutting more than 3 unknown bars in Method of Sections without checking collinearity.',
    ],
    practiceQuestions: [
      {
        question: String.raw`A truss has $j = 8$ joints and $3$ support reactions. How many members $m$ make it statically determinate?`,
        answer: String.raw`$m = 2j - r = 2(8) - 3 = 13$ members.`,
      },
      {
        question: String.raw`What is the total area under the Influence Line for support reaction $R_A$ on a simply supported span of length $L$?`,
        answer: String.raw`Since IL for $R_A$ goes linearly from $1$ at $A$ to $0$ at $B$, $\text{Area} = \frac{1}{2}(1)(L) = \frac{L}{2}$.`,
      },
      {
        question: String.raw`When a diagonal truss member at $30^\circ$ carries $50\text{ kN}$ tension, what vertical pull does it transmit?`,
        answer: String.raw`$50\sin 30^\circ = 25\text{ kN}$.`,
      },
    ],
    nigerianContext:
      'Governs long-span steel roof trusses over MOUAU auditoriums and highway bridge girders across Nigerian Federal roads.',
  },

  'CME 311::0': {
    summary:
      'Boolean algebra axioms simplify digital switching expressions algebraically, while Karnaugh maps (K-maps) eliminate redundant literals visually to yield minimal Sum-of-Products or Product-of-Sums circuits.',
    learningObjectives: [
      'Apply Boolean laws (De Morgan, Absorption, Consensus) to simplify multi-variable logic expressions.',
      'Convert between truth tables, canonical minterm ($\sum m$) / maxterm ($\prod M$) forms, and gate schematics.',
      'Minimize 3-variable and 4-variable Boolean functions using Karnaugh map groupings of powers of 2.',
      'Exploit Don’t Care ($X$) conditions to achieve smaller hardware gate counts.',
    ],
    coreTeaching: String.raw`### 1. Boolean Algebra & De Morgan’s Laws
Digital logic operates over $\{0, 1\}$ with AND ($\cdot$), OR ($+$), and NOT ($\overline{A}$):
- **Identity & Null:** $A + 0 = A$, $A\cdot 1 = A$, $A + 1 = 1$, $A\cdot 0 = 0$.
- **Absorption:** $A + AB = A$, $A + \overline{A}B = A + B$.
- **De Morgan’s Theorems:** $\overline{A + B} = \overline{A}\cdot\overline{B}$ and $\overline{A\cdot B} = \overline{A} + \overline{B}$.

### 2. Canonical Forms
- **Minterm ($m_i$):** Product term covering one truth-table row where $F = 1$ (variables equal to 0 are complemented).
- **Maxterm ($M_i$):** Sum term covering one row where $F = 0$ (variables equal to 1 are complemented).

### 3. Karnaugh Map (K-Map) Minimization Rules
- Arrange column/row coordinates in **Gray Code** ($00, 01, 11, 10$) so adjacent cells differ by strictly 1 bit (edges wrap around toroidally).
- Group adjacent $1$s (and helpful $X$ don’t-cares) into rectangles of size $1, 2, 4, 8, 16$. Larger groups drop more variables ($2^k$ cells drop $k$ literals).
- Always pick **essential prime implicants** first to guarantee a minimal Sum-of-Products (SOP).`,
    keyFormulasOrRules: [
      String.raw`De Morgan: $\overline{A+B} = \overline{A}\,\overline{B}$ (NOR = bubbled AND); $\overline{AB} = \overline{A} + \overline{B}$ (NAND = bubbled OR)`,
      String.raw`Consensus Theorem: $AB + \overline{A}C + BC = AB + \overline{A}C$`,
      String.raw`K-map group of $2^k$ cells eliminates $k$ variables out of $n$, leaving a product term of $(n - k)$ literals`,
      String.raw`Complement duality: Sum of remaining zero-cells yields $\overline{F}$ in SOP; applying De Morgan gives minimal POS`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · 4-Variable K-Map Simplification with Don’t Cares',
        problem: String.raw`Minimize $F(A,B,C,D) = \sum m(0, 1, 2, 5, 8, 9, 10) + d(4, 12)$ using a 4-variable K-map.`,
        solution: String.raw`1. Place $1$s at cells $0,1,2,5,8,9,10$ and $X$ at $4,12$ (remember column Gray order $CD: 00,01,11,10$ and row $AB: 00,01,11,10$).
2. **Octet check:** Notice column $CD=00$ ($m_0, m_4, m_{12}, m_8$) plus column $CD=01$? Let us check: rows $00, 01, 11, 10$ at $CD=00$ are $\{0(1), 4(X), 12(X), 8(1)\}$ -> Quad: $\overline{C}\,\overline{D}$? Wait: let us check $m_1, m_5$ and $m_9$:
   - Quad 1 (corners $m_0, m_2, m_8, m_{10}$): $B=0, D=0 \implies \overline{B}\,\overline{D}$.
   - Quad 2 ($m_0, m_1, m_8, m_9$): $B=0, C=0 \implies \overline{B}\,\overline{C}$.
   - Quad 3 ($m_0, m_1, m_4(X), m_5$): $A=0, C=0 \implies \overline{A}\,\overline{C}$ (covers $m_5$!).
3. Every $1$ is covered cleanly with minimal 3 quads:
   $$F = \overline{B}\,\overline{D} + \overline{B}\,\overline{C} + \overline{A}\,\overline{C}$$`,
      },
      {
        title: 'Example 2 · Boolean Lookup for Quantized Sine ROM Address Decoding',
        problem: String.raw`A microcontroller drives a 3-bit stepped sine DAC whose peak warning LED ($W = 1$) lights whenever input $A,B,C$ represents binary codes $3, 4, 6,$ or $7$ ($\sin\theta \ge 0.707$). Simplify $W(A,B,C) = \sum m(3,4,6,7)$.`,
        solution: String.raw`1. Expand minterms:
   - $m_3 = \overline{A}BC$, $m_4 = A\overline{B}\,\overline{C}$, $m_6 = AB\overline{C}$, $m_7 = ABC$.
2. Group adjacent terms algebraically or by K-map:
   - Pair $(m_3, m_7) = BC$
   - Pair $(m_4, m_6) = A\overline{C}$
3. Minimal SOP: $W = BC + A\overline{C}$ (only two 2-input AND gates and one OR gate!).`,
      },
    ],
    examPitfalls: [
      'Writing K-map headers in binary order (00, 01, 10, 11) instead of Gray code (00, 01, 11, 10) — breaks adjacency completely.',
      'Wrapping corner groups incorrectly or forming groups of size 3 or 6 (only powers of 2 are valid).',
      'Covering Don’t Cares unnecessarily when all $1$s are already covered.',
    ],
    practiceQuestions: [
      {
        question: String.raw`Simplify $F = XY + X\overline{Y} + \overline{X}Y$ using Boolean algebra.`,
        answer: String.raw`$X(Y+\overline{Y}) + \overline{X}Y = X + \overline{X}Y = X + Y$.`,
      },
      {
        question: String.raw`Apply De Morgan’s Theorem to express $F = A + BC$ using strictly NAND operations.`,
        answer: String.raw`$F = \overline{\overline{A} \cdot \overline{BC}}$, requiring one inverter ($\overline{A}$ via tied NAND) and two 2-input NANDs.`,
      },
      {
        question: String.raw`In a 4-variable K-map, how many literals remain in a prime implicant formed by a group of 8 cells?`,
        answer: String.raw`$4 - \log_2(8) = 4 - 3 = 1$ literal.`,
      },
    ],
    nigerianContext:
      'Used in Computer Engineering courses at MOUAU to build optimized PLC controllers for automated palm-oil mills and inverter gate drivers.',
  },

  'CME 311::1': {
    summary:
      'Combinational logic outputs depend purely on present inputs, building core arithmetic adders, data-routing multiplexers, and address decoders.',
    learningObjectives: [
      'Design Half Adders, Full Adders, and Ripple-Carry / Carry-Lookahead Adders from truth tables.',
      'Implement arbitrary Boolean functions cleanly using $2^n:1$ or $2^{n-1}:1$ Multiplexers (MUX).',
      'Construct $n$-to-$2^n$ Binary Decoders, Priority Encoders, and Seven-Segment BCD decoders.',
      'Analyze combinational propagation delay along the critical path.',
    ],
    coreTeaching: String.raw`### 1. Arithmetic Combinational Blocks
- **Half Adder (HA):** Adds $A + B$: $\text{Sum } S = A \oplus B$, $\text{Carry } C = AB$.
- **Full Adder (FA):** Adds $A + B + C_{\text{in}}$:
  $$S = A \oplus B \oplus C_{\text{in}}, \qquad C_{\text{out}} = AB + C_{\text{in}}(A \oplus B)$$
  Chaining $N$ full adders builds an $N$-bit Ripple-Carry Adder (critical delay $\approx N \times t_{FA}$).

### 2. Multiplexers (Data Selectors) & Decoders
- **Multiplexer ($2^k:1$ MUX):** Selects 1 of $2^k$ data inputs $D_0 \dots D_{2^k-1}$ onto output $Y$ using $k$ select lines ($S_{k-1}\dots S_0$). Can synthesize ANY $(k+1)$-variable function by feeding $0, 1, X,$ or $\overline{X}$ into the data pins!
- **Decoder ($n:2^n$):** Activates exactly one minterm output line $Y_i$ matching input $n$-bit address (with optional active-low Enable $\overline{E}$). Any Boolean function $\sum m$ can be built by OR-ing the selected decoder outputs.`,
    keyFormulasOrRules: [
      String.raw`Full Adder Sum: $S = A \oplus B \oplus C_{\text{in}}$; Carry-out: $C_{\text{out}} = AB + BC_{\text{in}} + AC_{\text{in}}$`,
      String.raw`4:1 MUX equation: $Y = \overline{S_1}\,\overline{S_0}D_0 + \overline{S_1}S_0 D_1 + S_1\overline{S_0}D_2 + S_1 S_0 D_3$`,
      String.raw`Carry-Lookahead Generate & Propagate: $G_i = A_i B_i$, $P_i = A_i \oplus B_i$, $C_{i+1} = G_i + P_i C_i$`,
      String.raw`Priority Encoder resolves simultaneous active requests by assigning precedence to highest-index input`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Implementing $F(A,B,C) = \\sum m(1, 2, 5, 7)$ with a 4:1 MUX',
        problem: String.raw`Connect select lines $S_1 = A, S_0 = B$ to a 4:1 MUX and determine the data inputs $D_0, D_1, D_2, D_3$ in terms of $C$.`,
        solution: String.raw`Pair truth table rows by $(A,B)$:
- $(A,B) = 00$ ($m_0=0, m_1=1$): $F$ tracks $C \implies D_0 = C$.
- $(A,B) = 01$ ($m_2=1, m_3=0$): $F$ tracks $\overline{C} \implies D_1 = \overline{C}$.
- $(A,B) = 10$ ($m_4=0, m_5=1$): $F$ tracks $C \implies D_2 = C$.
- $(A,B) = 11$ ($m_6=0, m_7=1$): $F$ tracks $C \implies D_3 = C$.
Verification: Only 1 MUX + 1 inverter builds the entire 3-variable function.`,
      },
      {
        title: 'Example 2 · 4-Bit Ripple Adder Carry Propagation & Sine DAC Phase Stepping',
        problem: String.raw`A DDS sine-wave generator adds 4-bit phase increment $\Delta\phi = 0101_2$ to current phase $P = 0111_2$ ($C_{\text{in}} = 0$). Trace all 4 Full Adder stages ($S_3 S_2 S_1 S_0$ and $C_4$).`,
        solution: String.raw`- **Bit 0:** $1 + 1 + 0 \implies S_0 = 0, C_1 = 1$.
- **Bit 1:** $1 + 0 + C_1(1) \implies S_1 = 0, C_2 = 1$.
- **Bit 2:** $1 + 1 + C_2(1) \implies S_2 = 1, C_3 = 1$.
- **Bit 3:** $0 + 0 + C_3(1) \implies S_3 = 1, C_4 = 0$.
Result: $0111_2 + 0101_2 = 1100_2$ ($7 + 5 = 12$), advancing the sine ROM angle cleanly from $157.5^\circ$ to $270^\circ$.`,
      },
    ],
    examPitfalls: [
      'Swapping MSB and LSB select pins ($S_1, S_0$) when wiring a MUX implementation table.',
      'Forgetting active-low bubbles on commercial decoder ICs such as 74LS138 (outputs go LOW when selected, requiring a NAND gate instead of OR to synthesize SOP).',
      'Ignoring overflow vs. unsigned carry-out in signed two’s complement addition ($V = C_n \oplus C_{n-1}$).',
    ],
    practiceQuestions: [
      {
        question: String.raw`How many 2:1 MUXes are required to construct an 8:1 MUX?`,
        answer: String.raw`$4 + 2 + 1 = 7$ two-to-one MUXes.`,
      },
      {
        question: String.raw`What is the maximum decimal output sum of two 4-bit unsigned numbers plus $C_{\text{in}} = 1$?`,
        answer: String.raw`$15 + 15 + 1 = 31$ ($11111_2$).`,
      },
      {
        question: String.raw`How does a 2-to-4 decoder with Enable $E$ act as a 1-to-4 Demultiplexer?`,
        answer: String.raw`Feed serial data into the Enable pin $E$ and route it exclusively to the output selected by the 2 address lines.`,
      },
    ],
    nigerianContext:
      'Direct Digital Synthesis (DDS) phase accumulators and solar inverter SPWM generators rely heavily on high-speed adders and multiplexers.',
  },

  'CME 311::2': {
    summary:
      'Sequential logic incorporates memory elements (latches and edge-triggered flip-flops) whose outputs depend on both present inputs and stored state history.',
    learningObjectives: [
      'Distinguish level-sensitive latches from positive/negative edge-triggered SR, D, JK, and T flip-flops.',
      'Write characteristic and excitation tables for D, JK, and T flip-flops.',
      'Design synchronous MOD-$N$ counters and finite state machines (Mealy vs. Moore) cleanly.',
      'Analyze setup time, hold time, and maximum clock frequency constraints.',
    ],
    coreTeaching: String.raw`### 1. Flip-Flop Characteristic Equations
- **D Flip-Flop (Data/Delay):** $Q^+ = D$ (stores input on clock edge; ideal for shift registers).
- **T Flip-Flop (Toggle):** $Q^+ = T \oplus Q$ (toggles when $T=1$, divides clock frequency by 2).
- **JK Flip-Flop (Universal):** $Q^+ = J\overline{Q} + \overline{K}Q$ (fixes SR forbidden $1,1$ state by toggling!).

### 2. Synchronous Counter Design Procedure
1. Determine number of flip-flops $n$ for MOD-$M$ ($2^n \ge M$).
2. Draw the **State Transition Diagram** (handle unused states so they recover cleanly — self-starting).
3. Use flip-flop **Excitation Tables** ($Q \to Q^+$) to map next-state logic onto K-maps.
4. Derive minimal combinational expressions for $D_i$ or $(J_i, K_i)$ inputs driven by a common clock.

### 3. Mealy vs. Moore Machines
- **Moore Machine:** Output depends **solely** on current state ($Q$) — glitch-free, synchronous with clock.
- **Mealy Machine:** Output depends on current state **and** external input — responds within the same clock cycle, often needs fewer states.`,
    keyFormulasOrRules: [
      String.raw`Flip-flop count for MOD-$M$ counter: $n = \lceil \log_2 M \rceil$`,
      String.raw`D Excitation: $D = Q^+$; T Excitation: $T = Q \oplus Q^+$`,
      String.raw`Frequency division across $k$ cascaded toggle FFs: $f_{\text{out}} = \frac{f_{\text{clk}}}{2^k}$`,
      String.raw`Max clock rate constraint: $T_{\text{clk}} \ge t_{cq} + t_{\text{comb,max}} + t_{\text{setup}}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Designing a Synchronous MOD-6 Counter (0→1→2→3→4→5→0) with T Flip-Flops',
        problem: String.raw`Design a 3-bit synchronous MOD-6 counter ($Q_2 Q_1 Q_0$) using T flip-flops, treating states 6 and 7 as don’t-cares.`,
        solution: String.raw`List transitions ($T_i = Q_i \oplus Q_i^+$):
- $000 \to 001$: $T_2=0, T_1=0, T_0=1$
- $001 \to 010$: $T_2=0, T_1=1, T_0=1$
- $010 \to 011$: $T_2=0, T_1=0, T_0=1$
- $011 \to 100$: $T_2=1, T_1=1, T_0=1$
- $100 \to 101$: $T_2=0, T_1=0, T_0=1$
- $101 \to 000$: $T_2=1, T_1=0, T_0=1$
3-variable K-maps with $m_6, m_7 = X$ yield:
$$T_0 = 1, \qquad T_1 = \overline{Q_2}Q_0, \qquad T_2 = Q_1 Q_0 + Q_2 Q_0$$`,
      },
      {
        title: 'Example 2 · Generating a 50 Hz Stepped Sine Clock via Synchronous Ripple Division',
        problem: String.raw`An oscillator runs at $f_{\text{clk}} = 6.4\text{ kHz}$ driving a 128-point ($\sin\theta$) LUT counter before a $50\text{ Hz}$ inverter stage. How many flip-flops form the counter, and what is its output frequency?`,
        solution: String.raw`1. States needed $= 128 = 2^7 \implies n = 7$ flip-flops.
2. Output fundamental sine frequency:
   $$f_{\text{sine}} = \frac{f_{\text{clk}}}{2^7} = \frac{6400}{128} = 50.0\text{ Hz}$$`,
      },
    ],
    examPitfalls: [
      'Using an asynchronous ripple counter in a high-speed timing loop without accounting for cumulative $n \cdot t_{pd}$ decoding glitches.',
      'Forgetting to check self-starting recovery for unused states ($6, 7$) in a MOD-6 counter (otherwise power-on noise could lock the counter in an infinite invalid loop).',
      'Mixing up characteristic tables (given inputs, find $Q^+$) with excitation tables (given $Q \to Q^+$, find inputs).',
    ],
    practiceQuestions: [
      {
        question: String.raw`If $Q = 1$ and must transition to $Q^+ = 0$ on the next clock edge, what must $(J, K)$ inputs be?`,
        answer: String.raw`$J = X$ (don’t care) and $K = 1$ (reset or toggle).`,
      },
      {
        question: String.raw`A 4-bit ring counter vs. a 4-bit Johnson (twisted-ring) counter: how many unique states does each have?`,
        answer: String.raw`Ring counter: $4$ states; Johnson counter: $2n = 8$ states.`,
      },
      {
        question: String.raw`What happens when hold time $t_{\text{hold}}$ is violated at a D flip-flop input?`,
        answer: String.raw`Metastability occurs — the flip-flop may latch the wrong bit or oscillate unpredictably before settling.`,
      },
    ],
    nigerianContext:
      'Power inverters, traffic-light sequencers at Umuahia junctions, and digital frequency counters depend on synchronous finite state machines.',
  },

  'CME 311::3': {
    summary:
      'Microprocessor systems pair an ALU, register bank, instruction decoder, and memory bus to execute low-level assembly instructions deterministically in machine cycles.',
    learningObjectives: [
      'Describe internal register organization (Accumulator, PC, SP, Flags, general registers) and multiplexed bus cycles of the 8085/8086.',
      'Differentiate addressing modes (Immediate, Register, Direct, Indirect, Indexed) and instruction formats.',
      'Write compact 8085/8086 assembly routines for arithmetic loops, memory block moves, and lookup indexing.',
      'Decode memory address ranges and design static RAM / EPROM chip-select address decoding logic.',
    ],
    coreTeaching: String.raw`### 1. 8085 vs. 8086 Architecture Highlights
- **Intel 8085 (8-bit CPU, 16-bit address bus $\to 64\text{ KB}$ memory):** Accumulator $A$, Flag register ($S, Z, AC, P, CY$), 6 general registers ($B,C,D,E,H,L$), Stack Pointer ($SP$), Program Counter ($PC$). Multiplexed $AD_0$–$AD_7$ uses **ALE** latch.
- **Intel 8086 (16-bit CPU, 20-bit address bus $\to 1\text{ MB}$ memory):** Physical Address $= (\text{Segment} \times 16) + \text{Offset}$ via BIU + EU pipeline.

### 2. Memory Size & Addressing
An $m$-bit address bus addresses $2^m$ locations. A $4\text{ KB}$ ($4096 = 2^{12}$) RAM chip uses lines $A_0$–$A_{11}$ internally while $A_{12}$–$A_{15}$ drive active-low Chip Select ($\overline{CS}$).

### 3. Essential 8085 Assembly Cycle
1. **Fetch:** $PC$ drives address bus; opcode enters IR; $PC$ increments.
2. **Decode & Execute:** Timing unit runs Read/Write machine cycles ($T$-states). Loops rely on flags ($Z$, $CY$) tested by 'JNZ' / 'JC'.`,
    keyFormulasOrRules: [
      String.raw`Max addressable memory: $2^m$ bytes for an $m$-bit address bus ($2^{16} = 64\text{ KB}$, $2^{20} = 1\text{ MB}$)`,
      String.raw`8086 Physical Address: $\text{PA} = (\text{Segment}_{16} \ll 4) + \text{Offset}_{16}$`,
      String.raw`Loop delay time: $T_{\text{total}} = N_{\text{iter}} \times T_{\text{states}} \times T_{\text{clk}}$`,
      String.raw`Stack operations follow LIFO: PUSH decrements SP by 2; POP increments SP by 2`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · 8085 Assembly Sum of Array & Exact Execution Timing',
        problem: String.raw`An 8085 running at $f_{\text{clk}} = 3\text{ MHz}$ sums $N = 10$ bytes starting at '2050H' using: 'LXI H, 2050H'; 'MVI C, 0AH'; 'XRA A'; 'LOOP: ADD M'; 'INX H'; 'DCR C'; 'JNZ LOOP'; 'HLT'. Compute the loop T-states.`,
        solution: String.raw`- Clock period: $T_{\text{clk}} = \frac{1}{3\times 10^6} = 0.333\,\mu\text{s}$.
- Inside loop per iteration: 'ADD M' (7T) + 'INX H' (6T) + 'DCR C' (4T) + 'JNZ' (10T taken, 7T not taken) = $27\text{ T}$ for first 9 iterations, $24\text{ T}$ on last iteration.
- Loop total $= 9(27) + 24 = 267\text{ T}$. Adding setup ('10+7+4 = 21T') + 'HLT' ('5T') $= 293\text{ T} \times 0.333\,\mu\text{s} \approx 97.67\,\mu\text{s}$.`,
      },
      {
        title: 'Example 2 · Assembly Lookup Table for Quantized Sine Waveform Output',
        problem: String.raw`An embedded 8085 generates a digital sine wave at port '01H' by stepping 'L' through an aligned 16-byte lookup table starting at '2100H' (containing precomputed $128 + 127\sin(2\pi k/16)$). Calculate the 8086 equivalent physical address if 'DS = 2000H' and 'SI = 0104H' (index $k=4$, $\sin 90^\circ = 1$).`,
        solution: String.raw`1. **8086 Physical Address:**
   $$\text{PA} = (2000\text{H} \times 10\text{H}) + 0104\text{H} = 20000\text{H} + 0104\text{H} = 20104\text{H}$$
2. **Table entry at $k = 4$:** $128 + 127\sin(\pi/2) = 128 + 127 = 255 = \text{FFH}$, outputting the peak DAC voltage without floating-point math!`,
      },
    ],
    examPitfalls: [
      'Using `INX` or `DCX` on a register pair expecting it to set the Zero flag (`Z`) — 16-bit `INX/DCX` instructions do NOT affect flags in 8085!',
      'Adding Segment + Offset directly without shifting Segment left by 4 bits (multiplying by 16 decimal / 10H).',
      'Forgetting `END`/clearing Carry before `ADC` multi-byte addition loops.',
    ],
    practiceQuestions: [
      {
        question: String.raw`How many address lines are needed on an SRAM chip storing $8\text{ K} \times 8$ bits?`,
        answer: String.raw`$8\text{ K} = 8192 = 2^{13}$, so $13$ address pins ($A_0$–$A_{12}$).`,
      },
      {
        question: String.raw`What is the 8086 physical address when 'CS = 1234H' and 'IP = 0050H'?`,
        answer: String.raw`$12340\text{H} + 0050\text{H} = 12390\text{H}$.`,
      },
      {
        question: String.raw`In 8085, what single instruction clears the Accumulator and Carry flag simultaneously in 4 T-states?`,
        answer: String.raw`Either 'XRA A' or 'SUB A' (both clear 'A' to '00H', set 'Z=1', and clear 'CY=0').`,
      },
    ],
    nigerianContext:
      'Microprocessor assembly and memory-mapped I/O underpin Nigerian university instrumentation labs and prepaid electricity meter firmware.',
  },

  'EEE 312::0': {
    summary:
      'Nodal analysis, Mesh analysis, and Thevenin/Norton equivalents generalize seamlessly to sinusoidal steady-state AC circuits using complex phasors and impedances.',
    learningObjectives: [
      'Convert time-domain resistive-inductive-capacitive networks into complex phasor impedances ($R, j\omega L, -j/(\omega C)$).',
      'Formulate and solve Node-Voltage and Mesh-Current complex linear systems.',
      'Derive Thevenin ($V_{th}, Z_{th}$) and Norton equivalents for active linear AC circuits.',
      'Apply the Maximum Power Transfer Theorem ($Z_L = Z_{th}^*$) to complex source impedances.',
    ],
    coreTeaching: String.raw`### 1. Phasor Domain Impedances ($j = \sqrt{-1}$)
At angular frequency $\omega = 2\pi f$:
- **Resistor:** $Z_R = R$
- **Inductor:** $Z_L = j\omega L = \omega L\angle +90^\circ$ (current lags voltage by $90^\circ$)
- **Capacitor:** $Z_C = \frac{1}{j\omega C} = -\frac{j}{\omega C} = \frac{1}{\omega C}\angle -90^\circ$ (current leads voltage by $90^\circ$)

### 2. AC Network Theorems
- **Nodal Analysis (KCL):** Write $\sum \frac{V_k - V_m}{Z_{km}} = I_{\text{in}}$ at non-reference nodes. Handle floating voltage sources between non-reference nodes via a **Supernode**.
- **Mesh Analysis (KVL):** Write $\sum Z I_{\text{mesh}} = \sum V$ around independent planar loops.
- **Thevenin Equivalent:** Open-circuit voltage $V_{th} = V_{oc}$; equivalent impedance $Z_{th}$ found by zeroing independent sources (voltage $\to$ short, current $\to$ open).
- **Maximum AC Power Transfer:** Load absorbs max active power when $Z_L = Z_{th}^*$ (complex conjugate: $R_L = R_{th}$ and $X_L = -X_{th}$), giving $P_{\max} = \frac{|V_{th}|^2}{8R_{th}}$ ($V_{th}$ in RMS).`,
    keyFormulasOrRules: [
      String.raw`Reactances: $X_L = 2\pi f L$, $X_C = \frac{1}{2\pi f C}$, Impedance $Z = R + j(X_L - X_C)$`,
      String.raw`Phasor transform: $V_m\cos(\omega t + \phi) \leftrightarrow V_m\angle\phi$ (or $V_m\sin(\omega t + \phi)$ consistently throughout one problem!)`,
      String.raw`Max Power Transfer: $Z_L = R_{th} - jX_{th}$ yields $P_{\max} = \frac{|V_{th,\text{rms}}|^2}{8R_{th}}$`,
      String.raw`Superposition Theorem: Solve response to one independent source at a time (keep dependent sources active!)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Thevenin AC Equivalent & Maximum Load Power',
        problem: String.raw`A generator with $V_s = 100\angle 0^\circ\text{ V}_{\text{rms}}$ feeds a divider of $Z_1 = (6 + j8)\,\Omega$ in series with shunt $Z_2 = -j10\,\Omega$ across output terminals $a\text{–}b$. Find $V_{th}$, $Z_{th}$, and optimal load $Z_L$ for maximum active power.`,
        solution: String.raw`1. **Thevenin Voltage ($V_{oc}$):** By voltage division:
   $$V_{th} = 100\angle 0^\circ \cdot \frac{-j10}{6 + j8 - j10} = \frac{-j1000}{6 - j2} = \frac{1000\angle -90^\circ}{6.325\angle -18.43^\circ} = 158.11\angle -71.57^\circ\text{ V}$$
2. **Thevenin Impedance ($Z_{th} = Z_1 \parallel Z_2$):**
   $$Z_{th} = \frac{(6+j8)(-j10)}{6 - j2} = \frac{80 - j60}{6 - j2} = \frac{(80-j60)(6+j2)}{40} = \frac{600 - j200}{40} = 15 - j5\,\Omega$$
3. **Optimal Load ($Z_L = Z_{th}^*$):** Set $Z_L = 15 + j5\,\Omega$:
   $$P_{\max} = \frac{158.11^2}{8 \times 15} = \frac{25000}{120} \approx 208.33\text{ W}$$`,
      },
      {
        title: 'Example 2 · Nodal Analysis with Sinusoidal Current Sources',
        problem: String.raw`At node $1$, current source $i_s(t) = 10\sin(100t)\text{ A}$ splits into a $4\,\Omega$ resistor and a $30\text{ mH}$ inductor to ground. Write $v_1(t)$ using sine-referenced phasors.`,
        solution: String.raw`1. Use sine reference: $I_s = 10\angle 0^\circ\text{ A}$, $\omega = 100\text{ rad/s}$.
2. Impedances: $Z_R = 4\,\Omega$, $Z_L = j(100)(0.03) = j3\,\Omega$.
3. Admittance: $Y = \frac{1}{4} + \frac{1}{j3} = 0.25 - j0.3333 = 0.4167\angle -53.13^\circ\text{ S}$.
4. Node voltage: $V_1 = \frac{I_s}{Y} = \frac{10\angle 0^\circ}{0.4167\angle -53.13^\circ} = 24.0\angle +53.13^\circ\text{ V}$.
5. Time domain: $v_1(t) = 24\sin(100t + 53.13^\circ)\text{ V}$.`,
      },
    ],
    examPitfalls: [
      'Mixing sine and cosine phase references in the same circuit (convert all sources to sine OR all to cosine via $\sin x = \cos(x - 90^\circ)$ before solving!).',
      'Deactivating dependent sources when computing $Z_{th}$ (never turn off dependent sources; use a $1\text{ V}$ or $1\text{ A}$ test source instead).',
      'Using peak voltage $V_m$ in $P = V^2/R$ without dividing by $2$ (RMS power uses $V_{\text{rms}}^2$; peak uses $V_m^2/2$).',
    ],
    practiceQuestions: [
      {
        question: String.raw`In an AC circuit, if $Z = 8 + j6\,\Omega$, what are the magnitude $|Z|$ and phase angle $\theta$?`,
        answer: String.raw`$|Z| = \sqrt{8^2 + 6^2} = 10\,\Omega$, $\theta = \arctan(6/8) = +36.87^\circ$ (inductive).`,
      },
      {
        question: String.raw`Does $V_{th}$ depend on the load impedance connected across terminals $a\text{–}b$?`,
        answer: String.raw`No, $V_{th}$ is the open-circuit voltage independent of load.`,
      },
      {
        question: String.raw`If a resistor and capacitor in parallel draw $3\text{ A}$ and $4\text{ A}$ RMS respectively, what is the total RMS supply current?`,
        answer: String.raw`$I_{\text{total}} = \sqrt{3^2 + 4^2} = 5\text{ A}$ (since currents are $90^\circ$ out of phase).`,
      },
    ],
    nigerianContext:
      'Foundational for solving EEDC feeder impedance voltage drops and amplifier/antenna matching networks.',
  },

  'EEE 312::1': {
    summary:
      'Sinusoidal AC voltages and currents are represented by phasors $V\angle\phi$, where series/parallel RLC resonance cancels reactive impedance and the Complex Power Triangle partitions W, VAR, and VA.',
    learningObjectives: [
      'Convert between peak, RMS, and instantaneous sinusoidal AC equations at $50\text{ Hz}$.',
      'Determine series and parallel resonant frequencies $f_0$, Quality factor $Q_0$, and bandwidth $BW$.',
      'Sketch phasor diagrams showing lagging and leading power-factor angles.',
      'Compute active power $P$, reactive power $Q$, apparent power $|S|$, and power factor $\cos\phi$.',
    ],
    coreTeaching: String.raw`### 1. Sinusoidal AC Parameters
For voltage $v(t) = V_m\sin(\omega t + \theta_v)$:
- Peak $V_m$, Root-Mean-Square $V_{\text{rms}} = \frac{V_m}{\sqrt{2}} \approx 0.7071 V_m$, Average over half-cycle $= \frac{2V_m}{\pi}$.
- Angular frequency $\omega = 2\pi f$ ($\text{rad/s}$); in Nigeria $f = 50\text{ Hz} \implies \omega = 100\pi \approx 314.16\text{ rad/s}$.

### 2. RLC Series Resonance
In series RLC with $Z = R + j(\omega L - \frac{1}{\omega C})$:
- Resonance occurs when $X_L = X_C \implies \omega_0 = \frac{1}{\sqrt{LC}}$ and $f_0 = \frac{1}{2\pi\sqrt{LC}}$.
- At $f_0$: $Z = R$ (minimum), current peaks ($I_0 = V/R$), voltage across $L$ or $C$ reaches $Q_0 V$, where $Q_0 = \frac{1}{R}\sqrt{\frac{L}{C}}$ and half-power bandwidth $BW = \frac{f_0}{Q_0} = \frac{R}{2\pi L}$ Hz.

### 3. Complex Power Triangle
$$S = V_{\text{rms}} I_{\text{rms}}^* = P + jQ, \qquad P = |S|\cos\phi \text{ (W)}, \qquad Q = |S|\sin\phi \text{ (VAR)}$$
Inductive loads absorb $+Q$ (lagging PF); capacitive loads supply $-Q$ (leading PF).`,
    keyFormulasOrRules: [
      String.raw`Instantaneous Sine AC: $v(t) = V_m\sin(2\pi f t + \phi)$ with $V_{\text{rms}} = \frac{V_m}{\sqrt{2}}$`,
      String.raw`Resonant frequency: $f_0 = \frac{1}{2\pi\sqrt{LC}}$, Quality factor $Q_0 = \frac{\omega_0 L}{R} = \frac{1}{\omega_0 RC}$`,
      String.raw`Power triangle: $|S|^2 = P^2 + Q^2$, Power Factor $\text{PF} = \cos(\theta_v - \theta_i) = \frac{P}{|S|}$`,
      String.raw`Half-power frequencies: $f_{1,2} \approx f_0 \mp \frac{BW}{2}$ for high $Q_0 \ge 10$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Instantaneous 50 Hz Nigerian Grid Sine Waveform',
        problem: String.raw`Nigeria’s single-phase grid delivers $230\text{ V}_{\text{rms}}$ at $50\text{ Hz}$. Write $v(t)$ with zero phase shift and compute instantaneous voltage at $t = 2.5\text{ ms}$.`,
        solution: String.raw`1. Peak amplitude: $V_m = 230\sqrt{2} \approx 325.27\text{ V}$.
2. Angular frequency: $\omega = 2\pi(50) = 100\pi \approx 314.16\text{ rad/s}$.
3. Equation: $v(t) = 325.27\sin(100\pi t)\text{ V}$.
4. At $t = 0.0025\text{ s}$: $100\pi(0.0025) = \frac{\pi}{4}\text{ rad}$ ($45^\circ$), so:
   $$v(0.0025) = 325.27\sin\left(\frac{\pi}{4}\right) = 325.27 \times 0.7071 = 230.0\text{ V}$$`,
      },
      {
        title: 'Example 2 · Complex Power Triangle ($P$ and $Q$ via $\\cos\\phi$ and $\\sin\\phi$)',
        problem: String.raw`An inductive workshop motor draws $15\text{ A}$ from a $230\text{ V}$ AC supply at $0.8$ lagging power factor ($\cos\phi = 0.8$). Find apparent power $|S|$, active power $P$, and reactive power $Q$.`,
        solution: String.raw`1. Since $\cos\phi = 0.8$ lagging, $\sin\phi = \sqrt{1 - 0.8^2} = +0.6$ ($\phi = +36.87^\circ$).
2. Apparent power: $|S| = V I = 230 \times 15 = 3450\text{ VA} = 3.45\text{ kVA}$.
3. Active power: $P = S\cos\phi = 3450 \times 0.8 = 2760\text{ W} = 2.76\text{ kW}$.
4. Reactive power: $Q = S\sin\phi = 3450 \times 0.6 = +2070\text{ VAR} = +2.07\text{ kVAR}$.`,
      },
    ],
    examPitfalls: [
      'Forgetting the conjugate $*$ in $S = V I^*$ — without conjugation, inductive reactive power comes out negative instead of positive.',
      'Confusing angular bandwidth ($R/L$ in rad/s) with Hertz bandwidth ($R/(2\pi L)$ in Hz).',
      'Adding apparent power values $|S_1| + |S_2|$ directly for parallel loads instead of summing $P_{\text{tot}} = \sum P_i$ and $Q_{\text{tot}} = \sum Q_i$ algebraically.',
    ],
    practiceQuestions: [
      {
        question: String.raw`A series RLC circuit has $R = 10\,\Omega$, $L = 25\text{ mH}$, $C = 100\,\mu\text{F}$. Calculate resonant frequency $f_0$ and quality factor $Q_0$.`,
        answer: String.raw`$f_0 = \frac{1}{2\pi\sqrt{0.025 \times 10^{-4}}} \approx 100.66\text{ Hz}$; $Q_0 = \frac{1}{10}\sqrt{\frac{0.025}{10^{-4}}} = 1.581$.`,
      },
      {
        question: String.raw`At resonance, why can capacitor voltage $V_C$ exceed supply voltage $V_s$?`,
        answer: String.raw`Because $V_C = Q_0 V_s$ and $V_L = -V_C$ cancel each other out across the loop while individually storing large reactive energy when $Q_0 > 1$.`,
      },
      {
        question: String.raw`What is the instantaneous power peak of a resistive heater rated at $1000\text{ W}$ RMS?`,
        answer: String.raw`$p_{\max} = 2P_{\text{avg}} = 2000\text{ W}$ (varies as $2P\sin^2\omega t = P(1 - \cos 2\omega t)$).`,
      },
    ],
    nigerianContext:
      'Essential for sizing EEDC distribution transformers, agro-mill motors, and power-factor metering at $50\text{ Hz}$.',
  },

  'EEE 312::2': {
    summary:
      'Balanced three-phase star (Y) and delta ($\Delta$) networks achieve constant instantaneous power flow using three equal sinusoids displaced by $120^\circ$, measured cleanly via the Two-Wattmeter method.',
    learningObjectives: [
      'Relate line and phase voltages and currents accurately in balanced Y and $\Delta$ connections ($\sqrt{3}$ magnitude & $30^\circ$ phase shifts).',
      'Reduce balanced Y–Y or $\Delta$ systems to an equivalent single-phase circuit for rapid calculation.',
      'Calculate total three-phase active, reactive, and apparent power ($P = \sqrt{3} V_L I_L \cos\phi$).',
      'Compute total three-phase power and power factor from Two-Wattmeter readings $W_1, W_2$.',
    ],
    coreTeaching: String.raw`### 1. Balanced Star (Y) vs. Delta ($\Delta$) Relations
Let $V_L, I_L$ denote line quantities and $V_{ph}, I_{ph}$ phase quantities:
| Property | Star (Y) Connection | Delta ($\Delta$) Connection |
| :--- | :--- | :--- |
| **Voltage Ratio** | $V_L = \sqrt{3}\,V_{ph}$ ($V_{ab}$ leads $V_{an}$ by $30^\circ$) | $V_L = V_{ph}$ |
| **Current Ratio** | $I_L = I_{ph}$ | $I_L = \sqrt{3}\,I_{ph}$ ($I_a$ lags $I_{ab}$ by $30^\circ$) |
| **Impedance Equivalence** | $Z_Y = \frac{Z_\Delta}{3}$ (for balanced loads) | $Z_\Delta = 3 Z_Y$ |

### 2. Three-Phase Power & Two-Wattmeter Method
For **any** balanced Y or $\Delta$ load (note $\phi$ is ALWAYS the impedance/phase angle $\theta_v - \theta_i$ of one phase!):
$$P = \sqrt{3}\,V_L I_L \cos\phi, \qquad Q = \sqrt{3}\,V_L I_L \sin\phi, \qquad |S| = \sqrt{3}\,V_L I_L$$
With Two-Wattmeter readings $W_1 = V_L I_L\cos(30^\circ - \phi)$ and $W_2 = V_L I_L\cos(30^\circ + \phi)$:
$$P_{\text{total}} = W_1 + W_2, \qquad Q_{\text{total}} = \sqrt{3}(W_1 - W_2), \qquad \tan\phi = \sqrt{3}\frac{W_1 - W_2}{W_1 + W_2}$$`,
    keyFormulasOrRules: [
      String.raw`Star (Y): $V_L = \sqrt{3}V_{ph}$, $I_L = I_{ph}$; Delta ($\Delta$): $V_L = V_{ph}$, $I_L = \sqrt{3}I_{ph}$`,
      String.raw`Balanced 3-phase power: $P = 3 V_{ph}I_{ph}\cos\phi = \sqrt{3} V_L I_L \cos\phi$`,
      String.raw`Delta-to-Star balanced equivalence: $Z_Y = Z_\Delta / 3$`,
      String.raw`Two-Wattmeter PF check: if $W_2 = 0$, $\phi = 60^\circ$ ($\text{PF} = 0.5$); if $W_2 < 0$, $\text{PF} < 0.5$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Balanced Delta-Connected Industrial Chiller Analysis',
        problem: String.raw`Three identical impedances $Z_\Delta = (18 + j24)\,\Omega$ are connected in $\Delta$ across a $415\text{ V}$ (line-to-line), $50\text{ Hz}$ three-phase supply. Find phase current, line current, total $P$, and total $Q$.`,
        solution: String.raw`1. Phase voltage: $V_{ph} = V_L = 415\text{ V}$.
2. Phase impedance: $|Z_\Delta| = \sqrt{18^2 + 24^2} = 30\,\Omega$, phase angle $\phi = \arctan(24/18) = 53.13^\circ$ ($\cos\phi = 0.6$, $\sin\phi = 0.8$).
3. Phase current: $I_{ph} = \frac{415}{30} = 13.83\text{ A}$.
4. Line current: $I_L = \sqrt{3}\,(13.83) = 23.96\text{ A}$.
5. Three-phase power:
   $$P = \sqrt{3}(415)(23.96)(0.6) \approx 10.33\text{ kW}, \qquad Q = \sqrt{3}(415)(23.96)(0.8) \approx 13.78\text{ kVAR}$$`,
      },
      {
        title: 'Example 2 · Two-Wattmeter Readings & Phase Sine Angle Recovery',
        problem: String.raw`Two wattmeters connected to a balanced 3-phase induction motor read $W_1 = 4.2\text{ kW}$ and $W_2 = 1.4\text{ kW}$. Determine total real power, reactive power via sine/tangent, and motor power factor.`,
        solution: String.raw`1. Total active power: $P = W_1 + W_2 = 4.2 + 1.4 = 5.6\text{ kW}$.
2. Total reactive power: $Q = \sqrt{3}(W_1 - W_2) = 1.7321(4.2 - 1.4) = 4.85\text{ kVAR}$.
3. Power angle: $\tan\phi = \frac{Q}{P} = \frac{4.85}{5.6} = 0.8660 \implies \phi = 40.89^\circ$ ($\sin\phi = 0.6547$).
4. Power factor: $\cos(40.89^\circ) \approx 0.756$ lagging.`,
      },
    ],
    examPitfalls: [
      'Taking $\phi$ in $P = \sqrt{3}V_L I_L\cos\phi$ as the angle between line voltage $V_{ab}$ and line current $I_a$ (they differ by $30^\circ \pm \phi$, NOT $\phi$ alone!).',
      'Forgetting the factor $3$ when switching a load from Star to Delta ($P_\Delta = 3 P_Y$ on the same line voltage!).',
      'Ignoring negative readings on $W_2$ when $\phi > 60^\circ$ ($\text{PF} < 0.5$).',
    ],
    practiceQuestions: [
      {
        question: String.raw`On Nigeria’s standard $415\text{ V}$ 3-phase 4-wire system, what is the single-phase line-to-neutral voltage?`,
        answer: String.raw`$V_{ph} = \frac{415}{\sqrt{3}} \approx 239.6\text{ V}$ ($\approx 230\text{–}240\text{ V}$ nominal).`,
      },
      {
        question: String.raw`If a balanced load consumes $6\text{ kW}$ in Star, how much power will the identical impedances consume if reconnected in Delta on the same supply?`,
        answer: String.raw`$3 \times 6\text{ kW} = 18\text{ kW}$.`,
      },
      {
        question: String.raw`When do two wattmeters show identical positive readings ($W_1 = W_2$)?`,
        answer: String.raw`At unity power factor ($\phi = 0^\circ$, purely resistive balanced load).`,
      },
    ],
    nigerianContext:
      'Governs Nigerian 11 kV / 415 V distribution feeders, campus sub-stations, and 3-phase agro-processing motors.',
  },

  'EEE 312::3': {
    summary:
      'Per-unit normalization eliminates transformer turns ratios from multi-voltage power networks, transmission models link ABCD parameters to voltage regulation, and capacitor banks raise lagging power factor.',
    learningObjectives: [
      'Convert impedances across different MVA and kV bases cleanly using the per-unit change-of-base formula.',
      'Analyze short and nominal-$\pi$ medium transmission lines for sending-end voltage and voltage regulation.',
      'Design shunt capacitor banks (in kVAR and $\mu\text{F}$) to correct lagging industrial power factor toward $0.95$–$1.0$.',
      'Calculate line current savings and $I^2 R$ distribution loss reductions after power factor correction.',
    ],
    coreTeaching: String.raw`### 1. Per-Unit (pu) Normalization
Choose base $S_{\text{base}}$ (3-phase MVA) and $V_{\text{base}}$ (line-to-line kV):
$$Z_{\text{base}} = \frac{V_{\text{base,kV}}^2}{S_{\text{base,MVA}}}, \qquad Z_{\text{pu}} = \frac{Z_{\Omega}}{Z_{\text{base}}}$$
To convert manufacturer nameplate pu from $(S_{\text{old}}, V_{\text{old}})$ to new system bases $(S_{\text{new}}, V_{\text{new}})$:
$$Z_{\text{pu,new}} = Z_{\text{pu,old}}\left(\frac{S_{\text{new}}}{S_{\text{old}}}\right)\left(\frac{V_{\text{old}}}{V_{\text{new}}}\right)^2$$

### 2. Short Transmission Line & Power Factor Correction
For short line impedance $Z = R + jX$: $V_S = V_R + I_R(R + jX)$ (per-phase), and $\%VR = \frac{|V_{R,\text{NL}}| - |V_{R,\text{FL}}|}{|V_{R,\text{FL}}|} \times 100\%$.
To improve power factor from $\cos\phi_1$ to $\cos\phi_2$ at constant real power $P$:
$$Q_C = P(\tan\phi_1 - \tan\phi_2), \qquad C_{\text{per phase}} = \frac{Q_{C,\text{total}}}{\omega V_{\text{ph}}^2 \times 3} \text{ (or } \frac{Q_C}{3\omega V_L^2} \text{ for } \Delta\text{)}$$`,
    keyFormulasOrRules: [
      String.raw`Base impedance: $Z_{\text{base}} = \frac{(\text{kV}_L)^2}{\text{MVA}_{3\phi}}$`,
      String.raw`Change of base: $Z_{\text{pu,new}} = Z_{\text{pu,old}} \frac{\text{MVA}_{\text{new}}}{\text{MVA}_{\text{old}}} \left(\frac{\text{kV}_{\text{old}}}{\text{kV}_{\text{new}}}\right)^2$`,
      String.raw`Required Capacitor kVAR: $Q_C = P(\tan\phi_1 - \tan\phi_2)$`,
      String.raw`Line loss reduction: $\frac{\text{Loss}_2}{\text{Loss}_1} = \left(\frac{\text{PF}_1}{\text{PF}_2}\right)^2$ (since $I \propto 1/\text{PF}$)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Per-Unit Base Change Across a Step-Up Transformer',
        problem: String.raw`A $10\text{ MVA}$, $11/33\text{ kV}$ MOUAU substation transformer has leakage reactance $x = 0.08\text{ pu}$ on its own rating. Find its per-unit reactance on a system base of $S_{\text{new}} = 50\text{ MVA}$ and $V_{\text{new}} = 11.5\text{ kV}$ on the LV side.`,
        solution: String.raw`Apply change-of-base directly on the LV winding ($V_{\text{old}} = 11\text{ kV}$):
$$x_{\text{pu,new}} = 0.08 \left(\frac{50}{10}\right)\left(\frac{11.0}{11.5}\right)^2 = 0.40 \times 0.9149 \approx 0.366\text{ pu}$$`,
      },
      {
        title: 'Example 2 · Sizing a Power-Factor Capacitor Bank & Loss Reduction',
        problem: String.raw`A cassava-starch factory draws $P = 200\text{ kW}$ at $415\text{ V}$, $50\text{ Hz}$ with $0.7071$ lagging power factor ($\phi_1 = 45^\circ$, $\sin\phi_1 = 0.7071$). Calculate the capacitor rating $Q_C$ needed to raise PF to $0.96$ lagging ($\phi_2 = 16.26^\circ$) and find the percent reduction in copper losses.`,
        solution: String.raw`1. Compute tangent values ($\tan\phi = \sin\phi / \cos\phi$):
   $$\tan\phi_1 = \tan 45^\circ = 1.000, \qquad \tan\phi_2 = \tan 16.26^\circ = \frac{\sin 16.26^\circ}{0.96} = \frac{0.280}{0.96} = 0.2917$$
2. Required capacitive kVAR:
   $$Q_C = 200(1.000 - 0.2917) = 141.67\text{ kVAR}$$
3. Copper loss ratio: $\left(\frac{0.7071}{0.96}\right)^2 = 0.5425 \implies \mathbf{45.7\%}$ reduction in feeder heating losses!`,
      },
    ],
    examPitfalls: [
      'Using single-phase voltage in $Z_{\text{base}} = V_{\text{base}}^2/S_{\text{base}}$ alongside 3-phase MVA (always pair $V_{L-L}$ with $S_{3\phi}$, OR $V_{L-N}$ with $S_{1\phi}$).',
      'Applying $Q_C = P(\tan\phi_1 - \tan\phi_2)$ using apparent power $S$ instead of constant active power $P$.',
      'Forgetting that Delta capacitors require $1/3$ the capacitance value $\mu\text{F}$ per leg compared to Star capacitors for identical kVAR.',
    ],
    practiceQuestions: [
      {
        question: String.raw`In the short transmission line model, what element of a real line is neglected?`,
        answer: String.raw`Shunt charging capacitance $Y$ (and shunt conductance $G$).`,
      },
      {
        question: String.raw`If a load’s power factor improves from $0.75$ to $0.90$ at fixed kW, by what percent does line current drop?`,
        answer: String.raw`$1 - \frac{0.75}{0.90} = 1 - 0.8333 = 16.7\%$ drop in line current.`,
      },
      {
        question: String.raw`Does adding shunt capacitors at the load change the motor’s internal real power consumption $P$?`,
        answer: String.raw`No — capacitors supply reactive kVAR locally, relieving upstream transformers and lines while motor kW stays constant.`,
      },
    ],
    nigerianContext:
      'NERC/DISCO industrial tariffs penalize poor power factor below $0.90$; Nigerian factories install capacitor banks to cut kVA bills and line drops.',
  },

  'MEE 321::0': {
    summary:
      'Fluid statics balances hydrostatic pressure gradients ($\Delta P = \rho g h$), while the Continuity and Bernoulli equations track mass and mechanical energy conservation along steady streamlines.',
    learningObjectives: [
      'Calculate hydrostatic pressure, manometer readings, and resultant forces on submerged inclined planes using sine projections.',
      'Apply the 1D steady Continuity Equation ($A_1 V_1 = A_2 V_2$) for compressible and incompressible flows.',
      'Use Bernoulli’s energy equation to relate pressure head, velocity head, and elevation head across Venturi meters and nozzles.',
      'Sketch Hydraulic Grade Lines (HGL) and Energy Grade Lines (EGL) cleanly.',
    ],
    coreTeaching: String.raw`### 1. Hydrostatics & Submerged Inclined Surfaces
Hydrostatic pressure rises linearly with depth: $P = P_0 + \rho g h$.
For a flat gate inclined at angle $\theta$ below the free surface, with centroid at vertical depth $h_c = y_c\sin\theta$:
$$F_R = \rho g h_c A = \rho g (y_c\sin\theta)A, \qquad y_p = y_c + \frac{I_{xc}}{y_c A}$$
Notice center of pressure $y_p$ always lies slightly **below** the centroid $y_c$ because pressure increases with depth.

### 2. Continuity & Bernoulli’s Equation
- **Mass Conservation (Incompressible):** $\dot{Q} = A_1 V_1 = A_2 V_2\text{ (m}^3/\text{s})$.
- **Bernoulli’s Equation** (steady, incompressible, inviscid flow along a streamline):
$$\frac{P_1}{\rho g} + \frac{V_1^2}{2g} + z_1 = \frac{P_2}{\rho g} + \frac{V_2^2}{2g} + z_2$$
- **Venturi Meter Discharge:** $Q = C_d \frac{A_1 A_2}{\sqrt{A_1^2 - A_2^2}}\sqrt{2g\Delta h}$.`,
    keyFormulasOrRules: [
      String.raw`Inclined gate resultant force: $F_R = \rho g A y_c \sin\theta$, Center of pressure offset: $\frac{I_{xc}}{y_c A}$`,
      String.raw`Continuity: $\rho_1 A_1 V_1 = \rho_2 A_2 V_2$`,
      String.raw`Bernoulli Head Form: $\frac{P}{\gamma} + \frac{V^2}{2g} + z = H = \text{const}$ ($\gamma = \rho g$)`,
      String.raw`Torricelli free jet velocity: $V = \sqrt{2gh}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Hydrostatic Thrust on an Inclined Dam Sluice Gate via Sine',
        problem: String.raw`A rectangular sluice gate ($b = 2\text{ m}$ wide, $L = 3\text{ m}$ slanted length) is inclined at $\theta = 30^\circ$ to the water surface ($\rho = 1000\text{ kg/m}^3$, $g = 9.81\text{ m/s}^2$). Its top edge rests at slant distance $y_1 = 2\text{ m}$ from the free surface waterline. Find total hydrostatic force $F_R$.`,
        solution: String.raw`1. Slant distance to centroid: $y_c = 2 + \frac{3}{2} = 3.5\text{ m}$.
2. Vertical depth to centroid: $h_c = y_c\sin 30^\circ = 3.5 \times 0.5 = 1.75\text{ m}$.
3. Gate area: $A = 2 \times 3 = 6.0\text{ m}^2$.
4. Resultant normal force:
   $$F_R = \rho g h_c A = 1000 \times 9.81 \times 1.75 \times 6.0 = 103{,}005\text{ N} \approx 103.0\text{ kN}$$`,
      },
      {
        title: 'Example 2 · Venturi Contraction Flow Rate Along an Elevated Pipe',
        problem: String.raw`Water flows upward through a reducing pipe from $D_1 = 200\text{ mm}$ ($z_1 = 0, P_1 = 250\text{ kPa}$) to $D_2 = 100\text{ mm}$ ($z_2 = 3\text{ m}, P_2 = 140\text{ kPa}$). Neglecting friction, find $V_1$ and discharge $Q$.`,
        solution: String.raw`1. Continuity: $V_2 = \left(\frac{D_1}{D_2}\right)^2 V_1 = 4 V_1$.
2. Bernoulli:
   $$\frac{250000 - 140000}{9810} + 0 - 3 = \frac{V_2^2 - V_1^2}{2(9.81)} \implies 11.213 - 3 = \frac{15 V_1^2}{19.62}$$
   $$8.213 \times 19.62 = 15 V_1^2 \implies V_1^2 = 10.74 \implies V_1 \approx 3.28\text{ m/s}$$
3. Discharge: $Q = \frac{\pi(0.2)^2}{4}(3.28) \approx 0.103\text{ m}^3/\text{s} = 103\text{ L/s}$.`,
      },
    ],
    examPitfalls: [
      'Using vertical force $\rho g h_c A$ when the gate is slanted without recognizing $F_R$ always acts PERPENDICULAR to the gate face.',
      'Plugging gauge pressure on one side of Bernoulli and absolute pressure on the other.',
      'Forgetting kinetic head $V^2/(2g)$ scales with velocity SQUARED when diameters shrink.',
    ],
    practiceQuestions: [
      {
        question: String.raw`By what factor does water velocity increase when pipe diameter is halved ($D_2 = D_1 / 2$)?`,
        answer: String.raw`Area quarters, so velocity increases by $4\times$.`,
      },
      {
        question: String.raw`What is the height of the Energy Grade Line (EGL) above the Hydraulic Grade Line (HGL)?`,
        answer: String.raw`Exactly the velocity head $V^2 / (2g)$.`,
      },
      {
        question: String.raw`What gauge pressure exists $5\text{ m}$ below fresh water ($\rho = 1000\text{ kg/m}^3$)?`,
        answer: String.raw`$P_{\text{gauge}} = 1000 \times 9.81 \times 5 = 49.05\text{ kPa}$.`,
      },
    ],
    nigerianContext:
      'Essential for MOUAU borehole distribution mains, Abia State waterworks pumping heads, and irrigation canal gates.',
  },

  'MEE 321::1': {
    summary:
      'Reynolds number distinguishes orderly laminar flow from chaotic turbulent flow, while the Darcy–Weisbach equation quantifies frictional head loss across circular pipes and fittings.',
    learningObjectives: [
      'Compute Reynolds number ($Re$) for circular pipes and non-circular ducts (using Hydraulic Diameter $D_h$).',
      'Contrast laminar parabolic velocity profiles ($f = 64/Re$) with turbulent boundary-layer pipe flow.',
      'Determine friction factor $f$ from Blasius/Colebrook/Moody relationships and calculate major head loss $h_f$.',
      'Include minor fitting losses ($K V^2/(2g)$) and pump power sizing ($\dot{W}_p = \rho g Q H_p / \eta$).',
    ],
    coreTeaching: String.raw`### 1. Flow Regimes & Reynolds Number
$$\text{Re} = \frac{\rho V D}{\mu} = \frac{V D}{\nu}$$
- **Laminar ($\text{Re} < 2100$):** Smooth streamlines; parabolic velocity profile ($V_{\max} = 2V_{\text{avg}}$); Hagen–Poiseuille exact friction factor $f = \frac{64}{\text{Re}}$.
- **Transitional ($2100 \le \text{Re} \le 4000$)**; **Turbulent ($\text{Re} > 4000$):** Intense radial mixing; fuller profile; friction factor $f(\text{Re}, \epsilon/D)$ read from Moody chart or Colebrook equation.

### 2. Darcy–Weisbach & Pump Power
Total head loss $= h_{\text{major}} + h_{\text{minor}}$:
$$h_L = \left(f\frac{L}{D} + \sum K_L\right)\frac{V^2}{2g}$$
Required electrical/shaft pump power lifting flow $Q$ through required head $H_{\text{pump}} = \Delta z + \Delta P/(\rho g) + h_L$:
$$\dot{W}_{\text{pump}} = \frac{\rho g Q H_{\text{pump}}}{\eta_{\text{pump}}}$$`,
    keyFormulasOrRules: [
      String.raw`Reynolds Number: $\text{Re} = \frac{VD}{\nu}$; Hydraulic diameter: $D_h = \frac{4A}{P_w}$`,
      String.raw`Darcy–Weisbach Major Loss: $h_f = f\frac{L}{D}\frac{V^2}{2g}$`,
      String.raw`Laminar Friction: $f = \frac{64}{\text{Re}}$; Smooth Turbulent Blasius ($\text{Re} < 10^5$): $f \approx 0.316\,\text{Re}^{-0.25}$`,
      String.raw`Sloped Pipe Static Lift ($\theta$ incline, pipe length $L$): $\Delta z = L\sin\theta$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Pumping Up an Inclined Hillside Pipe Using Darcy–Weisbach',
        problem: String.raw`Water ($\nu = 1.0\times 10^{-6}\text{ m}^2/\text{s}$) flows at $V = 2.0\text{ m/s}$ through $L = 120\text{ m}$ of $D = 0.1\text{ m}$ galvanized iron pipe ($f = 0.024$) rising up a $\theta = 15^\circ$ hill ($\sin 15^\circ = 0.2588$). Find total head $H_p$ required at equal inlet/outlet pressures.`,
        solution: String.raw`1. **Reynolds Check:** $\text{Re} = \frac{2.0 \times 0.1}{10^{-6}} = 2.0 \times 10^5$ (turbulent).
2. **Elevation gain ($\Delta z = L\sin\theta$):** $\Delta z = 120 \sin 15^\circ = 31.06\text{ m}$.
3. **Friction head loss:**
   $$h_f = 0.024\left(\frac{120}{0.1}\right)\frac{2.0^2}{2(9.81)} = 28.8 \times 0.2039 = 5.87\text{ m}$$
4. **Total Pump Head:** $H_p = 31.06 + 5.87 = 36.93\text{ m}$.`,
      },
      {
        title: 'Example 2 · Laminar Viscous Palm-Oil Pipeline Calculation',
        problem: String.raw`Crude palm oil ($\rho = 910\text{ kg/m}^3$, $\mu = 0.045\text{ Pa}\cdot\text{s}$) is pumped at $0.4\text{ m/s}$ through a $50\text{ mm}$ pipe ($L = 40\text{ m}$). Find $\text{Re}$, $f$, and pressure drop $\Delta P$.`,
        solution: String.raw`1. **Reynolds Number:** $\text{Re} = \frac{910 \times 0.4 \times 0.05}{0.045} = 404.4 < 2100$ (Laminar!).
2. **Friction Factor:** $f = \frac{64}{404.4} = 0.1582$.
3. **Pressure Drop ($\Delta P = \rho g h_f$):**
   $$\Delta P = f\frac{L}{D}\frac{\rho V^2}{2} = 0.1582\left(\frac{40}{0.05}\right)\frac{910(0.4)^2}{2} = 126.56 \times 72.8 \approx 9{,}214\text{ Pa} = 9.21\text{ kPa}$$`,
      },
    ],
    examPitfalls: [
      'Confusing kinematic viscosity $\nu$ ($\text{m}^2/\text{s}$) with dynamic viscosity $\mu$ ($\text{Pa}\cdot\text{s}$, where $\nu = \mu/\rho$).',
      'Applying Fanning friction factor $f_F$ ($h_f = 4f_F (L/D)(V^2/2g)$) with Darcy’s formula — note $f_{\text{Darcy}} = 4 f_{\text{Fanning}}$.',
      'Multiplying pipe length by $\cos\theta$ instead of $\sin\theta$ when computing vertical elevation rise $\Delta z$.',
    ],
    practiceQuestions: [
      {
        question: String.raw`In Hagen–Poiseuille laminar flow, how does pressure drop $\Delta P$ change if flow rate $Q$ is kept constant and diameter $D$ halves?`,
        answer: String.raw`Since $\Delta P \propto Q / D^4$, halving diameter increases pressure drop by $2^4 = 16$ times!`,
      },
      {
        question: String.raw`What is the hydraulic diameter $D_h$ of an air-conditioning duct measuring $0.4\text{ m} \times 0.2\text{ m}$?`,
        answer: String.raw`$D_h = \frac{4(0.4\times 0.2)}{2(0.4+0.2)} = \frac{0.32}{1.2} = 0.267\text{ m}$.`,
      },
      {
        question: String.raw`In rough turbulent pipes at very high $\text{Re}$, does friction factor $f$ depend primarily on $\text{Re}$ or relative roughness $\epsilon/D$?`,
        answer: String.raw`Almost solely on relative roughness $\epsilon/D$ (fully rough zone).`,
      },
    ],
    nigerianContext:
      'Governs Nigerian NNPC petroleum pipelines, crude palm-oil factory transfers, and borehole reticulation sizing.',
  },

  'MEE 321::2': {
    summary:
      'Steady-state heat conduction follows Fourier’s Law, allowing plane walls, pipes, and composite insulation layers to be solved directly using thermal resistance networks.',
    learningObjectives: [
      'Apply Fourier’s Law of Heat Conduction to plane slabs, hollow cylinders, and spheres.',
      'Build series and parallel thermal resistance circuits combining conduction and boundary convection.',
      'Calculate overall heat transfer coefficient $U$ and interface temperatures across composite walls.',
      'Determine the critical radius of insulation $r_{cr} = k / h$ on small pipes and cables.',
    ],
    coreTeaching: String.raw`### 1. Fourier’s Law & Thermal Resistance Analogy
Fourier’s Law states heat flux is proportional to the negative temperature gradient:
$$\dot{Q} = -k A \frac{dT}{dx} = \frac{\Delta T}{R_{\text{th}}}$$
| Geometry / Mechanism | Thermal Resistance $R_{\text{th}}$ ($\text{K/W}$) | Physical Note |
| :--- | :--- | :--- |
| **Plane Wall Conduction** | $\frac{L}{k A}$ | Linear temperature profile $T(x)$ |
| **Cylindrical Shell ($r_1 \to r_2$)** | $\frac{\ln(r_2/r_1)}{2\pi L k}$ | Logarithmic temperature profile |
| **Spherical Shell ($r_1 \to r_2$)** | $\frac{r_2 - r_1}{4\pi r_1 r_2 k}$ | Fastest area growth outward |
| **Surface Convection** | $\frac{1}{h A}$ | Newton’s Law of Cooling boundary |

### 2. Composite Walls & Critical Insulation Radius
Series resistances sum directly ($R_{\text{tot}} = \sum R_i$), yielding interface temperatures via $\Delta T_i = \dot{Q} R_i$.
Adding insulation around a thin pipe decreases convection resistance while increasing conduction resistance; total heat loss reaches a **maximum** at the critical radius $r_{\text{cr}} = \frac{k_{\text{ins}}}{h_o}$ (for cables, $r < r_{\text{cr}}$ improves cooling!).`,
    keyFormulasOrRules: [
      String.raw`Plane Wall: $\dot{Q} = \frac{kA(T_1 - T_2)}{L}$; Thermal Resistance: $R_{\text{cond}} = \frac{L}{kA}$`,
      String.raw`Cylinder Conduction: $R_{\text{cyl}} = \frac{\ln(r_o/r_i)}{2\pi k L}$`,
      String.raw`Overall Heat Transfer Coefficient: $U A = \frac{1}{R_{\text{total}}}$`,
      String.raw`Critical Radius of Insulation: $r_{\text{cr}} = \frac{k_{\text{ins}}}{h_{\text{air}}}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Composite Cold-Room Wall Heat Gain',
        problem: String.raw`A cassava cold-storage room wall ($A = 12\text{ m}^2$) consists of $0.15\text{ m}$ concrete ($k_c = 1.2\text{ W/m}\cdot\text{K}$) plus $0.08\text{ m}$ polyurethane foam ($k_p = 0.025\text{ W/m}\cdot\text{K}$). Inside air is at $4^\circ\text{C}$ ($h_i = 10\text{ W/m}^2\cdot\text{K}$) and Umudike ambient is $34^\circ\text{C}$ ($h_o = 25\text{ W/m}^2\cdot\text{K}$). Find total heat gain $\dot{Q}$.`,
        solution: String.raw`1. Compute resistances ($R \cdot A$ per $\text{m}^2$):
   - $R''_{\text{conv,i}} = 1/10 = 0.100$
   - $R''_{\text{concrete}} = 0.15/1.2 = 0.125$
   - $R''_{\text{foam}} = 0.08/0.025 = 3.200$
   - $R''_{\text{conv,o}} = 1/25 = 0.040$
   Total $R''_{\text{tot}} = 3.465\text{ m}^2\cdot\text{K/W}$.
2. Heat gain across $12\text{ m}^2$:
   $$\dot{Q} = \frac{A\,\Delta T}{R''_{\text{tot}}} = \frac{12 \times (34 - 4)}{3.465} \approx 103.9\text{ W}$$`,
      },
      {
        title: 'Example 2 · Sinusoidal Daily Ambient Wall Heat-Flux Oscillation',
        problem: String.raw`During peak Harmattan swings at Umudike, exterior wall surface temperature follows $T_o(t) = 29 + 7\sin\left(\frac{2\pi t}{24}\right)^\circ\text{C}$ ($t$ in hours) while interior room stays at $24^\circ\text{C}$. Using quasi-steady $R'' = 1.4\text{ m}^2\cdot\text{K/W}$, find heat flux $q''$ at $t = 6\text{ h}$ and $t = 18\text{ h}$.`,
        solution: String.raw`1. At $t = 6\text{ h}$ ($\sin(\pi/2) = +1$): $T_o = 29 + 7 = 36^\circ\text{C} \implies q'' = \frac{36 - 24}{1.4} = +8.57\text{ W/m}^2$ (inward heat gain).
2. At $t = 18\text{ h}$ ($\sin(3\pi/2) = -1$): $T_o = 29 - 7 = 22^\circ\text{C} \implies q'' = \frac{22 - 24}{1.4} = -1.43\text{ W/m}^2$ (outward cooling).`,
      },
    ],
    examPitfalls: [
      'Using linear thickness $r_2 - r_1$ instead of logarithmic $\ln(r_2/r_1)$ for thick pipe walls.',
      'Forgetting to convert wall thickness from cm/mm to meters before dividing by $k$ in $\text{W/m}\cdot\text{K}$.',
      'Ignoring contact resistance between bolted metal plates.',
    ],
    practiceQuestions: [
      {
        question: String.raw`Plastic insulation ($k = 0.15\text{ W/m}\cdot\text{K}$) covers an electrical wire exposed to air ($h = 10\text{ W/m}^2\cdot\text{K}$). What is the critical radius of insulation?`,
        answer: String.raw`$r_{\text{cr}} = \frac{0.15}{10} = 0.015\text{ m} = 15\text{ mm}$ ($30\text{ mm}$ outer diameter).`,
      },
      {
        question: String.raw`If two wall layers have thermal resistances $R_1 = 0.2\text{ K/W}$ and $R_2 = 1.8\text{ K/W}$ in series, which layer takes $90\%$ of the total temperature drop?`,
        answer: String.raw`Layer 2 ($R_2 / (R_1 + R_2) = 1.8/2.0 = 90\%$).`,
      },
      {
        question: String.raw`Why do double-glazed windows insulate far better than thick solid glass?`,
        answer: String.raw`Trapped stagnant air has $k \approx 0.026\text{ W/m}\cdot\text{K}$, roughly $30\times$ lower conductivity than glass.`,
      },
    ],
    nigerianContext:
      'Drives cold-room wall insulation design for MOUAU agricultural produce preservation and boiler steam-line lagging.',
  },

  'MEE 321::3': {
    summary:
      'Convective heat transfer couples fluid motion with boundary-layer temperature gradients via dimensionless numbers ($Nu, Re, Pr$), enabling Log-Mean Temperature Difference (LMTD) and Effectiveness-NTU heat exchanger design.',
    learningObjectives: [
      'Interpret Reynolds ($Re$), Prandtl ($Pr$), and Nusselt ($Nu = h L / k_f$) dimensionless correlations.',
      'Evaluate convective coefficients $h$ using Dittus–Boelter turbulent and Churchill–Chu natural convection formulas.',
      'Calculate Log-Mean Temperature Difference ($\Delta T_{\text{lm}}$) for parallel-flow and counter-flow heat exchangers.',
      'Apply Effectiveness–NTU ($\epsilon$–NTU) analysis when outlet fluid temperatures are unknown.',
    ],
    coreTeaching: String.raw`### 1. Dimensionless Convection Groups
- **Prandtl Number:** $\text{Pr} = \frac{\nu}{\alpha} = \frac{\mu c_p}{k_f}$ (momentum vs. thermal diffusivity).
- **Nusselt Number:** $\text{Nu} = \frac{h D}{k_f}$ (convection vs. pure fluid conduction).
- **Dittus–Boelter (Fully Developed Turbulent Pipe Flow, $\text{Re} > 10^4$):**
  $$\text{Nu}_D = 0.023\,\text{Re}_D^{0.8}\,\text{Pr}^n \quad (n=0.4 \text{ heating}, \; n=0.3 \text{ cooling})$$

### 2. Heat Exchangers: LMTD vs. $\epsilon$-NTU
For energy balance: $\dot{Q} = \dot{m}_h c_{ph}(T_{h,i} - T_{h,o}) = \dot{m}_c c_{pc}(T_{c,o} - T_{c,i}) = U A F \Delta T_{\text{lm}}$, where:
$$\Delta T_{\text{lm}} = \frac{\Delta T_1 - \Delta T_2}{\ln(\Delta T_1 / \Delta T_2)}$$
Counter-flow always delivers a **higher** $\Delta T_{\text{lm}}$ (and can heat the cold stream above the hot outlet temperature) compared to parallel flow. When outlets are unknown, compute $C_{\min} = \min(\dot{m}c_p)$, $\text{NTU} = \frac{UA}{C_{\min}}$, and $\dot{Q} = \epsilon C_{\min}(T_{h,i} - T_{c,i})$.`,
    keyFormulasOrRules: [
      String.raw`Convection coefficient from Nusselt: $h = \frac{\text{Nu}\,k_f}{D}$`,
      String.raw`Counter-flow terminal differences: $\Delta T_1 = T_{h,i} - T_{c,o}$, $\Delta T_2 = T_{h,o} - T_{c,i}$`,
      String.raw`Equal heat capacities ($C_h = C_c$) counter-flow limit: $\Delta T_{\text{lm}} = \Delta T_1 = \Delta T_2$`,
      String.raw`Sine-like thermal profile note: In counter-flow with $C_r = 1$, temperature gradients are parallel linear lines; cross-flow uses correction factor $F < 1$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Turbulent Convection via Dittus–Boelter in a Pasteurizer Tube',
        problem: String.raw`Water ($\text{Pr} = 4.3$, $k_f = 0.63\text{ W/m}\cdot\text{K}$) flows inside a $D = 0.025\text{ m}$ stainless tube being heated at $\text{Re}_D = 30{,}000$. Calculate $\text{Nu}_D$ and convective coefficient $h$.`,
        solution: String.raw`1. Use $n = 0.4$ (fluid is being heated):
   $$\text{Nu}_D = 0.023\,(30{,}000)^{0.8}\,(4.3)^{0.4}$$
   Compute powers: $30{,}000^{0.8} \approx 3816.8$, $4.3^{0.4} \approx 1.792$.
   $$\text{Nu}_D = 0.023 \times 3816.8 \times 1.792 \approx 157.3$$
2. Recover $h$:
   $$h = \frac{157.3 \times 0.63}{0.025} \approx 3{,}964\text{ W/m}^2\cdot\text{K}$$`,
      },
      {
        title: 'Example 2 · Counter-Flow Heat Exchanger Sizing by LMTD',
        problem: String.raw`A counter-flow palm-oil cooler with $U = 450\text{ W/m}^2\cdot\text{K}$ cools oil from $110^\circ\text{C}$ to $60^\circ\text{C}$ using water entering at $25^\circ\text{C}$ and leaving at $45^\circ\text{C}$ at heat duty $\dot{Q} = 90\text{ kW}$. Find required surface area $A$.`,
        solution: String.raw`1. Terminal differences (counter-flow):
   $$\Delta T_1 = 110 - 45 = 65^\circ\text{C}, \qquad \Delta T_2 = 60 - 25 = 35^\circ\text{C}$$
2. Log-mean temperature difference:
   $$\Delta T_{\text{lm}} = \frac{65 - 35}{\ln(65/35)} = \frac{30}{0.6190} \approx 48.46^\circ\text{C}$$
3. Required area:
   $$A = \frac{\dot{Q}}{U\,\Delta T_{\text{lm}}} = \frac{90{,}000}{450 \times 48.46} \approx 4.13\text{ m}^2$$`,
      },
    ],
    examPitfalls: [
      'Writing parallel-flow terminal temperature differences ($\Delta T_1 = T_{h,i} - T_{c,i}$) on a counter-flow exchanger problem.',
      'Omitting the heat-exchanger fouling factor $R_f$ or shell-and-tube correction factor $F$ when specified.',
      'Forgetting whether $n = 0.4$ (heating) or $0.3$ (cooling) in Dittus–Boelter.',
    ],
    practiceQuestions: [
      {
        question: String.raw`What does a Nusselt number of $\text{Nu} = 1$ signify physically?`,
        answer: String.raw`Pure conduction across a stationary fluid layer of the same thickness (zero convective enhancement).`,
      },
      {
        question: String.raw`Why can a counter-flow exchanger achieve higher effectiveness than a parallel-flow exchanger of equal area?`,
        answer: String.raw`Because counter-flow maintains a uniform driving temperature difference along the entire length without pinching at the outlet.`,
      },
      {
        question: String.raw`If $\text{NTU} \to \infty$ in a counter-flow heat exchanger, what is the maximum possible effectiveness $\epsilon$?`,
        answer: String.raw`$1.0$ ($100\%$), meaning the fluid with $C_{\min}$ achieves the full inlet temperature of the other stream.`,
      },
    ],
    nigerianContext:
      'Used in Nigerian refinery shell-and-tube exchangers, fruit-juice pasteurizers at FST MOUAU, and vehicle radiator cooling design.',
  },
};
