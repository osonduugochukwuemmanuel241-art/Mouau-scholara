import { ALL_MOUAU_COURSES, MouauCourse } from './mouauCatalog';

export interface BuiltInWorkedExample {
  title: string;
  problem: string;
  solution: string;
}

export interface BuiltInModuleTeaching {
  courseCode: string;
  moduleIndex: number;
  topic: string;
  summary: string;
  coreTeaching: string;
  keyFormulasOrRules: string[];
  workedExamples: BuiltInWorkedExample[];
  quickCheck: {
    question: string;
    answer: string;
  };
  nigerianContext: string;
}

type ModuleSeed = Omit<BuiltInModuleTeaching, 'courseCode' | 'moduleIndex' | 'topic'>;

const EXACT_MODULE_TEACHINGS: Record<string, ModuleSeed> = {
  'MTH 111::0': {
    summary:
      'Sets establish rigorous mathematical collections, while real number axioms and Mathematical Induction prove statements across all positive integers.',
    coreTeaching: String.raw`### 1. Sets, Real Number Axioms & Proof by Induction
In university algebra, a **set** is a well-defined collection of distinct objects. Operations include union ($A \cup B$), intersection ($A \cap B$), complement ($A'$), and De Morgan's Laws: $(A \cup B)' = A' \cap B'$.

The **Principle of Mathematical Induction (PMI)** proves that a proposition $P(n)$ holds for every integer $n \ge n_0$:
1. **Base Case:** Verify $P(n_0)$ is true.
2. **Inductive Hypothesis:** Assume $P(k)$ holds for an arbitrary integer $k \ge n_0$.
3. **Inductive Step:** Prove $P(k+1)$ follows logically from $P(k)$.`,
    keyFormulasOrRules: [
      String.raw`De Morgan: $(A \cup B)' = A' \cap B'$ and $(A \cap B)' = A' \cup B'$`,
      String.raw`Inclusion-Exclusion: $n(A \cup B) = n(A) + n(B) - n(A \cap B)$`,
      String.raw`Sum of Squares: $\sum_{r=1}^{n} r^2 = \frac{n(n+1)(2n+1)}{6}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Proof by Mathematical Induction',
        problem: String.raw`Prove by mathematical induction that for all $n \ge 1$, $\sum_{r=1}^{n} (2r - 1) = n^2$.`,
        solution: String.raw`1. **Base Case ($n = 1$):** LHS $= 2(1)-1 = 1$, RHS $= 1^2 = 1$. Thus $P(1)$ holds.
2. **Inductive Hypothesis:** Assume $\sum_{r=1}^{k} (2r - 1) = k^2$ for some integer $k \ge 1$.
3. **Inductive Step ($n = k + 1$):**
   $$\sum_{r=1}^{k+1} (2r - 1) = \left(\sum_{r=1}^{k} (2r - 1)\right) + (2(k+1) - 1) = k^2 + 2k + 1 = (k + 1)^2$$
   By mathematical induction, $P(n)$ holds for all $n \ge 1$.`,
      },
      {
        title: 'Example 2 · Inductive Sine Identity for Multiples of $\\pi$',
        problem: String.raw`Using mathematical induction and the sine addition formula, prove that $\sin(x + n\pi) = (-1)^n \sin x$ for all integers $n \ge 0$.`,
        solution: String.raw`1. **Base Case ($n = 0$):** $\sin(x + 0) = \sin x = (-1)^0 \sin x$. True.
2. **Inductive Hypothesis:** Assume $\sin(x + k\pi) = (-1)^k \sin x$ for some $k \ge 0$.
3. **Inductive Step ($n = k + 1$):**
   $$\sin(x + (k+1)\pi) = \sin((x + k\pi) + \pi) = \sin(x + k\pi)\cos\pi + \cos(x + k\pi)\sin\pi$$
   Since $\cos\pi = -1$ and $\sin\pi = 0$:
   $$= (-1)^k \sin x \cdot (-1) + 0 = (-1)^{k+1}\sin x$$
   Hence the periodic sine symmetry holds for every $n \ge 0$.`,
      },
    ],
    quickCheck: {
      question: String.raw`In a survey of 80 MOUAU 100-level students, 52 take MTH 111, 45 take PHY 111, and 10 take neither. How many take both courses?`,
      answer: String.raw`Students taking at least one $= 80 - 10 = 70$. Using $n(M \cup P) = n(M) + n(P) - n(M \cap P)$: $70 = 52 + 45 - n(M \cap P) \implies n(M \cap P) = 97 - 70 = 27$ students.`,
    },
    nigerianContext:
      'Forms the bedrock of 100-level COLPAS and CEET exams at MOUAU, testing logical rigor before calculus and discrete mathematics.',
  },

  'MTH 111::1': {
    summary:
      'Quadratic root relations, partial fraction decomposition, and the Binomial Theorem simplify rational and algebraic expressions.',
    coreTeaching: String.raw`### 2. Quadratics, Partial Fractions & Binomial Expansion
For $ax^2 + bx + c = 0$ ($a \ne 0$) with roots $\alpha, \beta$:
$$\alpha + \beta = -\frac{b}{a}, \qquad \alpha\beta = \frac{c}{a}$$
- **Partial Fractions:** Decompose a proper rational function $\frac{P(x)}{Q(x)}$ before integration or series expansion:
  - Distinct linear factors: $\frac{A}{x-a} + \frac{B}{x-b}$
  - Repeated linear factor $(x-a)^2$: $\frac{A}{x-a} + \frac{B}{(x-a)^2}$
  - Irreducible quadratic $x^2+c$: $\frac{Ax+B}{x^2+c}$
- **Binomial Theorem:** For any real $n$ and $|x| < 1$, $(1 + x)^n = 1 + nx + \frac{n(n-1)}{2!}x^2 + \dots$`,
    keyFormulasOrRules: [
      String.raw`Discriminant $\Delta = b^2 - 4ac$: real & distinct ($\Delta > 0$), equal ($\Delta = 0$), complex ($\Delta < 0$)`,
      String.raw`General Binomial Term: $T_{r+1} = \binom{n}{r} a^{n-r} b^r$`,
      String.raw`Small-angle / Binomial Sine Approximation: $\sin x \approx x - \frac{x^3}{6}$ for small $|x|$ (rad)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Partial Fractions with Linear & Quadratic Factors',
        problem: String.raw`Resolve $\frac{5x + 1}{(x - 1)(x + 2)}$ into partial fractions.`,
        solution: String.raw`Let $\frac{5x + 1}{(x - 1)(x + 2)} = \frac{A}{x - 1} + \frac{B}{x + 2}$. Multiply through by $(x-1)(x+2)$:
$$5x + 1 = A(x + 2) + B(x - 1)$$
- Set $x = 1$: $6 = 3A \implies A = 2$.
- Set $x = -2$: $-9 = -3B \implies B = 3$.
Therefore: $\frac{5x + 1}{(x - 1)(x + 2)} = \frac{2}{x - 1} + \frac{3}{x + 2}$.`,
      },
      {
        title: 'Example 2 · Binomial Approximation Applied to a Sine Wave',
        problem: String.raw`Use the first three terms of $(1 + u)^{-1/2}$ to approximate $\frac{1}{\sqrt{1 + \sin\theta}}$ when $\theta = 0.08\text{ rad}$ (taking $\sin\theta \approx \theta$).`,
        solution: String.raw`Here $u = \sin(0.08) \approx 0.08$ (exact $\sin(0.08) = 0.07991$). Using $(1 + u)^{-1/2} \approx 1 - \frac{1}{2}u + \frac{3}{8}u^2$:
$$1 - 0.5(0.08) + 0.375(0.08)^2 = 1 - 0.04 + 0.0024 = 0.9624$$
Comparing with the exact value $1/\sqrt{1 + \sin(0.08)} \approx 0.96229$, the binomial estimate is accurate to $0.01\%$.`,
      },
    ],
    quickCheck: {
      question: String.raw`Find the constant term (term independent of $x$) in the expansion of $\left(x^2 + \frac{2}{x}\right)^6$.`,
      answer: String.raw`$T_{r+1} = \binom{6}{r}(x^2)^{6-r}(2x^{-1})^r = \binom{6}{r}2^r x^{12 - 3r}$. Set $12 - 3r = 0 \implies r = 4$. Constant term $= \binom{6}{4}2^4 = 15 \times 16 = 240$.`,
    },
    nigerianContext:
      'Partial fractions appear directly in Laplace transforms in Engineering (ENG/MTH 211) and chemical reaction rate integrations.',
  },

  'MTH 111::2': {
    summary:
      'Complex numbers extend the real line to the Argand plane, where polar form and De Moivre’s theorem link powers and roots to sine and cosine.',
    coreTeaching: String.raw`### 3. Complex Numbers, Polar Form & De Moivre's Theorem
A complex number $z = x + iy$ ($i^2 = -1$) has modulus $r = |z| = \sqrt{x^2 + y^2}$ and principal argument $\theta = \arg(z) \in (-\pi, \pi]$.

In **polar (trigonometric) form**:
$$z = r(\cos\theta + i\sin\theta) = r e^{i\theta}$$
**De Moivre's Theorem** states that for any integer $n$:
$$(\cos\theta + i\sin\theta)^n = \cos(n\theta) + i\sin(n\theta)$$
This enables both finding $n$-th roots $z_k = r^{1/n}\left[\cos\left(\frac{\theta + 2k\pi}{n}\right) + i\sin\left(\frac{\theta + 2k\pi}{n}\right)\right]$ and deriving multiple-angle sine identities.`,
    keyFormulasOrRules: [
      String.raw`Polar Form: $z = r(\cos\theta + i\sin\theta)$`,
      String.raw`De Moivre: $z^n = r^n(\cos n\theta + i\sin n\theta)$`,
      String.raw`Euler Sine Identity: $\sin\theta = \frac{e^{i\theta} - e^{-i\theta}}{2i}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Cube Roots of $z = -8$ in Polar & Rectangular Form',
        problem: String.raw`Find all three cube roots of $z = -8$ using De Moivre's Theorem.`,
        solution: String.raw`Write $-8$ in polar form: $r = 8$, $\theta = \pi$, so $-8 = 8(\cos(\pi + 2k\pi) + i\sin(\pi + 2k\pi))$. Taking $n=3$:
$$z_k = 2\left(\cos\frac{\pi + 2k\pi}{3} + i\sin\frac{\pi + 2k\pi}{3}\right), \quad k = 0, 1, 2$$
- $k=0$: $2(\cos\frac{\pi}{3} + i\sin\frac{\pi}{3}) = 2\left(\frac{1}{2} + i\frac{\sqrt{3}}{2}\right) = 1 + i\sqrt{3}$
- $k=1$: $2(\cos\pi + i\sin\pi) = -2$
- $k=2$: $2(\cos\frac{5\pi}{3} + i\sin\frac{5\pi}{3}) = 1 - i\sqrt{3}$`,
      },
      {
        title: 'Example 2 · Deriving $\\sin(3\\theta)$ from De Moivre’s Theorem',
        problem: String.raw`Use De Moivre's Theorem to express $\sin(3\theta)$ strictly in terms of $\sin\theta$.`,
        solution: String.raw`Expand $(\cos\theta + i\sin\theta)^3$:
$$(\cos\theta + i\sin\theta)^3 = \cos^3\theta + 3i\cos^2\theta\sin\theta - 3\cos\theta\sin^2\theta - i\sin^3\theta$$
By De Moivre's Theorem, this equals $\cos(3\theta) + i\sin(3\theta)$. Equating imaginary parts:
$$\sin(3\theta) = 3\cos^2\theta\sin\theta - \sin^3\theta = 3(1 - \sin^2\theta)\sin\theta - \sin^3\theta = 3\sin\theta - 4\sin^3\theta$$`,
      },
    ],
    quickCheck: {
      question: String.raw`Express $z = 1 - i$ in polar form $r(\cos\theta + i\sin\theta)$ and compute $z^4$.`,
      answer: String.raw`$r = \sqrt{1^2 + (-1)^2} = \sqrt{2}$, $\theta = -\frac{\pi}{4}$ (4th quadrant). Thus $z^4 = (\sqrt{2})^4(\cos(-\pi) + i\sin(-\pi)) = 4(-1 + 0i) = -4$.`,
    },
    nigerianContext:
      'Phasor impedance $Z = R + jX$ in Nigerian Electrical Engineering (EEE 312) directly uses complex polar algebra and De Moivre angles.',
  },

  'MTH 111::3': {
    summary:
      'Circular trigonometric functions, Pythagorean identities, addition rules, and the Law of Sines govern periodic phenomena and triangle geometry.',
    coreTeaching: String.raw`### 4. Trigonometric Identities, Circular Functions & Sine Rules
On the unit circle of radius $1$, an angle $\theta$ (in radians, where $180^\circ = \pi\text{ rad}$) defines $\sin\theta = y$ and $\cos\theta = x$.

Essential identities for MOUAU MTH 111:
- **Pythagorean:** $\sin^2\theta + \cos^2\theta = 1$, $\quad 1 + \tan^2\theta = \sec^2\theta$
- **Sine Addition & Subtraction:** $\sin(A \pm B) = \sin A \cos B \pm \cos A \sin B$
- **Double Angle:** $\sin(2A) = 2\sin A\cos A$
- **Sum-to-Product:** $\sin A + \sin B = 2\sin\left(\frac{A+B}{2}\right)\cos\left(\frac{A-B}{2}\right)$
- **Law of Sines (any triangle $ABC$):** $\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$`,
    keyFormulasOrRules: [
      String.raw`$\sin(A \pm B) = \sin A\cos B \pm \cos A\sin B$`,
      String.raw`$\sin(2\theta) = 2\sin\theta\cos\theta = \frac{2\tan\theta}{1+\tan^2\theta}$`,
      String.raw`Law of Sines: $\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}$`,
      String.raw`Harmonic R-Formula: $a\sin\theta + b\cos\theta = R\sin(\theta + \alpha)$ where $R = \sqrt{a^2+b^2}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Solving a Trigonometric Equation with Double-Angle Sine',
        problem: String.raw`Solve $2\sin(2\theta) - \cos\theta = 0$ for $0^\circ \le \theta \le 360^\circ$.`,
        solution: String.raw`Substitute $\sin(2\theta) = 2\sin\theta\cos\theta$:
$$4\sin\theta\cos\theta - \cos\theta = 0 \implies \cos\theta(4\sin\theta - 1) = 0$$
Case 1: $\cos\theta = 0 \implies \theta = 90^\circ, 270^\circ$.
Case 2: $\sin\theta = \frac{1}{4} = 0.25 \implies \theta_1 = \arcsin(0.25) \approx 14.48^\circ$, and in Quadrant II $\theta_2 = 180^\circ - 14.48^\circ = 165.52^\circ$.
Complete solution set: $\{14.48^\circ, 90^\circ, 165.52^\circ, 270^\circ\}$.`,
      },
      {
        title: 'Example 2 · Land Surveying Triangle Using the Law of Sines',
        problem: String.raw`A surveyor at MOUAU Umudike measures baseline $AB = 120\text{ m}$ along a research plot. Angle $\angle CAB = 48^\circ$ and $\angle CBA = 67^\circ$ to marker $C$. Calculate distance $AC$.`,
        solution: String.raw`First find the third angle at $C$:
$$C = 180^\circ - (48^\circ + 67^\circ) = 65^\circ$$
Apply the Law of Sines ($\frac{AC}{\sin B} = \frac{AB}{\sin C}$):
$$AC = \frac{120 \times \sin 67^\circ}{\sin 65^\circ} = \frac{120 \times 0.9205}{0.9063} \approx 121.88\text{ m}$$`,
      },
    ],
    quickCheck: {
      question: String.raw`Find the exact value of $\sin(75^\circ)$ without a calculator using $\sin(45^\circ + 30^\circ)$.`,
      answer: String.raw`$\sin(45^\circ + 30^\circ) = \sin 45^\circ\cos 30^\circ + \cos 45^\circ\sin 30^\circ = \frac{\sqrt{2}}{2}\cdot\frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2}\cdot\frac{1}{2} = \frac{\sqrt{6}+\sqrt{2}}{4}$.`,
    },
    nigerianContext:
      'Used directly in surveying MOUAU experimental farm plots, solar panel tilt angles in Abia State, and AC power waveforms.',
  },

  'MTH 211::3': {
    summary:
      'Second-order linear differential equations produce exponential, polynomial, or oscillatory sine/cosine solutions depending on the characteristic roots.',
    coreTeaching: String.raw`### 4. Second-Order Linear ODEs & Sinusoidal Oscillations
Consider $ay'' + by' + cy = g(x)$ with constant coefficients. The auxiliary (characteristic) equation $ar^2 + br + c = 0$ yields three cases for the homogeneous solution $y_h(x)$:
1. **Real distinct roots $r_1 \ne r_2$:** $y_h = c_1 e^{r_1 x} + c_2 e^{r_2 x}$
2. **Repeated root $r_1 = r_2 = r$:** $y_h = (c_1 + c_2 x)e^{rx}$
3. **Complex conjugate roots $r = \alpha \pm i\beta$:** $y_h = e^{\alpha x}(c_1\cos\beta x + c_2\sin\beta x)$

For non-homogeneous forcing $g(x) = A\sin(\omega x)$ or $e^{kx}$, use the **Method of Undetermined Coefficients** ($y_p = C\cos\omega x + D\sin\omega x$, multiplying by $x$ if resonance occurs).`,
    keyFormulasOrRules: [
      String.raw`Complex roots $r = \alpha \pm i\beta \implies y_h = e^{\alpha x}(c_1\cos\beta x + c_2\sin\beta x)$`,
      String.raw`Natural Undamped Oscillation ($y'' + \omega_0^2 y = 0$): $y(t) = A\cos(\omega_0 t) + B\sin(\omega_0 t)$`,
      String.raw`Particular Trial for $\sin(\omega x)$: $y_p = C\cos(\omega x) + D\sin(\omega x)$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Complex Roots Producing Damped Sine Motion',
        problem: String.raw`Solve the IVP $y'' + 2y' + 5y = 0$ given $y(0) = 0$ and $y'(0) = 6$.`,
        solution: String.raw`Characteristic equation: $r^2 + 2r + 5 = 0 \implies r = \frac{-2 \pm \sqrt{4 - 20}}{2} = -1 \pm 2i$.
Thus $\alpha = -1, \beta = 2$, so:
$$y(t) = e^{-t}(c_1\cos 2t + c_2\sin 2t)$$
Using $y(0) = 0 \implies c_1 = 0$, leaving $y(t) = c_2 e^{-t}\sin 2t$.
Differentiate: $y'(t) = c_2 e^{-t}(2\cos 2t - \sin 2t)$. At $t=0$: $y'(0) = 2c_2 = 6 \implies c_2 = 3$.
Final solution: $y(t) = 3e^{-t}\sin(2t)$.`,
      },
      {
        title: 'Example 2 · Sinusoidal Forcing & Undetermined Coefficients',
        problem: String.raw`Find a particular solution $y_p(x)$ for $y'' + 4y = 10\sin(3x)$.`,
        solution: String.raw`Homogeneous roots are $\pm 2i$ ($\sin 2x, \cos 2x$), so $3x$ is non-resonant. Try $y_p = C\cos(3x) + D\sin(3x)$:
$$y_p'' = -9C\cos(3x) - 9D\sin(3x)$$
Substitute into $y'' + 4y = 10\sin(3x)$:
$$(-5C)\cos(3x) + (-5D)\sin(3x) = 10\sin(3x)$$
Equating coefficients: $-5C = 0 \implies C = 0$, and $-5D = 10 \implies D = -2$.
Therefore, $y_p(x) = -2\sin(3x)$.`,
      },
    ],
    quickCheck: {
      question: String.raw`What trial form $y_p(x)$ should you choose for $y'' + 9y = 4\sin(3x)$?`,
      answer: String.raw`Since $\sin(3x)$ is already in the homogeneous solution ($r = \pm 3i$), resonance occurs! Multiply the sinusoidal trial by $x$: $y_p(x) = x(A\cos 3x + B\sin 3x)$.`,
    },
    nigerianContext:
      'Models vibration damping in tractor suspensions (ABE 312) and transient RLC responses in Nigerian 50 Hz power circuits (EEE 312).',
  },

  'PHY 111::0': {
    summary:
      'Kinematics resolves 2D displacement and projectile velocity into orthogonal components using sine and cosine.',
    coreTeaching: String.raw`### 1. Vectors, Kinematics & Projectile Motion
A vector $\vec{v}$ launched at magnitude $v_0$ and elevation angle $\theta$ resolves into:
$$v_{0x} = v_0\cos\theta \quad (\text{constant horizontal velocity}), \qquad v_{0y} = v_0\sin\theta \quad (\text{vertical, } a_y = -g)$$
Because horizontal and vertical motions are independent:
- **Height at time $t$:** $y(t) = y_0 + (v_0\sin\theta)t - \frac{1}{2}gt^2$
- **Time to peak:** $t_{\text{peak}} = \frac{v_0\sin\theta}{g}$
- **Level-ground Range:** $R = \frac{v_0^2\sin(2\theta)}{g}$ (maximized when $\sin(2\theta) = 1 \implies \theta = 45^\circ$).`,
    keyFormulasOrRules: [
      String.raw`Vertical launch component: $v_{0y} = v_0\sin\theta$`,
      String.raw`Maximum height (level): $H_{\max} = \frac{v_0^2\sin^2\theta}{2g}$`,
      String.raw`Horizontal Range (level): $R = \frac{v_0^2\sin(2\theta)}{g}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Irrigation Sprinkler Projectile Calculation',
        problem: String.raw`An agricultural rotary sprinkler at MOUAU research farm ejects water droplets at $v_0 = 20\text{ m/s}$ at an angle $\theta = 30^\circ$ above level ground ($g = 9.8\text{ m/s}^2$). Find the time of flight, maximum height, and horizontal range.`,
        solution: String.raw`1. **Initial vertical speed:** $v_{0y} = v_0\sin 30^\circ = 20 \times 0.5 = 10\text{ m/s}$.
2. **Time of flight:** $T = \frac{2v_0\sin\theta}{g} = \frac{2 \times 10}{9.8} \approx 2.04\text{ s}$.
3. **Maximum height:** $H_{\max} = \frac{(v_0\sin 30^\circ)^2}{2g} = \frac{10^2}{2(9.8)} \approx 5.10\text{ m}$.
4. **Horizontal range:** $R = \frac{v_0^2\sin(60^\circ)}{g} = \frac{400 \times 0.8660}{9.8} \approx 35.35\text{ m}$.`,
      },
      {
        title: 'Example 2 · Vector Resultant Using Sine & Cosine Components',
        problem: String.raw`Two tug ropes pull a stalled farm trailer: $F_1 = 500\text{ N}$ due East ($0^\circ$) and $F_2 = 400\text{ N}$ at $53^\circ$ North of East ($\sin 53^\circ \approx 0.7986$, $\cos 53^\circ \approx 0.6018$). Find the resultant force magnitude and angle.`,
        solution: String.raw`- $R_x = 500 + 400\cos 53^\circ = 500 + 240.72 = 740.72\text{ N}$
- $R_y = 0 + 400\sin 53^\circ = 319.44\text{ N}$
- Magnitude: $R = \sqrt{740.72^2 + 319.44^2} \approx 806.67\text{ N}$
- Direction: $\phi = \arctan\left(\frac{319.44}{740.72}\right) \approx 23.3^\circ$ North of East.`,
      },
    ],
    quickCheck: {
      question: String.raw`At what two launch angles (complementing each other) does a projectile fired at fixed speed achieve the exact same level horizontal range?`,
      answer: String.raw`Any complementary pair $\theta$ and $90^\circ - \theta$ (e.g., $30^\circ$ and $60^\circ$) because $\sin(2(90^\circ-\theta)) = \sin(180^\circ - 2\theta) = \sin(2\theta)$.`,
    },
    nigerianContext:
      'Directly governs nozzle trajectory design in dry-season sprinkler irrigation systems and engineering dynamics.',
  },

  'PHY 111::1': {
    summary:
      'Newton’s Second Law on inclined planes splits weight into parallel ($mg\sin\theta$) and normal ($mg\cos\theta$) components.',
    coreTeaching: String.raw`### 2. Newton's Laws, Inclined Planes & Work-Energy
On a ramp inclined at angle $\theta$ to the horizontal, resolve gravitational weight $W = mg$ along axes parallel and perpendicular to the slope:
- **Down-slope gravity pull:** $W_\parallel = mg\sin\theta$
- **Normal reaction (no other vertical force):** $N = mg\cos\theta$
- **Kinetic friction opposing motion:** $f_k = \mu_k N = \mu_k mg\cos\theta$
- **Work done by force $F$ over displacement $d$:** $W = Fd\cos\phi = \Delta K$.`,
    keyFormulasOrRules: [
      String.raw`Net acceleration down rough incline: $a = g(\sin\theta - \mu_k\cos\theta)$`,
      String.raw`Minimum static tilt angle to slip: $\tan\theta_c = \mu_s$`,
      String.raw`Work-Energy Theorem: $W_{\text{net}} = \frac{1}{2}mv_f^2 - \frac{1}{2}mv_i^2$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Cassava Crate Sliding Up an Inclined Loading Ramp',
        problem: String.raw`A $40\text{ kg}$ crate of cassava bags is pulled $5\text{ m}$ up a $30^\circ$ concrete ramp ($\mu_k = 0.25$, $g = 9.8\text{ m/s}^2$) at constant speed. Calculate the required pulling force parallel to the ramp.`,
        solution: String.raw`1. Weight component down the ramp: $mg\sin 30^\circ = 40 \times 9.8 \times 0.5 = 196\text{ N}$.
2. Normal force: $N = mg\cos 30^\circ = 40 \times 9.8 \times 0.8660 = 339.47\text{ N}$.
3. Friction force opposing upward motion: $f_k = \mu_k N = 0.25 \times 339.47 = 84.87\text{ N}$.
4. At constant speed ($a = 0$): $F_{\text{pull}} = mg\sin 30^\circ + f_k = 196 + 84.87 = 280.87\text{ N}$.`,
      },
      {
        title: 'Example 2 · Free Descent Acceleration Down a Smooth Chute',
        problem: String.raw`Find the speed of a $12\text{ kg}$ grain sack after sliding $4.0\text{ m}$ from rest down a frictionless $37^\circ$ mill chute ($\sin 37^\circ = 0.6018$).`,
        solution: String.raw`Acceleration down slope: $a = g\sin 37^\circ = 9.8 \times 0.6018 = 5.898\text{ m/s}^2$.
Using $v^2 = u^2 + 2as$:
$$v = \sqrt{0 + 2(5.898)(4.0)} = \sqrt{47.18} \approx 6.87\text{ m/s}$$`,
      },
    ],
    quickCheck: {
      question: String.raw`Why is it easier to push a wheelbarrow on level ground than up a $20^\circ$ slope?`,
      answer: String.raw`On a $20^\circ$ slope you must overcome the extra backward gravitational component $mg\sin 20^\circ \approx 0.342\,mg$ in addition to rolling friction.`,
    },
    nigerianContext:
      'Applied in grain-mill gravity chutes, farm trailer ramps, and conveyor incline limits.',
  },

  'EEE 312::1': {
    summary:
      'Sinusoidal AC voltages and currents are represented by phasors $V\angle\phi$, where series/parallel RLC resonance cancels reactive impedance.',
    coreTeaching: String.raw`### 2. AC Waveforms, Resonance & Complex Power Triangle
A sinusoidal alternating voltage $v(t) = V_m\sin(\omega t + \theta_v)$ has RMS value $V_{\text{rms}} = \frac{V_m}{\sqrt{2}}$ and angular frequency $\omega = 2\pi f$.

In an AC circuit with impedance $Z = R + j(X_L - X_C)$:
- **Series Resonance ($\omega_0$):** $X_L = X_C \implies \omega_0 = \frac{1}{\sqrt{LC}}$, impedance reaches minimum $Z = R$, and power factor $= 1$.
- **Complex Power ($S = P + jQ$):**
  - Active Power: $P = V_{\text{rms}} I_{\text{rms}} \cos\phi\text{ (W)}$
  - Reactive Power: $Q = V_{\text{rms}} I_{\text{rms}} \sin\phi\text{ (VAR)}$
  - Apparent Power: $|S| = \sqrt{P^2 + Q^2}\text{ (VA)}$`,
    keyFormulasOrRules: [
      String.raw`Instantaneous Sine AC: $v(t) = V_m\sin(2\pi f t + \phi)$`,
      String.raw`RMS Value: $V_{\text{rms}} = \frac{V_m}{\sqrt{2}} \approx 0.7071\,V_m$`,
      String.raw`Reactive Power: $Q = VI\sin\phi$, $\quad$ Active Power: $P = VI\cos\phi$`,
      String.raw`Resonant Frequency: $f_0 = \frac{1}{2\pi\sqrt{LC}}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Instantaneous 50 Hz Nigerian Grid Sine Waveform',
        problem: String.raw`Nigeria's grid delivers $230\text{ V}_{\text{rms}}$ at $50\text{ Hz}$. Write the sinusoidal time-domain equation $v(t)$ assuming zero phase shift, and find $v(t)$ at $t = 2.5\text{ ms}$.`,
        solution: String.raw`1. Peak amplitude: $V_m = 230\sqrt{2} \approx 325.27\text{ V}$.
2. Angular frequency: $\omega = 2\pi(50) = 100\pi \approx 314.16\text{ rad/s}$.
3. Waveform equation: $v(t) = 325.27\sin(100\pi t)\text{ V}$.
4. At $t = 0.0025\text{ s}$: $100\pi(0.0025) = \frac{\pi}{4}\text{ rad}$ ($45^\circ$), so:
   $$v(0.0025) = 325.27\sin\left(\frac{\pi}{4}\right) = 325.27 \times 0.7071 = 230.0\text{ V}$$`,
      },
      {
        title: 'Example 2 · Complex Power Triangle ($P$ and $Q$ via $\\cos\\phi$ and $\\sin\\phi$)',
        problem: String.raw`An inductive workshop motor draws $15\text{ A}$ from a $230\text{ V}$ AC supply at power factor $0.8$ lagging ($\cos\phi = 0.8$). Find apparent power $S$, active power $P$, and reactive power $Q$.`,
        solution: String.raw`- Since $\cos\phi = 0.8$ lagging, $\sin\phi = \sqrt{1 - 0.8^2} = 0.6$ ($\phi = 36.87^\circ$).
- Apparent power: $|S| = V I = 230 \times 15 = 3450\text{ VA} = 3.45\text{ kVA}$.
- Active power: $P = S\cos\phi = 3450 \times 0.8 = 2760\text{ W} = 2.76\text{ kW}$.
- Reactive power: $Q = S\sin\phi = 3450 \times 0.6 = 2070\text{ VAR} = 2.07\text{ kVAR}$.`,
      },
    ],
    quickCheck: {
      question: String.raw`A series RLC circuit has $R = 10\,\Omega$, $L = 25\text{ mH}$, and $C = 100\,\mu\text{F}$. What is its resonant frequency $f_0$?`,
      answer: String.raw`$f_0 = \frac{1}{2\pi\sqrt{0.025 \times 100\times 10^{-6}}} = \frac{1}{2\pi\sqrt{2.5\times 10^{-6}}} \approx \frac{1}{2\pi(0.001581)} \approx 100.66\text{ Hz}$.`,
    },
    nigerianContext:
      'Essential for sizing EEDC/DISCO distribution transformers, agro-mill motors, and power-factor capacitor banks at 50 Hz.',
  },

  'CVE 314::3': {
    summary:
      'Pin-jointed trusses carry axial tension or compression resolved geometrically via sine and cosine joint equilibrium.',
    coreTeaching: String.raw`### 4. Statically Determinate Trusses & Influence Lines
A statically determinate plane truss satisfies $m + r = 2j$ ($m$ members, $r$ support reactions, $j$ joints). At any joint, two-force members resolve into:
$$\sum F_x = 0, \qquad \sum F_y = 0$$
For a diagonal member inclined at angle $\theta$ carrying axial force $F$:
- Horizontal component $= F\cos\theta$
- Vertical component $= F\sin\theta$
The **Method of Joints** walks joint-by-joint (starting where $\le 2$ unknowns meet), while the **Method of Sections** cuts up to 3 members to isolate interior chord forces via moments.`,
    keyFormulasOrRules: [
      String.raw`Determinacy check: $m = 2j - 3$ (for 3 support reactions)`,
      String.raw`Vertical equilibrium at joint: $\sum F_y = F\sin\theta + P_y = 0$`,
      String.raw`Horizontal equilibrium at joint: $\sum F_x = F\cos\theta + P_x = 0$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Diagonal Roof Truss Force Using Sine Equilibrium',
        problem: String.raw`At left pin support $A$ of a symmetrical poultry-house roof truss, the upward vertical reaction is $R_{Ay} = 18\text{ kN}$. Diagonal rafter $AB$ slopes upward at $\theta = 30^\circ$ from horizontal, and bottom chord $AC$ is horizontal. Find forces $F_{AB}$ and $F_{AC}$.`,
        solution: String.raw`1. Apply $\sum F_y = 0$ at joint $A$:
   $$R_{Ay} + F_{AB}\sin 30^\circ = 0 \implies 18 + 0.5\,F_{AB} = 0 \implies F_{AB} = -36\text{ kN (Compression)}$$
2. Apply $\sum F_x = 0$ at joint $A$:
   $$F_{AC} + F_{AB}\cos 30^\circ = 0 \implies F_{AC} = -(-36)(0.8660) = +31.18\text{ kN (Tension)}$$`,
      },
      {
        title: 'Example 2 · Checking Zero-Force Members Before Calculation',
        problem: String.raw`Joint $D$ connects two collinear horizontal bottom-chord members $AD$ and $DE$ plus one vertical hanger $BD$ with no external load at $D$. What is the force in $BD$?`,
        solution: String.raw`Resolving forces perpendicular to the horizontal chord ($\sum F_y = 0$): $F_{BD}\sin 90^\circ = 0 \implies F_{BD} = 0$. Thus $BD$ is a zero-force member under that loading case.`,
      },
    ],
    quickCheck: {
      question: String.raw`Does a truss with $j = 6$ joints and $r = 3$ reactions satisfy determinacy if it has $m = 9$ members?`,
      answer: String.raw`Yes: $m + r = 9 + 3 = 12$ and $2j = 2(6) = 12$, so $m + r = 2j$ (statically determinate provided geometry is stable).`,
    },
    nigerianContext:
      'Long-span steel roof trusses for MOUAU lecture theatres, warehouses, and livestock pens depend on accurate joint sine/cosine analysis.',
  },

  'CSC 301::0': {
    summary:
      'Asymptotic analysis classifies algorithm scaling cleanly using Big-$O$, $\\Omega$, $\\Theta$, and recurrence relations.',
    coreTeaching: String.raw`### 1. Asymptotic Complexity & Recurrence Relations
We measure running time $T(n)$ independent of CPU clock speed by counting dominant operations as input size $n \to \infty$:
- **$O(g(n))$ (Upper bound):** $T(n) \le c\,g(n)$ for $n \ge n_0$.
- **$\Omega(g(n))$ (Lower bound):** $T(n) \ge c\,g(n)$ for $n \ge n_0$.
- **$\Theta(g(n))$ (Tight bound):** $T(n)$ is both $O(g(n))$ and $\Omega(g(n))$.

For divide-and-conquer recurrences $T(n) = aT(n/b) + f(n)$, the **Master Theorem** compares $f(n)$ with $n^{\log_b a}$.`,
    keyFormulasOrRules: [
      String.raw`Order hierarchy: $O(1) < O(\log n) < O(n) < O(n\log n) < O(n^2) < O(2^n)$`,
      String.raw`Merge Sort recurrence: $T(n) = 2T(n/2) + \Theta(n) \implies \Theta(n\log n)$`,
      String.raw`Binary Search recurrence: $T(n) = T(n/2) + O(1) \implies O(\log n)$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Solving a Divide-and-Conquer Recurrence by Master Theorem',
        problem: String.raw`Determine the tight asymptotic bound $\Theta(\cdot)$ for $T(n) = 4T(n/2) + n$.`,
        solution: String.raw`Here $a = 4$, $b = 2$, $f(n) = n$. Compute critical exponent:
$$n^{\log_b a} = n^{\log_2 4} = n^2$$
Since $f(n) = n = O(n^{2 - 1})$ (Master Theorem Case 1), the leaf work dominates:
$$T(n) = \Theta(n^2)$$`,
      },
      {
        title: 'Example 2 · Complexity of Discrete Sine / Signal Sampling Matrix',
        problem: String.raw`A DSP routine computes $N$ frequency bins of a sinusoidal sensor signal using $y[k] = \sum_{n=0}^{N-1} x[n]\sin(2\pi k n / N)$ directly via nested loops, versus an FFT. Compare operation counts for $N = 1024$.`,
        solution: String.raw`- Direct nested loop computes $N$ terms for each of $N$ bins: $\Theta(N^2) = 1024^2 = 1,048,576$ sine evaluations/multiplies.
- Fast Fourier Transform (FFT) splits odd/even terms recursively ($T(N) = 2T(N/2) + O(N)$): $\Theta(N\log_2 N) = 1024 \times 10 = 10,240$ operations — over $100\times$ faster!`,
      },
    ],
    quickCheck: {
      question: String.raw`What is the Big-O time complexity of a loop with doubling step $i \leftarrow 2i$ for $1 \le i < n$?`,
      answer: String.raw`$O(\log n)$, because $i$ doubles ($1, 2, 4, \dots, 2^k < n$) so the loop executes $\lceil \log_2 n \rceil$ times.`,
    },
    nigerianContext:
      'Crucial for building responsive Nigerian university portals, grading engines, and low-latency fintech/telehealth services.',
  },

  'GST 111::1': {
    summary:
      'Grammatical concord requires the finite verb to match the true head noun of the subject in number and person, ignoring intervening phrases.',
    coreTeaching: String.raw`### 2. Grammatical Concord & Subject-Verb Agreement
In formal academic English, the **headword** of the noun phrase governs verb agreement:
1. **Intervening Prepositional Phrases:** Ignore modifiers like *with, as well as, together with, along with*:
   - *The Dean, together with the HODs, **is** (not are) inspecting the farm.*
2. **Indefinite Pronouns:** *Each, every, anyone, nobody, everyone, neither, either* take **singular** verbs:
   - *Each of the 12 colleges **submits** its academic calendar.*
3. **Proximity Rule ("either...or" / "neither...nor"):** The verb agrees with the **nearest** subject:
   - *Neither the lecturer nor the students **were** informed.*`,
    keyFormulasOrRules: [
      'Singular indefinite pronouns (each, every, everyone, neither) -> singular verb',
      'Collective nouns acting as one unit -> singular verb ("The Senate has approved...")',
      'A number of + plural noun -> plural verb; The number of + plural noun -> singular verb',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Diagnosing & Fixing Intervening Phrase Errors',
        problem: String.raw`Correct the subject-verb agreement errors in:
1. "A basket of freshly harvested yams are on the table."
2. "The number of engineering freshers have doubled."`,
        solution: String.raw`1. Head noun is singular **"basket"** (not *yams*): *"A basket of freshly harvested yams **is** on the table."*
2. **"The number of..."** refers to a single numerical count: *"The number of engineering freshers **has** doubled."*`,
      },
      {
        title: 'Example 2 · Proximity & Scientific Measurement Concord',
        problem: String.raw`Choose the right verb:
1. "Either the voltage sensor or the two sine-wave generators (is / are) faulty."
2. "Fifty milliliters of reagent (was / were) pipetted into the flask."`,
        solution: String.raw`1. With **either...or**, agree with the closer noun **"generators"** (plural): **are** faulty.
2. Measurements of time, money, or volume taken as a single quantity take a singular verb: **was** pipetted.`,
      },
    ],
    quickCheck: {
      question: String.raw`Select the correct verb: "Neither the chief agronomist nor his field assistant (has / have) arrived."`,
      answer: String.raw`**has**, because the closer subject ("his field assistant") is singular.`,
    },
    nigerianContext:
      'GST 111 is mandatory across all MOUAU colleges; concord errors are one of the highest-weighted deductions in Use of English CBT and essays.',
  },

  'AEC 211::1': {
    summary:
      'Agricultural production functions partition input response into Stages I, II, and III using Total, Average, and Marginal Physical Product.',
    coreTeaching: String.raw`### 2. Production Functions: TPP, APP, MPP & Stages of Production
Given a variable input $X$ (e.g., bags of NPK fertilizer) producing output $Y = f(X)$ (maize yield in tons/ha):
- **Total Physical Product (TPP):** $Y = f(X)$
- **Average Physical Product (APP):** $\text{APP} = \frac{Y}{X}$
- **Marginal Physical Product (MPP):** $\text{MPP} = \frac{dY}{dX}$

**Three Stages of Production:**
- **Stage I ($0 \le X \le X_{\text{APP max}}$):** $\text{MPP} > \text{APP}$; irrational because increasing input still raises average yield per bag.
- **Stage II ($X_{\text{APP max}} \le X \le X_{\text{TPP max}}$):** $0 \le \text{MPP} \le \text{APP}$; the **rational economic zone** where profit maximization occurs at $\text{MPP} \cdot P_Y = P_X$.
- **Stage III ($\text{MPP} < 0$):** Excess fertilizer burns crops and lowers total yield; strictly irrational.`,
    keyFormulasOrRules: [
      String.raw`$\text{APP} = \frac{Y}{X}$, $\quad \text{MPP} = \frac{dY}{dX}$`,
      String.raw`Boundary of Stage I / II: $\text{MPP} = \text{APP}$ (where $\text{APP}$ peaks)`,
      String.raw`Boundary of Stage II / III: $\text{MPP} = 0$ (where $\text{TPP}$ peaks)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Finding Stage Boundaries for a Cubic Crop Response',
        problem: String.raw`Given $Y = 12X + 6X^2 - 0.5X^3$ (tons maize for $X$ bags fertilizer), find the fertilizer levels separating Stages I, II, and III.`,
        solution: String.raw`1. $\text{APP} = \frac{Y}{X} = 12 + 6X - 0.5X^2$.
2. $\text{MPP} = \frac{dY}{dX} = 12 + 12X - 1.5X^2$.
3. **Stage I / II boundary ($\text{APP}$ max, $\frac{d(\text{APP})}{dX} = 0$):** $6 - X = 0 \implies X = 6\text{ bags}$.
4. **Stage II / III boundary ($\text{MPP} = 0$):** $12 + 12X - 1.5X^2 = 0 \implies X^2 - 8X - 8 = 0 \implies X = \frac{8 + \sqrt{64+32}}{2} \approx 8.90\text{ bags}$.
Rational production (Stage II) lies between $6$ and $8.90$ bags/ha.`,
      },
      {
        title: 'Example 2 · Seasonal Agricultural Price Cycle Modeled as a Sine Wave',
        problem: String.raw`The farmgate price of garri in Abia State varies seasonally by $P(t) = 32{,}000 + 8{,}000\sin\left(\frac{2\pi t}{12}\right)$ Naira/bag, where $t$ is month ($t=0$ in January). Find the price at $t = 3$ (April) and $t = 9$ (October).`,
        solution: String.raw`- At $t = 3$: $\frac{2\pi(3)}{12} = \frac{\pi}{2} \implies \sin(\pi/2) = +1$, so $P(3) = 32{,}000 + 8{,}000 = \text{₦}40{,}000/\text{bag}$ (lean-season peak).
- At $t = 9$: $\frac{2\pi(9)}{12} = \frac{3\pi}{2} \implies \sin(3\pi/2) = -1$, so $P(9) = 32{,}000 - 8{,}000 = \text{₦}24{,}000/\text{bag}$ (harvest trough).`,
      },
    ],
    quickCheck: {
      question: String.raw`If maize sells at ₦50,000/ton and fertilizer costs ₦25,000/bag, what value of $\text{MPP}$ maximizes farm profit?`,
      answer: String.raw`Set Value of Marginal Product equal to input price: $\text{MPP} \times 50{,}000 = 25{,}000 \implies \text{MPP} = 0.5\text{ tons/bag}$.`,
    },
    nigerianContext:
      'Directly guides smallholder fertilizer allocation and seasonal cassava/garri storage timing in South-East Nigeria.',
  },

  'IGB 111::0': {
    summary:
      'Explores the three traditions of Igbo origins, the five core South-East Igbo states, Igbo neighbors, and traditional crafts/occupations (Akaọrụ Ndị Igbo).',
    coreTeaching: String.raw`### 1. Mmalite Ndị Igbo, Steeti Ala Igbo na Akaọrụ Ndị Igbo
1. **Ụkpụrụ Mmalite Ndị Igbo (Origins):**
   - **Mmalite n'ala Igbo n'onwe ya (Epum ọkpụ / Nri–Ọka):** Kwenyere na ndị Igbo ebiela n'ala Igbo kemgbe ụwa, nke ihe mgbe ochie e gwutara n'Igbo-Ukwu (9th century AD) gosiri.
   - **Mmalite sitere n'ọwụwa anyanwụ (Izrel/Eastern migration):** Njikọ omenala dị n'etiti ndị Igbo na ndị Hibru ochie.
   - **Mmalite sitere n'Ijipt maọbụ Bini:** Nchigharị site na ndagwurugwu Naịl maọbụ Alaeze Bini.
2. **Steeti Ise Mebere Ala Igbo:** **Abịa, Anambara, Ebonyi, Enugwu,** na **Imo** *(a na-ahụkwa ndị Igbo na Delta na Rivers)*.
3. **Agbataobi Ndị Igbo:** Igala/Idoma (Ugwu), Ibibio/Efik (Ọwụwa Anyanwụ), Ijaw/Ogoni (Ndịda), na Bini/Edo (Ọdịda Anyanwụ).
4. **1.5 Akaọrụ Ndị Igbo (Traditional Trades & Skills):**
   - *Ahịa* (Trading), *Ịkpụ Ụzụ* (Blacksmithing), *Ọrụ Ugbo/Ubi* (Farming), *Ọrụ Ịrụ Ụlọ* (Mason/Bricklaying), *Ịgba Ọkpụkpụ* (Orthopedic/Bone Setting), *Ịkpụ Ụrọ* (Pottery), *Ịkụ azụ* (Fishing), *Ịtụ Osisi* (Wood Carving), na *Ịkụ Ngwọ* (Palm Wine Tapping).`,
    keyFormulasOrRules: [
      'Steeti Ala Igbo: Abịa, Anambara, Ebonyi, Enugwu, Imo (South-East Nigeria)',
      'Epum ọkpụ: Ndị Igbo sitere n’ala Igbo n’onwe ya (Nri–Ọka–Ọlụ–Okigwe)',
      'Akaọrụ: Nka maọbụ ọrụaka a mụtara amụta na-eweta ego (Ahịa, Ịkpụ Ụzụ, Ọrụ Ugbo, Ịkpụ Ụrọ)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Ichekwa Akaọrụ Ndị Igbo na Uru Ha',
        problem: String.raw`Depụta akaọrụ anọ ndị Igbo ji mara onwe ha ma kọwaa uru abụọ ha bara n'obodo.`,
        solution: String.raw`1. **Ahịa** (Azụmahịa na nkesa ngwa ahịa), **Ịkpụ Ụzụ** (Ime ngwa ọrụ ugbo dị ka mma na ọgụ), **Ọrụ Ugbo** (Ịkọ ji, akpụ, ede na ọka), na **Ịkpụ Ụrọ** (Ime ite na efere ụrọ).
2. **Uru ha:** Ha na-enye ezinụlọ ego nri, na-ebelata enweghị ọrụ n'etiti ndị ntorobịa.`,
      },
    ],
    quickCheck: {
      question: String.raw`Gịnị ka ụkpụrụ nke epum ọkpụ banyere mmalite ndị Igbo kwenyere na ya?`,
      answer: String.raw`O kwenyere na ndị Igbo esighị ala ọzọ bịa, kama ha sitere n'ala Igbo n'onwe ha (karịsịa gburugburu Nri na Ọka).`,
    },
    nigerianContext:
      'Fundamental General Studies Igbo heritage module taught across Abia State and MOUAU Umudike.',
  },

  'IGB 111::1': {
    summary:
      'Covers the 1961 Ọnwụ Orthography (36 letters), the 8 Igbo vowels divided into light (ụdaume mfe) and heavy (ụdaume arọ) sets, and Vowel Harmony (Ndakọrịta Ụdaume).',
    coreTeaching: String.raw`### 2. Nsoro Edide Ọnwụ (1961), Ụdaume na Ndakọrịta Ụdaume
1. **Nsoro Edide Igbo (Onwu Orthography 1961):**
   - Otu wepụtara edide Igbo ugbua nọ n'okpuru **Dr. S. E. Ọnwụ** n'afọ **1961**.
   - **Mkpụrụedemede Igbo dị iri atọ na isii (36):** **Ụdaume 8** + **Mgbochiume 28**.
2. **Ụdaume Igbo Asatọ (8 Vowels) & Ndakọrịta Ụdaume (Vowel Harmony):**
   - **Ụdaume Mfe (Light / +ATR, 4):** **e, i, o, u**
   - **Ụdaume Arọ (Heavy / −ATR, 4):** **a, ị, ọ, ụ**
   - **Iwu Ndakọrịta Ụdaume:** Mkpụrụokwu Igbo dị mfe na-eji naanị ụdaume si n'otu otu (mfe na mfe, maọbụ arọ na arọ):
     - *Nke rubere isi (2.4.1):* **ite** (i+e), **oke** (o+e), **ube** (u+e), **mgbede** (e+e); **akụ** (a+ụ), **ọba** (ọ+a), **ụlọ** (ụ+ọ), **ọnya** (ọ+a), **akịdị** (a+ị+ị).
     - *Nke nupuru isi (2.4.2):* **akupe**, **agidi**, **ụdaume**, **suya**, **omenụkọ**, **chidịebere** (okwu mgbazinye maọbụ mkpụrụokwu gbagwojuru anya).`,
    keyFormulasOrRules: [
      'Ọnwụ Orthography (1961): 36 letters = 8 Vowels (Ụdaume) + 28 Consonants (Mgbochiume)',
      'Ụdaume Mfe (Light): e, i, o, u   |   Ụdaume Arọ (Heavy): a, ị, ọ, ụ',
      'Ndakọrịta Ụdaume: Okwu Igbo kwesịrị ịgbaso otu otu ụdaume (e.g., ite, ụlọ)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Ikewa Okwu N’iwu Ndakọrịta Ụdaume',
        problem: String.raw`Kewaa okwu ndị a n'ime ndị rubere isi na ndị nupuru isi n'iwu ndakọrịta ụdaume: *ube, akupe, ụlọ, agidi, mgbede, ụdaume*.`,
        solution: String.raw`- **Ndị rubere isi:** *ube* (u, e = mfe), *ụlọ* (ụ, ọ = arọ), *mgbede* (e, e = mfe).
- **Ndị nupuru isi:** *akupe* (a = arọ; u, e = mfe), *agidi* (a = arọ; i = mfe), *ụdaume* (ụ, a = arọ; u, e = mfe).`,
      },
    ],
    quickCheck: {
      question: String.raw`Depụta ụdaume mfe na ụdaume arọ n'ezi usoro.`,
      answer: String.raw`**Ụdaume mfe:** e, i, o, u.  **Ụdaume arọ:** a, ị, ọ, ụ.`,
    },
    nigerianContext:
      'Essential for accurate Igbo spelling, diacritics (ntụpọ n’okpuru ị, ọ, ụ, ñ), and GST/IGB 100-level exams.',
  },

  'IGB 111::2': {
    summary:
      'Classifies all 28 Igbo consonants (Mgbochiume) into 19 single consonants (nge) and 9 digraphs (mkpị), plus the two syllabic nasals (Myiriụdaume: M and N).',
    coreTeaching: String.raw`### 3. Mgbochiume (28) na Myiriụdaume (M na N)
1. **Mgbochiume (Consonants — 28):** Ha anaghị akwụrụ onwe ha ma ha enweghị ụdaume (ha nwere mgbochi ikuku mgbe a na-akpọpụta ha):
   - **2.5.1 Mgbochiume Nge (Single Consonants — 19):**
     **b, d, f, g, h, j, k, l, m, n, ñ, p, r, s, t, v, w, y, z**
   - **2.5.2 Mgbochiume Mkpị (Digraphs / Double-Letter Consonants — 9):**
     **ch, gb, gh, gw, kp, kw, nw, ny, sh**
2. **2.6 Myiriụdaume (Syllabic Nasals — 2):**
   - Ha bụ mkpụrụedemede ndị na-arụ ọrụ dị ka ụdaume (ha na-ebu akara ụdaolu ma na-emepụta nkeji okwu) mgbe ụfọdụ, ma dị ka mgbochiume mgbe ha na ụdaume anọkọta:
   - Ha bụ **M** na **N**.
   - *Ọmụmaatụ:* **m**miri, **m**manụ, **m**manya, **m**mụọ, **n**na, **n**ne, **n**nu, **n**nụnụ.`,
    keyFormulasOrRules: [
      'Mgbochiume Igbo dị 28 = Mgbochiume Nge (19) + Mgbochiume Mkpị (9)',
      'Mgbochiume Mkpị (9): ch, gb, gh, gw, kp, kw, nw, ny, sh',
      'Myiriụdaume (2): M na N (na-esokarị mgbochiume n’ihu okwu dị ka mmiri, nne)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Ịmata Myiriụdaume n’Okwu Igbo',
        problem: String.raw`Kọwaa ihe mere *m* mbụ n'okwu *mmiri* ji bụrụ myiriụdaume ebe *m* nke abụọ bụ mgbochiume.`,
        solution: String.raw`N'okwu **m-mi-ri**, *m* nke mbụ na-esote mgbochiume (*m*), na-ebu ụdaolu nke ya, na-emepụtakwa otu nkeji okwu (**myiriụdaume**). *m* nke abụọ na-esote ụdaume *i* (**mgbochiume**).`,
      },
    ],
    quickCheck: {
      question: String.raw`Mgbochiume nge dị ole n'ọnụọgụgụ, ndị nke mkpị dị ole?`,
      answer: String.raw`Mgbochiume nge dị **iri na itoolu (19)**, ebe ndị nke mkpị dị **itoolu (9)**.`,
    },
    nigerianContext:
      'Directly mirrors Section 2.5 and 2.6 of the standard MOUAU/Nigerian university Igbo textbook.',
  },

  'IGB 111::3': {
    summary:
      'Distinguishes regional Igbo dialects (Olumba) from Standard Igbo (Igbo Izugbe), alongside staple Igbo foods and cultural hospitality.',
    coreTeaching: String.raw`### 4. Igbo Izugbe, Olumba na Omenala Nri Ndị Igbo
1. **Olumba vs. Igbo Izugbe:**
   - **Olumba:** Olu dị iche iche a na-asụgasị na mpaghara ala Igbo niile (dị ka Ọnịcha, Owere, Ngwa, Umuahia, Nsụka, Abakaliki).
   - **Igbo Izugbe:** Olu Igbo nke onye Igbo ọbụla ga-aghọta, nụ maọbụ gụọ (Standard Igbo used in schools, textbooks, radio, and examinations).
2. **Nri, Mkpụrụosisi na Ofe Ndị Igbo:**
   - **Ụdị Nri:** Ji (Yam), Akpụ/Fufu (Cassava), Ede (Cocoyam), Ọka (Maize), Agwa (Beans), Achịcha, Ugba.
   - **Mkpụrụosisi:** Oroma, Ụbe, Udara, Unere, Ọjị, Aki bekee.
   - **Ofe Ndị Igbo:** Ofe Egwusi, Ofe Onugbu, Ofe Oha, Ofe Nsara, Ofe Owerri, Ofe Okwụrụ.`,
    keyFormulasOrRules: [
      'Olumba = Regional dialect variation across Igbo communities',
      'Igbo Izugbe = Unified Standard Igbo understood across all Igbo areas',
      'Omenala Ọjị: Ọjị Igbo (Kola nut), Ọjị ilu (Bitter kola), Mmịmị (Pepper kola)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Iji Igbo Izugbe Kọwaa Ihe Dị Iche n’Olumba',
        problem: String.raw`Gịnị mere e ji eji Igbo Izugbe ede akwụkwọ na ule mahadum kama olumba?`,
        solution: String.raw`Igbo Izugbe na-eme ka nwa akwụkwọ ọbụla si steeti maọbụ mpaghara ọbụla n'ala Igbo nwee ike ịgụ, dee ma ghọta otu ihe ahụ n'enweghị mgbagwoju anya olumba.`,
      },
    ],
    quickCheck: {
      question: String.raw`Gịnị ka a na-akpọ olu Igbo nke onye Igbo ọbụla ga-aghọta, nụ maọbụ gụọ?`,
      answer: String.raw`**Igbo Izugbe** (Standard Igbo).`,
    },
    nigerianContext:
      'Prepares MOUAU students in Umudike (Umuahia) to communicate and write exams in Standard Igbo.',
  },

  'MTH 112::0': {
    summary:
      'Solves general quadratic equations ax² + bx + c = 0 reliably using factorization, completing the square, and the quadratic formula.',
    coreTeaching: String.raw`### 1. Solving Quadratic Equations ($ax^2 + bx + c = 0$, $a \ne 0$)
Three standard methods solve any quadratic equation:
1. **Factorization:** Find two numbers $p, q$ such that $p \cdot q = a c$ and $p + q = b$, split the middle term $bx = px + qx$, and factor by grouping.
2. **Completing the Square:** Divide through by $a$, move $\frac{c}{a}$ to the RHS, add $\left(\frac{b}{2a}\right)^2$ to both sides, and write as $\left(x + \frac{b}{2a}\right)^2 = \frac{b^2 - 4ac}{4a^2}$.
3. **Quadratic Formula:**
   $$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$
   - If $\Delta = b^2 - 4ac > 0$: two distinct real roots (rational if $\Delta$ is a perfect square, surds otherwise).`,
    keyFormulasOrRules: [
      String.raw`Quadratic Formula: $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$`,
      String.raw`Completing the Square: $x^2 + px + q = 0 \implies \left(x + \frac{p}{2}\right)^2 = \left(\frac{p}{2}\right)^2 - q$`,
      String.raw`Factoring $ax^2+bx+c$: Split $b$ into $m+n$ where $mn = ac$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Factorization ($3x^2 + 25x - 18 = 0$)',
        problem: String.raw`Solve $3x^2 + 25x - 18 = 0$ by factorization.`,
        solution: String.raw`Product $ac = 3(-18) = -54$, sum $b = +25 \implies 27 \text{ and } -2$:
$$3x^2 + 27x - 2x - 18 = 0 \implies 3x(x+9) - 2(x+9) = 0 \implies (3x-2)(x+9) = 0$$
Hence $x = \frac{2}{3}$ or $x = -9$.`,
      },
      {
        title: 'Example 2 · Completing the Square ($x^2 - 6x + 7 = 0$)',
        problem: String.raw`Solve $x^2 - 6x + 7 = 0$ in exact surd form.`,
        solution: String.raw`$$x^2 - 6x = -7 \implies x^2 - 6x + 9 = -7 + 9 = 2 \implies (x - 3)^2 = 2$$
$$x = 3 \pm \sqrt{2}$$`,
      },
    ],
    quickCheck: {
      question: String.raw`Simplify $4x^2 + 48x + 132 = 0$ before completing the square, and find the roots.`,
      answer: String.raw`Divide by $4$: $x^2 + 12x + 33 = 0 \implies (x+6)^2 = 36 - 33 = 3 \implies x = -6 \pm \sqrt{3}$.`,
    },
    nigerianContext:
      'Matches 100-level MATHS 112 problem sets and continuous assessment tests at MOUAU.',
  },

  'MTH 112::1': {
    summary:
      'Uses the discriminant (b² - 4ac) to classify root types and Vieta symmetric functions (α + β, αβ) to construct new quadratic equations without solving for roots.',
    coreTeaching: String.raw`### 2. Nature of Roots, Discriminant & Symmetric Functions
For $ax^2 + bx + c = 0$ ($a \ne 0$) with discriminant $\Delta = b^2 - 4ac$:
- $\Delta > 0$: Two distinct real roots.
- $\Delta = 0$: Real and equal (repeated) roots.
- $\Delta < 0$: Two complex conjugate roots (no real intercepts).

If $\alpha$ and $\beta$ are the roots, Vieta's relations state:
$$\alpha + \beta = -\frac{b}{a}, \qquad \alpha\beta = \frac{c}{a}$$
Any new quadratic with roots $r_1, r_2$ is written as $x^2 - (r_1 + r_2)x + r_1 r_2 = 0$.`,
    keyFormulasOrRules: [
      String.raw`$\alpha^2 + \beta^2 = (\alpha + \beta)^2 - 2\alpha\beta$`,
      String.raw`$\alpha^3 + \beta^3 = (\alpha + \beta)^3 - 3\alpha\beta(\alpha + \beta)$`,
      String.raw`$\frac{1}{\alpha} + \frac{1}{\beta} = \frac{\alpha + \beta}{\alpha\beta}$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Finding Parameter k for Equal Roots',
        problem: String.raw`Find the values of $k$ for which $kx^2 + (k + 3)x + k = 0$ has real and equal roots.`,
        solution: String.raw`Set discriminant $\Delta = b^2 - 4ac = 0$:
$$(k + 3)^2 - 4(k)(k) = 0 \implies k^2 + 6k + 9 - 4k^2 = 0 \implies 3k^2 - 6k - 9 = 0$$
Divide by $3$: $k^2 - 2k - 3 = 0 \implies (k - 3)(k + 1) = 0 \implies k = 3 \text{ or } k = -1$.`,
      },
      {
        title: 'Example 2 · Equation with Squared Roots',
        problem: String.raw`If $\alpha, \beta$ are roots of $2x^2 - 5x + 1 = 0$, form the quadratic equation whose roots are $\alpha^2$ and $\beta^2$.`,
        solution: String.raw`Here $\alpha + \beta = \frac{5}{2}$ and $\alpha\beta = \frac{1}{2}$.
- Sum of new roots: $\alpha^2 + \beta^2 = \left(\frac{5}{2}\right)^2 - 2\left(\frac{1}{2}\right) = \frac{25}{4} - 1 = \frac{21}{4}$.
- Product of new roots: $\alpha^2\beta^2 = \left(\frac{1}{2}\right)^2 = \frac{1}{4}$.
Equation: $x^2 - \frac{21}{4}x + \frac{1}{4} = 0 \implies 4x^2 - 21x + 1 = 0$.`,
      },
    ],
    quickCheck: {
      question: String.raw`Determine the nature of roots of $3x^2 - 4x + 5 = 0$.`,
      answer: String.raw`$\Delta = (-4)^2 - 4(3)(5) = 16 - 60 = -44 < 0$, so the equation has **two complex conjugate roots**.`,
    },
    nigerianContext:
      'High-frequency objective and theory topic in MOUAU MTH 112 and engineering mathematics.',
  },

  'MTH 112::2': {
    summary:
      'Solves coupled linear-quadratic systems by substitution and determines solution intervals for quadratic and rational inequalities using sign charts.',
    coreTeaching: String.raw`### 3. Linear-Quadratic Systems & Inequalities
1. **Simultaneous Systems:** Isolate one variable from the linear equation (e.g., $y = mx + c$), substitute into the quadratic curve, solve for the intersecting coordinates, and back-substitute for both $(x, y)$ pairs.
2. **Quadratic Inequalities ($ax^2 + bx + c > 0$ or $< 0$, $a > 0$):**
   - Factorize to find critical points $\alpha < \beta$.
   - Outside roots ($x < \alpha$ or $x > \beta$): expression is positive ($> 0$).
   - Between roots ($\alpha < x < \beta$): expression is negative ($< 0$).`,
    keyFormulasOrRules: [
      String.raw`Tangent condition: substituting line into curve gives $\Delta = 0$ (one repeated point)`,
      String.raw`Never multiply an inequality by an unknown expression containing $x$ without checking its sign`,
      String.raw`Rational inequality $\frac{N(x)}{D(x)} \ge 0$: multiply by $D(x)^2 > 0$ ($D(x) \ne 0$) or use a sign table`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Intersection of a Line and a Circle',
        problem: String.raw`Solve simultaneously: $x + y = 7$ and $x^2 + y^2 = 25$.`,
        solution: String.raw`Substitute $y = 7 - x$ into $x^2 + y^2 = 25$:
$$x^2 + (7 - x)^2 = 25 \implies 2x^2 - 14x + 49 = 25 \implies x^2 - 7x + 12 = 0$$
$$(x - 3)(x - 4) = 0 \implies x = 3 \text{ (so } y = 4\text{) or } x = 4 \text{ (so } y = 3\text{)}$$
Solutions: $(3, 4)$ and $(4, 3)$.`,
      },
      {
        title: 'Example 2 · Quadratic Inequality Range',
        problem: String.raw`Find the range of values of $x$ satisfying $2x^2 - 5x - 3 \le 0$.`,
        solution: String.raw`Factorize: $(2x + 1)(x - 3) \le 0$. Critical roots are $x = -\frac{1}{2}$ and $x = 3$.
Since the parabola opens upward ($a = 2 > 0$), values $\le 0$ lie between the roots:
$$-\frac{1}{2} \le x \le 3$$`,
      },
    ],
    quickCheck: {
      question: String.raw`Solve the strict inequality $x^2 - 9 > 0$.`,
      answer: String.raw`$(x - 3)(x + 3) > 0 \implies x < -3 \text{ or } x > 3$.`,
    },
    nigerianContext:
      'Used directly in feasibility bounds, profit break-even intervals, and coordinate geometry at MOUAU.',
  },

  'MTH 112::3': {
    summary:
      'Applies the Remainder and Factor Theorems to factorize higher-degree polynomials and clears extraneous roots in radical and rational equations.',
    coreTeaching: String.raw`### 4. Polynomial Remainder Theorem & Rational Equations
1. **Remainder Theorem:** When a polynomial $P(x)$ is divided by $(x - a)$, the remainder is $P(a)$. When divided by $(bx - a)$, the remainder is $P(a/b)$.
2. **Factor Theorem:** $(x - a)$ is a factor of $P(x)$ if and only if $P(a) = 0$.
3. **Rational & Radical Equations:** Clear denominators or square both sides carefully, then **test every candidate root back in the original equation** to reject extraneous solutions that cause division by zero or sign mismatch.`,
    keyFormulasOrRules: [
      String.raw`Remainder upon dividing $P(x)$ by $(x - a)$: $R = P(a)$`,
      String.raw`Factor test: $P(a) = 0 \iff (x - a) \mid P(x)$`,
      String.raw`Always verify roots against domain restrictions (denominator $\ne 0$, even radicand $\ge 0$)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Factorizing a Cubic Polynomial',
        problem: String.raw`Given $P(x) = x^3 - 4x^2 + x + 6$, verify $(x + 1)$ is a factor and solve $P(x) = 0$.`,
        solution: String.raw`Test $x = -1$: $P(-1) = (-1)^3 - 4(-1)^2 + (-1) + 6 = -1 - 4 - 1 + 6 = 0$. Thus $(x + 1)$ is a factor.
Dividing $P(x)$ by $(x + 1)$ yields $x^2 - 5x + 6 = (x - 2)(x - 3)$.
Hence $P(x) = (x + 1)(x - 2)(x - 3) = 0 \implies x = -1, 2, 3$.`,
      },
      {
        title: 'Example 2 · Rational Equation Reducing to a Quadratic',
        problem: String.raw`Solve $\frac{3}{x - 1} + \frac{2}{x + 2} = 2$ ($x \ne 1, -2$).`,
        solution: String.raw`Multiply through by $(x - 1)(x + 2)$:
$$3(x + 2) + 2(x - 1) = 2(x^2 + x - 2) \implies 5x + 4 = 2x^2 + 2x - 4$$
$$2x^2 - 3x - 8 = 0 \implies x = \frac{3 \pm \sqrt{9 + 64}}{4} = \frac{3 \pm \sqrt{73}}{4}$$
Neither value equals $1$ or $-2$, so both are valid.`,
      },
    ],
    quickCheck: {
      question: String.raw`Find the remainder when $P(x) = 2x^3 - 5x + 4$ is divided by $(x - 2)$.`,
      answer: String.raw`$P(2) = 2(8) - 5(2) + 4 = 16 - 10 + 4 = 10$.`,
    },
    nigerianContext:
      'Builds algebraic fluency required for partial fractions, eigenvalues, and MTH 121 calculus.',
  },

  'PHY 111::2': {
    summary:
      'Applies conservation of linear momentum, impulse-momentum theorem, elastic vs. inelastic collisions, and rotational torque/angular momentum.',
    coreTeaching: String.raw`### 3. Linear Momentum, Collisions & Rotational Dynamics
1. **Linear Momentum & Impulse:** $\vec{p} = m\vec{v}$ ($\text{kg}\cdot\text{m/s}$). Impulse $\vec{J} = \vec{F}\Delta t = \Delta\vec{p}$.
2. **Conservation of Momentum:** If net external force is zero, $\sum m_i \vec{u}_i = \sum m_i \vec{v}_i$:
   - **Elastic collision:** Both momentum and kinetic energy are conserved; coefficient of restitution $e = 1$.
   - **Perfectly inelastic collision:** Bodies stick together with common velocity $v = \frac{m_1 u_1 + m_2 u_2}{m_1 + m_2}$ ($e = 0$).
3. **Rotational Analogues:** Torque $\tau = I\alpha = rF\sin\theta$, rotational kinetic energy $K_{\text{rot}} = \frac{1}{2}I\omega^2$, angular momentum $L = I\omega$.`,
    keyFormulasOrRules: [
      String.raw`Recoil / Momentum Conservation: $m_1 u_1 + m_2 u_2 = m_1 v_1 + m_2 v_2$`,
      String.raw`Impulse: $J = F\Delta t = m(v - u)$ ($\text{N}\cdot\text{s}$)`,
      String.raw`Torque & Moment of Inertia: $\tau = I\alpha$, $\quad I_{\text{solid disc}} = \frac{1}{2}MR^2$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Gun Recoil Speed (Exercises 4 No. 6 Style)',
        problem: String.raw`A revolver of mass $5\text{ kg}$ fires a bullet of mass $0.10\text{ kg}$ at $100\text{ m/s}$. Find the revolver's recoil speed.`,
        solution: String.raw`Initial total momentum is zero:
$$0 = m_b v_b + M_g v_g \implies 0.10(100) + 5\,v_g = 0 \implies v_g = -\frac{10}{5} = -2\text{ m/s}$$
The revolver recoils backward at **$2\text{ m/s}$**.`,
      },
      {
        title: 'Example 2 · Torque & Angular Acceleration of a Flywheel',
        problem: String.raw`A solid cylindrical flywheel ($M = 20\text{ kg}$, $R = 0.40\text{ m}$) experiences a tangential belt pull of $50\text{ N}$. Find its angular acceleration.`,
        solution: String.raw`Moment of inertia: $I = \frac{1}{2}MR^2 = \frac{1}{2}(20)(0.40)^2 = 1.60\text{ kg}\cdot\text{m}^2$.
Torque: $\tau = rF = 0.40 \times 50 = 20\text{ N}\cdot\text{m}$.
Angular acceleration: $\alpha = \frac{\tau}{I} = \frac{20}{1.60} = 12.5\text{ rad/s}^2$.`,
      },
    ],
    quickCheck: {
      question: String.raw`Which physical quantity is ALWAYS conserved in an isolated collision—kinetic energy or linear momentum?`,
      answer: String.raw`**Linear momentum** is always conserved in any isolated collision (kinetic energy is only conserved in elastic collisions).`,
    },
    nigerianContext:
      'Directly covers PHY 111 Exercises 4 problems on recoil, impulse, and rotating agricultural mill flywheels.',
  },

  'PHY 111::3': {
    summary:
      'Covers linear, area, and volume thermal expansion, calorimetry with latent heat phase changes, and the First Law of Thermodynamics.',
    coreTeaching: String.raw`### 4. Thermal Expansion, Calorimetry & First Law of Thermodynamics
1. **Thermal Expansion:** For temperature rise $\Delta T$:
   - Linear: $\Delta L = \alpha L_0 \Delta T$
   - Area: $\Delta A = \beta A_0 \Delta T$ ($\beta \approx 2\alpha$)
   - Volume: $\Delta V = \gamma V_0 \Delta T$ ($\gamma \approx 3\alpha$)
2. **Calorimetry & Phase Change:**
   - Sensible heat: $Q = mc\Delta T$
   - Latent heat (melting/vaporization at constant $T$): $Q = mL$
   - Method of mixtures: $\text{Heat lost} = \text{Heat gained}$ (in an insulated calorimeter).
3. **First Law of Thermodynamics:** $\Delta U = Q - W$, where $Q$ is heat added to the system and $W = \int P\,dV$ is work done by the system.`,
    keyFormulasOrRules: [
      String.raw`Thermal expansion coefficients: $\gamma \approx 3\alpha$, $\quad \beta \approx 2\alpha$`,
      String.raw`Heat transfer: $Q = mc\Delta T + mL$`,
      String.raw`First Law: $\Delta U = Q - W$ ($W = P\Delta V$ at constant pressure)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Calorimetry Mixing Copper and Water',
        problem: String.raw`A $0.20\text{ kg}$ copper block ($c_{\text{Cu}} = 390\text{ J/kg}\cdot\text{K}$) at $100^\circ\text{C}$ is dropped into $0.50\text{ kg}$ of water ($c_w = 4200\text{ J/kg}\cdot\text{K}$) at $20^\circ\text{C}$. Find the final equilibrium temperature $T_f$.`,
        solution: String.raw`Heat lost by copper $=$ Heat gained by water:
$$0.20(390)(100 - T_f) = 0.50(4200)(T_f - 20)$$
$$78(100 - T_f) = 2100(T_f - 20) \implies 7800 - 78T_f = 2100T_f - 42000$$
$$2178T_f = 49800 \implies T_f \approx 22.87^\circ\text{C}$$`,
      },
      {
        title: 'Example 2 · First Law During Isobaric Gas Expansion',
        problem: String.raw`A gas absorbs $850\text{ J}$ of heat while expanding from $2.0\text{ L}$ to $5.0\text{ L}$ at constant pressure $1.0\times 10^5\text{ Pa}$. Find the change in internal energy $\Delta U$.`,
        solution: String.raw`Work done by gas: $W = P\Delta V = (1.0\times 10^5)(5.0 - 2.0)\times 10^{-3} = 300\text{ J}$.
By the First Law: $\Delta U = Q - W = 850 - 300 = +550\text{ J}$.`,
      },
    ],
    quickCheck: {
      question: String.raw`If a steel bridge span ($L_0 = 40\text{ m}$, $\alpha = 1.2\times 10^{-5}\text{ K}^{-1}$) warms by $25\text{ K}$, how much does it expand?`,
      answer: String.raw`$\Delta L = \alpha L_0 \Delta T = (1.2\times 10^{-5})(40)(25) = 0.012\text{ m} = 12\text{ mm}$.`,
    },
    nigerianContext:
      'Explains expansion gaps on Nigerian highways/rail lines and thermal losses in steam/solar crop dryers.',
  },

  'GST 111::0': {
    summary:
      'Classifies the eight English parts of speech by syntactic function, distinguishes independent vs. subordinate clauses, and builds simple, compound, and complex sentences.',
    coreTeaching: String.raw`### 1. Parts of Speech, Clauses & Sentence Types
1. **Eight Parts of Speech:** Noun, Pronoun, Verb, Adjective, Adverb, Preposition, Conjunction, and Interjection. Function in context determines category (e.g., *water* as a noun vs. *to water* as a verb).
2. **Phrases vs. Clauses:**
   - **Phrase:** A group of words without both a subject and a finite verb (*in the library*).
   - **Independent (Main) Clause:** Expresses a complete thought and stands alone.
   - **Dependent (Subordinate) Clause:** Contains a subject and verb but begins with a subordinator (*although, because, which, if*) and cannot stand alone.
3. **Structural Sentence Types:**
   - **Simple:** 1 independent clause.
   - **Compound:** 2+ independent clauses joined by a coordinating conjunction (*FANBOYS: for, and, nor, but, or, yet, so*) or semicolon.
   - **Complex:** 1 independent clause + 1 or more dependent clauses.
   - **Compound-Complex:** 2+ independent clauses + 1+ dependent clauses.`,
    keyFormulasOrRules: [
      'Coordinating conjunctions (FANBOYS) join equal grammatical units into compound sentences',
      'Subordinating conjunctions (because, although, since, unless) create adverbial dependent clauses',
      'Avoid sentence fragments (subordinate clauses punctuated as full sentences) and comma splices',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Classifying Sentence Structure',
        problem: String.raw`Identify the structure of: "Although rainfall delayed the planting at Umudike, the soil moisture improved, and germination succeeded."`,
        solution: String.raw`- *"Although rainfall delayed the planting at Umudike"* = **1 dependent clause**.
- *"the soil moisture improved"* + *"germination succeeded"* (joined by *, and*) = **2 independent clauses**.
Therefore, this is a **Compound-Complex sentence**.`,
      },
      {
        title: 'Example 2 · Repairing a Comma Splice',
        problem: String.raw`Correct the comma splice: "The laboratory report was overdue, the student submitted it the next morning."`,
        solution: String.raw`Three valid corrections:
1. Semicolon: *"The laboratory report was overdue; the student submitted it the next morning."*
2. Coordinator: *"The laboratory report was overdue, so the student submitted it the next morning."*
3. Subordinator: *"Although the laboratory report was overdue, the student submitted it the next morning."*`,
      },
    ],
    quickCheck: {
      question: String.raw`What distinguishes a complex sentence from a compound sentence?`,
      answer: String.raw`A **compound** sentence joins two or more independent clauses of equal rank, whereas a **complex** sentence pairs one independent clause with at least one dependent (subordinate) clause.`,
    },
    nigerianContext:
      'Mandatory foundation for MOUAU GST 111 continuous assessment essays and error-identification CBT questions.',
  },

  'GST 111::2': {
    summary:
      'Constructs effective academic paragraphs anchored by a clear topic sentence, single-idea unity, logical development, and cohesive transitional devices.',
    coreTeaching: String.raw`### 3. Paragraph Structure, Unity & Coherence
An academic paragraph has three structural parts:
1. **Topic Sentence:** States the controlling idea of the paragraph (usually first).
2. **Supporting Sentences:** Develop the controlling idea using definitions, empirical data, causes/effects, or concrete examples.
3. **Concluding / Linking Sentence:** Summarizes the point or bridges smoothly to the next paragraph.

**Two Essential Qualities:**
- **Unity:** Every single sentence directly supports the controlling idea in the topic sentence—no irrelevant tangents.
- **Coherence:** Sentences flow smoothly through transitional markers (*moreover, consequently, in contrast, for instance*), pronoun reference, and repetition of key terms.`,
    keyFormulasOrRules: [
      'One paragraph = one central controlling idea (Unity)',
      'Order ideas logically: chronological, spatial, general-to-specific, or cause-and-effect',
      'Use contrast transitions (*however, nevertheless*) vs. addition (*furthermore, in addition*) accurately',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Detecting a Break in Paragraph Unity',
        problem: String.raw`Identify the off-topic sentence: "(1) Cassava drought tolerance makes it vital for food security in South-East Nigeria. (2) Its deep root system survives dry spells better than maize. (3) The Vice-Chancellor's office is located near the main gate. (4) Processing cassava into garri also preserves calories for months."`,
        solution: String.raw`Sentence **(3)** (*"The Vice-Chancellor's office is located near the main gate."*) breaks paragraph unity because it has no connection to the topic sentence on cassava food security.`,
      },
      {
        title: 'Example 2 · Linking Ideas with Transitions',
        problem: String.raw`Insert appropriate transitions: "Soil erosion degrades farmland in Abia State. ____, farmers can plant cover crops; ____, terracing slows runoff on steep slopes."`,
        solution: String.raw`Use **"However"** or **"Fortunately"** / **"To combat this"** in the first gap and **"moreover"** or **"in addition"** in the second to connect the two complementary remedies.`,
      },
    ],
    quickCheck: {
      question: String.raw`What is the specific role of a topic sentence in an academic paragraph?`,
      answer: String.raw`It introduces the paragraph's **topic** and states its **controlling idea**, setting the boundary for every supporting sentence that follows.`,
    },
    nigerianContext:
      'Directly graded in GST 111 essay sections and technical lab report writing across all 12 MOUAU colleges.',
  },

  'GST 111::3': {
    summary:
      'Develops active academic listening, structured note-taking (Cornell and outline methods), and SQ3R reading strategies including skimming and scanning.',
    coreTeaching: String.raw`### 4. Academic Listening, Note-Taking & Reading Comprehension
1. **Hearing vs. Active Listening:** Listening is intentional attention, interpretation, and evaluation of spoken lectures, overcoming physical noise, fatigue, and bias.
2. **Note-Taking Systems:**
   - **Cornell Method:** Cue/question column on left, detailed notes on right, 2-sentence summary at bottom.
   - **Outline / Mapping:** Hierarchical headings for definitions, formulas, and lecturer emphasis cues (*"The three main causes are..."*).
3. **Reading Strategies (SQ3R):** **S**urvey, **Q**uestion, **R**ead, **R**ecite, **R**eview.
   - **Skimming:** Rapid reading for main gist and author stance.
   - **Scanning:** Rapid eye sweep for a specific date, formula, or name.`,
    keyFormulasOrRules: [
      'Skimming = reading fast for overall gist; Scanning = locating a specific fact or number',
      'Cornell Notes divide the page into Cue Column, Note-Taking Area, and Bottom Summary',
      'Use consistent abbreviations (e.g., w/ = with, b/c = because, => = leads to) during fast lectures',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Choosing Skimming vs. Scanning',
        problem: String.raw`A student checks the MOUAU academic calendar PDF solely to find the exact date second-semester exams begin. Is this skimming or scanning?`,
        solution: String.raw`**Scanning**, because the student is searching rapidly for one specific piece of factual data (an exam date) rather than reading for general themes.`,
      },
      {
        title: 'Example 2 · Applying SQ3R to a Textbook Chapter',
        problem: String.raw`Explain what a student should do during the "Survey" and "Recite" stages of SQ3R before a PHY 111 lecture.`,
        solution: String.raw`- **Survey:** Preview chapter headings, bold formulas, diagrams, and summary questions in 3 minutes to build a mental map.
- **Recite:** After reading a section, close the book and state the main law or derivation aloud in your own words to test real recall.`,
      },
    ],
    quickCheck: {
      question: String.raw`What does the acronym SQ3R stand for?`,
      answer: String.raw`**Survey, Question, Read, Recite, Review**.`,
    },
    nigerianContext:
      'Helps 100-level MOUAU freshers capture fast-paced auditorium lectures and manage heavy GST/science reading loads.',
  },

  'GST 112::0': {
    summary:
      'Contrasts the decentralized Igbo village democracy, the constitutional Yoruba Oyo-Mesi checks on the Alaafin, and the centralized Hausa-Fulani Emirate system.',
    coreTeaching: String.raw`### 1. Pre-Colonial Political Systems: Igbo, Yoruba & Hausa-Fulani
1. **Hausa-Fulani (Centralized Emirate System):**
   - Established after the 1804 Sokoto Jihad under Uthman dan Fodio; theocratic administration combining Sharia law and executive authority.
   - **Emir** held executive, legislative, and judicial powers, assisted by officials like the *Waziri* (prime minister), *Galadima* (capital/army), *Madawaki* (cavalry), and *Alkali* (Sharia judge).
2. **Yoruba (Semi-Centralized / Constitutional Monarchy — Oyo):**
   - **Alaafin** (king) ruled with the **Oyo-Mesi** (7 kingmakers led by the *Bashorun*), who could check royal tyranny by presenting an empty calabash (symbolic rejection/suicide). The **Ogboni** secret cult mediated between king and council.
3. **Igbo (Decentralized / Acephalous Village Democracy):**
   - Power rested in the **Ohanaeze / Amala** (general village assembly), **Council of Elders (Ndịchie / Ofo holders)**, **Age Grades**, **Umunna**, and **Umuada** (daughters of the lineage). Decisions came by consensus rather than one paramount king.`,
    keyFormulasOrRules: [
      'Hausa-Fulani = Centralized Emirate (Emir + Waziri + Alkali Sharia courts)',
      'Yoruba (Oyo) = Constitutional checks (Alaafin checked by Oyo-Mesi and Ogboni)',
      'Igbo = Decentralized consensus democracy (Council of Elders, Umunna, Age Grades, Ozo title holders)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Checks and Balances in Oyo vs. Igbo Systems',
        problem: String.raw`Compare how abuse of political power was prevented in pre-colonial Oyo and pre-colonial Igboland.`,
        solution: String.raw`- In **Oyo**, the *Oyo-Mesi* council (under the Bashorun) could reject a tyrannical Alaafin with the empty calabash, while the *Ogboni* checked the Bashorun.
- In **Igboland**, power was diffused across lineages (*Umunna*), elders holding *Ofo* staffs, age grades, and *Umuada*, making one-man autocracy virtually impossible.`,
      },
    ],
    quickCheck: {
      question: String.raw`Which council served as the prime legislative check on the Alaafin in the pre-colonial Oyo Empire?`,
      answer: String.raw`The **Oyo-Mesi** (council of seven noble chiefs led by the Bashorun).`,
    },
    nigerianContext:
      'Core comparative essay topic in MOUAU GST 112 (Nigerian Peoples and Culture) exams.',
  },

  'GST 112::1': {
    summary:
      'Examines Nigeria’s major archaeological art traditions (Nok, Igbo-Ukwu, Ife, Benin), languages, marriage customs, and traditional moral institutions.',
    coreTeaching: String.raw`### 2. Nigerian Cultural Heritage, Arts & Traditional Institutions
1. **Material Cultural Landmarks:**
   - **Nok Culture (c. 500 BC – 200 AD):** Oldest known terracotta sculptures in West Africa and early iron smelting in central Nigeria.
   - **Igbo-Ukwu (9th century AD):** Exquisite bronze vessels and lost-wax casting discovered in Anambra State, showing advanced trade and sacred *Eze Nri* leadership.
   - **Ife & Benin Bronzes:** Naturalistic brass/terracotta heads (Ife) and royal court plaques (Benin) demonstrating centuries of metallurgical mastery.
2. **Cultural Universals & Institutions:**
   - **Kinship & Extended Family:** Social welfare network, land tenure custody, and oral history transmission.
   - **Festivals & Symbols:** *Iri Ji* (New Yam Festival in Igboland), *Eyo*, *Argungu* Fishing Festival, and *Durbar*, alongside hospitality rituals (*Ọjị* / kola nut).`,
    keyFormulasOrRules: [
      'Nok = Earliest terracotta & iron-smelting civilization in Sub-Saharan Africa',
      'Igbo-Ukwu = 9th-century lost-wax bronze artifacts in Anambra State (South-East Nigeria)',
      'Culture encompasses both material artifacts (bronze, architecture) and non-material norms (language, law, religion)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Historical Significance of Igbo-Ukwu Artifacts',
        problem: String.raw`State two historical conclusions historians draw from the 9th-century Igbo-Ukwu bronze excavations.`,
        solution: String.raw`1. Pre-colonial Igbo artisans mastered sophisticated **lost-wax metallurgy** centuries before European contact.
2. Glass beads and copper alloys prove Igboland participated in **long-distance regional and trans-Saharan trade networks**.`,
      },
    ],
    quickCheck: {
      question: String.raw`Which Nigerian artistic tradition is famous as the oldest terracotta sculpture culture in Sub-Saharan Africa?`,
      answer: String.raw`The **Nok culture** (dating roughly 500 BC – 200 AD).`,
    },
    nigerianContext:
      'Connects students at Umudike directly to nearby South-East heritage sites including Igbo-Ukwu and Arochukwu.',
  },

  'GST 112::2': {
    summary:
      'Traces Nigeria’s constitutional journey from the 1914 Amalgamation through Clifford, Richards, Macpherson, and Lyttelton constitutions to Independence (1960) and Republican status (1963).',
    coreTeaching: String.raw`### 3. Evolution of Nigeria as a Political Unit & Constitutional History
1. **Colonial Amalgamation:**
   - **1906:** Colony of Lagos merged with Southern Nigeria Protectorate.
   - **1914:** Lord Frederick Lugard amalgamated Northern and Southern Protectorates primarily for fiscal and administrative convenience (using Indirect Rule).
2. **Key Colonial Constitutions:**
   - **Clifford (1922):** Introduced the **elective principle** (Lagos & Calabar) and sparked early political parties (NNDP).
   - **Richards (1946):** Created three regional assemblies (North, West, East) to promote regional integration.
   - **Macpherson (1951):** Broadened Nigerian consultation and strengthened regional legislatures.
   - **Lyttelton (1954):** Formally established **true federalism** in Nigeria (exclusive, concurrent, residual powers).
3. **Sovereignty:** Independence on **1 October 1960**; First Republic on **1 October 1963**.`,
    keyFormulasOrRules: [
      '1914 Amalgamation: Lugard merged Northern & Southern Nigeria Protectorates',
      '1922 Clifford Constitution: First introduced the elective principle in Nigeria',
      '1954 Lyttelton Constitution: Established formal federal structure with regional autonomy',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Tracing Federalism from Richards (1946) to Lyttelton (1954)',
        problem: String.raw`Explain why the 1954 Lyttelton Constitution is regarded as the milestone that birthed Nigerian federalism.`,
        solution: String.raw`While the 1946 Richards Constitution introduced three regions inside a unitary framework, the **1954 Lyttelton Constitution** explicitly divided legislative powers into **Exclusive, Concurrent, and Residual lists**, regionalized the civil service and judiciary, and created the post of Regional Premier.`,
      },
    ],
    quickCheck: {
      question: String.raw`Which colonial constitution first introduced the elective principle in Nigeria?`,
      answer: String.raw`The **1922 Clifford Constitution** (allowing 4 elected Nigerian seats—3 in Lagos and 1 in Calabar).`,
    },
    nigerianContext:
      'Frequently tested in GST 112 CBT timelines on Nigerian nationalism and constitutional milestones.',
  },

  'GST 112::3': {
    summary:
      'Examines Nigerian citizenship acquisition, fundamental human rights, civic duties, anti-corruption values, and national ethics under the 1999 Constitution.',
    coreTeaching: String.raw`### 4. National Ethics, Citizenship & Moral Obligations
1. **Citizenship Under the 1999 Constitution (Chapter III):**
   - **By Birth:** Born in Nigeria (before/after Independence) with at least one parent/grandparent belonging to a Nigerian indigenous community, or born abroad to a Nigerian parent.
   - **By Registration:** Foreign spouse married to a Nigerian citizen or person of Nigerian descent meeting residency/oath criteria.
   - **By Naturalisation:** Foreigner with 15+ years continuous/aggregate legal residency, good character, language assimilation, and community acceptance.
2. **National Ethics (Section 23):** Discipline, Integrity, Dignity of Labour, Social Justice, Religious Tolerance, Self-Reliance, and Patriotism.
3. **Civic Duties (Section 24):** Abide by the Constitution, respect national symbols, pay taxes honestly, protect public property, and assist lawful agencies.`,
    keyFormulasOrRules: [
      'Three modes of Nigerian citizenship: Birth, Registration, and Naturalisation',
      '1999 Constitution Section 23 lists the 7 pillars of Nigerian National Ethics',
      'Rights carry reciprocal duties: freedom of expression ends where another citizen’s rights or public safety are violated',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Applying Section 23 Ethics to University Life',
        problem: String.raw`Show how three pillars of Nigeria's National Ethics apply directly to academic integrity at MOUAU.`,
        solution: String.raw`1. **Integrity:** Rejecting examination malpractice, plagiarism, and falsified lab data.
2. **Dignity of Labour:** Engaging honestly in UGC 111 farm practice and laboratory work.
3. **Religious Tolerance & Social Justice:** Respecting fellow students across Nigeria's ethnic and faith diversity.`,
      },
    ],
    quickCheck: {
      question: String.raw`State the three constitutional pathways to Nigerian citizenship under Chapter III of the 1999 Constitution.`,
      answer: String.raw`**By Birth, by Registration, and by Naturalisation**.`,
    },
    nigerianContext:
      'Prepares graduating students for NYSC national integration and ethical civic leadership.',
  },

  'CSC 101::0': {
    summary:
      'Traces computing generations from vacuum tubes to microprocessors and explains the Von Neumann stored-program architecture (ALU, Control Unit, Memory, I/O).',
    coreTeaching: String.raw`### 1. Computer Generations & Von Neumann Architecture
1. **Five Generations of Computers:**
   - **1st Gen (1940s–50s):** Vacuum tubes (ENIAC, UNIVAC); huge heat/power, machine language.
   - **2nd Gen (1950s–60s):** Transistors; smaller, reliable, assembly & early high-level languages (FORTRAN, COBOL).
   - **3rd Gen (1960s–70s):** Integrated Circuits (ICs); operating systems, multiprogramming.
   - **4th Gen (1970s–Present):** Microprocessors (VLSI); personal computers, GUIs, networking.
   - **5th Gen (Present):** Parallel multi-core, GPUs, and Artificial Intelligence systems.
2. **Von Neumann Architecture (1945):** Stores both **instructions and data in the same main memory**. Core units:
   - **Input Unit** -> **CPU** (**Control Unit** + **Arithmetic Logic Unit**) <-> **Main Memory (RAM)** -> **Output Unit**.`,
    keyFormulasOrRules: [
      'Fetch–Decode–Execute cycle governs every CPU instruction inside the Von Neumann model',
      'ALU executes arithmetic (+, -, ×) and logic (AND, OR, comparisons); Control Unit coordinates timing',
      'Von Neumann bottleneck: shared bus between CPU and RAM limits data transfer throughput',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Tracing the Fetch-Decode-Execute Cycle',
        problem: String.raw`Trace what the Program Counter (PC), Memory Address Register (MAR), and Control Unit do when executing one instruction.`,
        solution: String.raw`1. **Fetch:** PC sends next instruction address to MAR; memory returns instruction to MDR/IR; PC increments.
2. **Decode:** Control Unit decodes the opcode and operand addresses in the Instruction Register.
3. **Execute:** ALU performs the arithmetic/logic operation or reads/writes memory and updates status flags.`,
      },
    ],
    quickCheck: {
      question: String.raw`Which component of the CPU directs instruction flow and sends timing signals rather than performing arithmetic?`,
      answer: String.raw`The **Control Unit (CU)** (whereas the **ALU** performs arithmetic and logic operations).`,
    },
    nigerianContext:
      'Essential first-semester CSC 101 architecture foundation across COLPAS and CEET at MOUAU.',
  },

  'CSC 101::1': {
    summary:
      'Converts integers and fractions across binary, octal, decimal, and hexadecimal bases and represents signed integers via two’s complement.',
    coreTeaching: String.raw`### 2. Number Systems & Two's Complement
1. **Positional Value:** Any number in base $b$ has value $\sum d_i b^i$.
   - **Decimal $\to$ Base $b$:** Repeatedly divide the integer part by $b$ (read remainders bottom-up); multiply fractional part by $b$ (read integer carries top-down).
   - **Binary $\leftrightarrow$ Octal / Hex:** Group binary bits in threes ($2^3=8$) for octal, or fours ($2^4=16$, digits $0\text{–}9, A\text{–}F$) for hexadecimal.
2. **8-Bit Two's Complement (Signed Range $-128$ to $+127$):**
   - To negate $+N$: write 8-bit binary, invert all bits (1's complement), then add $1$.`,
    keyFormulasOrRules: [
      String.raw`Hex digits: $A=10, B=11, C=12, D=13, E=14, F=15$`,
      String.raw`8-bit Two's Complement of $-N$: $\overline{N} + 1$ (MSB $= 1$ indicates negative)`,
      'Subtraction in hardware: $A - B = A + (-B)$ using two’s complement adder',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Converting 214.625₁₀ to Binary and Hexadecimal',
        problem: String.raw`Convert $214.625_{10}$ into binary and hexadecimal.`,
        solution: String.raw`- **Integer $214$:** $128 + 64 + 16 + 4 + 2 = 11010110_2$.
- **Fraction $0.625$:** $0.625\times 2 = \mathbf{1}.25$, $0.25\times 2 = \mathbf{0}.5$, $0.5\times 2 = \mathbf{1}.0 \implies .101_2$.
- **Binary:** $11010110.101_2$.
- **Hexadecimal (pad fraction to 4 bits $.1010_2 = A$):** $1101_2 = D$, $0110_2 = 6$, $.1010_2 = A \implies \mathbf{D6.A_{16}}$.`,
      },
      {
        title: 'Example 2 · 8-Bit Two’s Complement of -45',
        problem: String.raw`Represent $-45_{10}$ in 8-bit two's complement.`,
        solution: String.raw`1. $+45_{10} = 00101101_2$.
2. Invert bits (1's complement): $11010010_2$.
3. Add $1$: $11010010_2 + 1 = \mathbf{11010011_2}$.`,
      },
    ],
    quickCheck: {
      question: String.raw`Convert the binary byte $10111100_2$ directly to hexadecimal.`,
      answer: String.raw`Split into two nibbles: $1011_2 = 11 = \mathbf{B}$ and $1100_2 = 12 = \mathbf{C}$, giving $\mathbf{BC_{16}}$.`,
    },
    nigerianContext:
      'Matches the exact CSC 101 number-conversion questions seen in MOUAU continuous assessments.',
  },

  'CSC 101::2': {
    summary:
      'Builds truth tables for AND, OR, NOT, NAND, NOR, and XOR logic gates and explains core Operating System duties (process, memory, and file management).',
    coreTeaching: String.raw`### 3. Boolean Logic Gates & Operating System Fundamentals
1. **Logic Gates:**
   - **AND ($A\cdot B$):** $1$ only when all inputs are $1$.
   - **OR ($A+B$):** $1$ when at least one input is $1$.
   - **NOT ($\overline{A}$):** Inverts $0 \leftrightarrow 1$.
   - **XOR ($A\oplus B$):** $1$ when inputs differ ($A\overline{B} + \overline{A}B$).
   - **Universal Gates:** Both **NAND** and **NOR** can construct any Boolean circuit alone.
2. **Operating System (OS) Responsibilities:**
   - **Process Scheduling:** Allocates CPU time slices among running programs.
   - **Memory Management:** Tracks RAM allocation and virtual memory paging.
   - **File & Device Management:** Controls disks, permissions, and I/O drivers (Windows, Linux, macOS, Android).`,
    keyFormulasOrRules: [
      String.raw`De Morgan's Laws: $\overline{A\cdot B} = \overline{A} + \overline{B}$ and $\overline{A + B} = \overline{A}\cdot\overline{B}$`,
      'NAND and NOR are universal gates',
      'OS acts as the resource manager and abstraction layer between hardware and applications',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Evaluating a Combined Gate Output',
        problem: String.raw`Find the output $Y = \overline{(A \cdot B)} + (A \oplus B)$ when $A = 1, B = 1$.`,
        solution: String.raw`- $A \cdot B = 1 \cdot 1 = 1 \implies \overline{(A\cdot B)} = 0$.
- $A \oplus B = 1 \oplus 1 = 0$.
- $Y = 0 + 0 = \mathbf{0}$.`,
      },
    ],
    quickCheck: {
      question: String.raw`Which two logic gates are called "universal gates" because each alone can build all other gates?`,
      answer: String.raw`**NAND** and **NOR** gates.`,
    },
    nigerianContext:
      'Bridges CSC 101 fundamentals into CEET digital logic design (CME 311) and Linux/Windows administration.',
  },

  'CSC 101::3': {
    summary:
      'Designs unambiguous finite algorithms expressed via structured pseudocode and standard ANSI flowchart symbols (oval, parallelogram, rectangle, diamond).',
    coreTeaching: String.raw`### 4. Algorithm Design, Pseudocode & Flowcharts
An **algorithm** is a finite, well-defined sequence of unambiguous steps that transforms valid inputs into desired outputs and is guaranteed to terminate.
- **Standard Flowchart Symbols:**
  - **Oval (Terminator):** Start / Stop.
  - **Parallelogram:** Input / Output (READ, PRINT).
  - **Rectangle:** Processing / assignment ($sum \leftarrow sum + x$).
  - **Diamond:** Decision / branching (Yes / No condition).
- **Control Structures:** Sequence, Selection (IF-THEN-ELSE), and Iteration (FOR / WHILE loops).`,
    keyFormulasOrRules: [
      'Every algorithm requires Finiteness, Definiteness, Input, Output, and Effectiveness',
      'Diamond symbol always has one entry arrow and two labeled exit branches (True / False)',
      'Always initialize accumulators (e.g., sum <- 0, max <- A[0]) before looping',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Pseudocode for Student Pass/Fail & Average',
        problem: String.raw`Write pseudocode to read 5 course scores, compute the average, and print "Pass" if average >= 45 else "Fail".`,
        solution: String.raw`1. SET total <- 0
2. FOR i <- 1 TO 5 DO
     INPUT score
     total <- total + score
   ENDFOR
3. avg <- total / 5
4. IF avg >= 45 THEN PRINT "Pass", avg ELSE PRINT "Fail", avg`,
      },
    ],
    quickCheck: {
      question: String.raw`Which flowchart shape represents an IF condition or loop termination check?`,
      answer: String.raw`The **Diamond** (Decision) symbol.`,
    },
    nigerianContext:
      'Prepares 100-level students directly for CSC 102 / CSC 201 coding labs in Python, C++, and Java.',
  },

  'CHM 111::0': {
    summary:
      'Assigns the four quantum numbers (n, l, ml, ms), writes Pauli/Hund electron configurations, and predicts periodic trends (atomic radius, ionization energy, electronegativity).',
    coreTeaching: String.raw`### 1. Atomic Structure, Quantum Numbers & Periodic Trends
1. **Four Quantum Numbers:**
   - **Principal ($n = 1,2,3,\dots$):** Shell energy level & size.
   - **Azimuthal ($l = 0 \dots n-1$):** Subshell shape ($s=0, p=1, d=2, f=3$).
   - **Magnetic ($m_l = -l \dots +l$):** Orbital orientation.
   - **Spin ($m_s = \pm\frac{1}{2}$):** Electron spin direction.
2. **Filling Rules:** **Aufbau** (lowest energy $n+l$ first), **Pauli Exclusion** (no two electrons share all 4 quantum numbers), **Hund's Rule** (maximize unpaired parallel spins in degenerate orbitals).
3. **Periodic Trends (Left $\to$ Right across a period):** Effective nuclear charge $Z_{\text{eff}}$ increases $\implies$ **atomic radius decreases**, **ionization energy & electronegativity increase**.`,
    keyFormulasOrRules: [
      String.raw`Max electrons in shell $n$: $2n^2$; orbitals in subshell $l$: $2l + 1$`,
      'Half-filled ($d^5$) and fully-filled ($d^{10}$) subshells gain extra stability (Cr, Cu exceptions)',
      'Across a period: Radius drops, Ionization Energy rises; Down a group: Radius rises, Ionization Energy drops',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Ground-State Configuration of Cr (Z = 24)',
        problem: String.raw`Write the ground-state electron configuration of Chromium ($Z = 24$) and explain why it differs from simple Aufbau order.`,
        solution: String.raw`Expected naive filling: $[\text{Ar}]\,4s^2 3d^4$. However, promoting one $4s$ electron into $3d$ creates two stable half-filled subshells:
$$\text{Cr } (Z=24): [\text{Ar}]\,4s^1 3d^5$$`,
      },
    ],
    quickCheck: {
      question: String.raw`How many orbitals exist in the $3d$ subshell ($n=3, l=2$), and how many electrons can it hold?`,
      answer: String.raw`$2l + 1 = 2(2) + 1 = \mathbf{5\text{ orbitals}}$, holding up to $2 \times 5 = \mathbf{10\text{ electrons}}$.`,
    },
    nigerianContext:
      'Foundational general chemistry module for COLPAS, COLNAS, CEET, and Veterinary students at MOUAU.',
  },

  'CHM 111::1': {
    summary:
      'Predicts molecular geometry and bond angles using VSEPR steric numbers, assigns sp/sp²/sp³ hybridization, and evaluates molecular polarity.',
    coreTeaching: String.raw`### 2. Chemical Bonding, VSEPR Theory & Hybridization
1. **Bond Types:** Ionic (electrostatic transfer, high $\Delta\text{EN}$), Covalent (electron sharing), Coordinate/Dative (one atom donates both bonding electrons).
2. **VSEPR Steric Number (SN = bonded atoms + lone pairs on central atom):**
   - **SN = 2 ($sp$, $180^\circ$):** Linear ($\text{CO}_2$, $\text{BeCl}_2$).
   - **SN = 3 ($sp^2$, $120^\circ$):** Trigonal planar ($\text{BF}_3$) or bent if 1 lone pair ($\text{SO}_2$).
   - **SN = 4 ($sp^3$, $109.5^\circ$ ideal):** Tetrahedral ($\text{CH}_4$), trigonal pyramidal ($\text{NH}_3$, $107^\circ$), or bent ($\text{H}_2\text{O}$, $104.5^\circ$).
   - **Lone pair repulsion order:** $\text{LP–LP} > \text{LP–BP} > \text{BP–BP}$ compresses bond angles.`,
    keyFormulasOrRules: [
      'Steric Number = (number of sigma bonds) + (number of lone pairs on central atom)',
      'Single bond = 1 sigma; Double bond = 1 sigma + 1 pi; Triple bond = 1 sigma + 2 pi',
      'Polar bonds cancel to yield a nonpolar molecule only when geometry is completely symmetric (e.g., CO₂, CCl₄)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · VSEPR Shape & Hybridization of NH₃ vs. H₂O',
        problem: String.raw`Determine the hybridization, electron geometry, molecular shape, and approximate bond angle of $\text{NH}_3$ and $\text{H}_2\text{O}$.`,
        solution: String.raw`- **$\text{NH}_3$:** 3 N–H bonds + 1 lone pair $\implies \text{SN} = 4$ ($sp^3$, tetrahedral electron geometry). Molecular shape = **trigonal pyramidal**, bond angle $\approx 107^\circ$.
- **$\text{H}_2\text{O}$:** 2 O–H bonds + 2 lone pairs $\implies \text{SN} = 4$ ($sp^3$). Two lone pairs compress the angle further $\implies$ **bent (V-shaped)**, $\approx 104.5^\circ$.`,
      },
    ],
    quickCheck: {
      question: String.raw`Why is $\text{CO}_2$ nonpolar even though each $\text{C=O}$ bond is strongly polar?`,
      answer: String.raw`$\text{CO}_2$ is **linear ($180^\circ$)**, so the two equal and opposite $\text{C=O}$ bond dipoles cancel completely (net dipole moment $= 0$).`,
    },
    nigerianContext:
      'Prepares students for organic chemistry mechanisms (CHM 121) and biochemistry active-site bonding.',
  },

  'CHM 111::2': {
    summary:
      'Balances stoichiometry with limiting reagents, applies Ideal Gas Law ($PV = nRT$) and Dalton partial pressures, and computes equilibrium constants $K_c$ and $K_p$.',
    coreTeaching: String.raw`### 3. Stoichiometry, Gas Laws & Chemical Equilibrium
1. **Mole & Limiting Reagent:** $n = \frac{m}{M} = C\cdot V$. Always convert given reactant masses to moles and divide by stoichiometric coefficients—the smallest ratio identifies the **limiting reagent**.
2. **Ideal Gas Law:** $PV = nRT$ ($R = 0.08206\text{ L}\cdot\text{atm/mol}\cdot\text{K} = 8.314\text{ J/mol}\cdot\text{K}$). Temperature **must** be in Kelvin ($T(\text{K}) = ^\circ\text{C} + 273.15$).
3. **Chemical Equilibrium:** For $aA + bB \rightleftharpoons cC + dD$:
   $$K_c = \frac{[C]^c [D]^d}{[A]^a [B]^b}, \qquad K_p = K_c(RT)^{\Delta n_{\text{gas}}}$$
   **Le Chatelier's Principle:** An equilibrium shifts to oppose any imposed change in concentration, pressure, or temperature.`,
    keyFormulasOrRules: [
      String.raw`Ideal Gas: $PV = nRT$, $\quad$ Combined Gas Law: $\frac{P_1 V_1}{T_1} = \frac{P_2 V_2}{T_2}$`,
      String.raw`$K_p = K_c (RT)^{\Delta n_{\text{gas}}}$ where $\Delta n = n_{\text{products(g)}} - n_{\text{reactants(g)}}$`,
      String.raw`Percentage Yield $= \frac{\text{Actual Yield}}{\text{Theoretical Yield}} \times 100\%$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Limiting Reagent & Theoretical Yield',
        problem: String.raw`In $\text{N}_2 + 3\text{H}_2 \to 2\text{NH}_3$, $28.0\text{ g}$ of $\text{N}_2$ ($M=28$) reacts with $10.0\text{ g}$ of $\text{H}_2$ ($M=2$). Find the limiting reagent and mass of $\text{NH}_3$ ($M=17$) formed.`,
        solution: String.raw`1. Moles: $n(\text{N}_2) = \frac{28.0}{28} = 1.00\text{ mol}$; $n(\text{H}_2) = \frac{10.0}{2} = 5.00\text{ mol}$.
2. $1.00\text{ mol }\text{N}_2$ requires $3.00\text{ mol }\text{H}_2$. Since $5.00 > 3.00$, **$\text{N}_2$ is limiting** ($\text{H}_2$ is in excess).
3. Moles of $\text{NH}_3 = 2 \times 1.00 = 2.00\text{ mol} \implies 2.00 \times 17 = \mathbf{34.0\text{ g}}$.`,
      },
    ],
    quickCheck: {
      question: String.raw`For the exothermic Haber process $\text{N}_2(g) + 3\text{H}_2(g) \rightleftharpoons 2\text{NH}_3(g)$ ($\Delta H < 0$), how does increasing pressure affect $\text{NH}_3$ yield?`,
      answer: String.raw`Increasing pressure shifts equilibrium toward **fewer gas moles** ($4\text{ mol} \to 2\text{ mol}$), **increasing $\text{NH}_3$ yield**.`,
    },
    nigerianContext:
      'Relevant to Nigerian fertilizer ammonia synthesis, petrochemical processes, and CHM 111 quantitative exams.',
  },

  'CHM 111::3': {
    summary:
      'Calculates strong/weak acid pH using $K_a$ and applies the Henderson-Hasselbalch equation to design and analyze acid-base buffer solutions.',
    coreTeaching: String.raw`### 4. Acids, Bases, Buffers & Henderson-Hasselbalch Equation
1. **pH & Auto-ionization of Water ($25^\circ\text{C}$):**
   $$\text{pH} = -\log_{10}[\text{H}^+], \qquad \text{pOH} = -\log_{10}[\text{OH}^-], \qquad \text{pH} + \text{pOH} = 14$$
2. **Weak Acid ($HA \rightleftharpoons H^+ + A^-$):** With $K_a \ll C_0$, $[\text{H}^+] \approx \sqrt{K_a C_0}$.
3. **Buffer Solutions:** A mixture of a weak acid and its conjugate base resists pH swings upon small acid/base additions:
   $$\text{pH} = \text{p}K_a + \log_{10}\left(\frac{[\text{A}^-]}{[\text{HA}]}\right), \qquad \text{p}K_a = -\log_{10} K_a$$`,
    keyFormulasOrRules: [
      String.raw`Henderson-Hasselbalch: $\text{pH} = \text{p}K_a + \log_{10}\left(\frac{n_{\text{base}}}{n_{\text{acid}}}\right)$`,
      String.raw`Buffer capacity is highest when $\text{pH} = \text{p}K_a$ ($[\text{A}^-] = [\text{HA}]$)`,
      'Adding strong acid converts conjugate base $A^-$ into $HA$; adding strong base converts $HA$ into $A^-$',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Buffer pH Before and After Adding Strong Acid',
        problem: String.raw`Calculate the pH of a buffer made by mixing $250\text{ mL}$ of $0.20\text{ M}$ acetic acid ($K_a = 1.8\times 10^{-5}$, $\text{p}K_a = 4.745$) with $150\text{ mL}$ of $0.25\text{ M}$ sodium acetate, then find the new pH after adding $0.005\text{ mol}$ $\text{HCl}$.`,
        solution: String.raw`1. Initial moles: $n(\text{HA}) = 0.250 \times 0.20 = 0.0500\text{ mol}$; $n(\text{A}^-) = 0.150 \times 0.25 = 0.0375\text{ mol}$.
2. Initial pH: $\text{pH} = 4.745 + \log_{10}\left(\frac{0.0375}{0.0500}\right) = 4.745 - 0.125 = \mathbf{4.62}$.
3. After adding $0.005\text{ mol }\text{H}^+$: $n(\text{A}^-) = 0.0375 - 0.005 = 0.0325$, $n(\text{HA}) = 0.0500 + 0.005 = 0.0550$.
4. New pH: $4.745 + \log_{10}\left(\frac{0.0325}{0.0550}\right) = 4.745 - 0.228 = \mathbf{4.52}$.`,
      },
    ],
    quickCheck: {
      question: String.raw`What is the pH of a $0.01\text{ M}$ $\text{HCl}$ (strong acid) solution at $25^\circ\text{C}$?`,
      answer: String.raw`$[\text{H}^+] = 10^{-2}\text{ M} \implies \text{pH} = -\log_{10}(10^{-2}) = \mathbf{2.0}$.`,
    },
    nigerianContext:
      'Vital for soil pH buffering on acidic Umudike Ultisols, blood plasma homeostasis, and CHM 111 titrations.',
  },
};

function detectCourseDomain(courseCode: string, department: string, topic: string): 'stem-math' | 'computing' | 'bio-agri' | 'econ-mgmt' | 'humanities-edu' {
  const hay = `${courseCode} ${department} ${topic}`.toLowerCase();
  if (/(mth|phy|eee|cve|mee|abe|che|cme|eng|gly|sta|sine|trig|wave|circuit|beam|fluid|thermo|ode|matrix)/.test(hay)) {
    return 'stem-math';
  }
  if (/(csc|cme|lis|data|algorithm|sql|logic|microprocessor|program|software)/.test(hay)) {
    return 'computing';
  }
  if (/(aec|abm|acc|bnf|eco|bus|hmt|budget|npv|irr|elast|inventory|macro)/.test(hay)) {
    return 'econ-mgmt';
  }
  if (/(bch|mcb|psb|zeb|chm|aph|anf|abp|ssa|cpp|phm|fst|hnd|emt|fam|fem|van|vph|vmd|ugc)/.test(hay)) {
    return 'bio-agri';
  }
  return 'humanities-edu';
}

function buildDomainModuleTeaching(
  course: MouauCourse & { collegeId?: string; collegeName?: string },
  moduleIndex: number,
  topic: string
): BuiltInModuleTeaching {
  const domain = detectCourseDomain(course.code, course.department, topic);

  if (domain === 'stem-math') {
    return {
      courseCode: course.code,
      moduleIndex,
      topic,
      summary: `Module ${moduleIndex + 1} of ${course.code} (${course.title}) establishes quantitative principles, governing equations, and trigonometric/sine-based modeling for "${topic}".`,
      coreTeaching: String.raw`### Core Principles & Mathematical Formulation
In **${course.code} — ${course.title}** (${course.department}), **${topic}** connects physical laws or abstract algebraic structure to measurable engineering and scientific predictions.

1. **System Variables & Boundary Conditions:** Always begin by defining independent variables, SI units, reference axes, and sign conventions before writing equations.
2. **Directional & Periodic Components ($\sin$ / $\cos$):** Whenever quantities act at an inclination angle $\theta$ or oscillate cyclically over time $t$ (period $T = 2\pi/\omega$), decompose magnitudes into orthogonal components ($A\sin\theta$, $A\cos\theta$) or harmonic waves $y(t) = A\sin(\omega t + \phi)$.
3. **Verification Check:** Confirm dimensional consistency on both sides of every equation and test limiting values ($\theta = 0^\circ$ vs. $\theta = 90^\circ$).`,
      keyFormulasOrRules: [
        String.raw`Orthogonal / Harmonic Sine Form: $y(t) = A\sin(\omega t + \phi)$, $\quad \omega = 2\pi f = \frac{2\pi}{T}$`,
        String.raw`Angle Resolution: $F_\perp = F\sin\theta$, $\quad F_\parallel = F\cos\theta$`,
        String.raw`Conservation / Balance Check: $\text{Inflow} - \text{Outflow} + \text{Generation} = \text{Accumulation}$`,
      ],
      workedExamples: [
        {
          title: `Example 1 · Quantitative Formulation for ${topic}`,
          problem: String.raw`A ${course.code} laboratory system operating under **${topic}** experiences a resultant input vector of magnitude $R = 120$ units oriented at $\theta = 30^\circ$ to the primary axis. Resolve its perpendicular and parallel components and verify Pythagoras' identity.`,
          solution: String.raw`1. **Perpendicular component (sine):**
   $$R_\perp = R\sin 30^\circ = 120 \times 0.500 = 60.0\text{ units}$$
2. **Parallel component (cosine):**
   $$R_\parallel = R\cos 30^\circ = 120 \times 0.8660 = 103.92\text{ units}$$
3. **Verification:**
   $$\sqrt{60.0^2 + 103.92^2} = \sqrt{3600 + 10800} = \sqrt{14400} = 120.0\text{ units}$$`,
        },
        {
          title: 'Example 2 · Sinusoidal Response / Cyclic Signal Modeling',
          problem: String.raw`A sensor or test rig studying **${topic}** records a cyclic variation modeled by $u(t) = 25\sin(4\pi t)$ (SI units). Determine its amplitude, frequency $f$, period $T$, and instantaneous reading at $t = 0.0625\text{ s}$.`,
          solution: String.raw`1. **Amplitude:** $A = 25\text{ units}$.
2. **Frequency & Period:** $\omega = 4\pi = 2\pi f \implies f = 2\text{ Hz}$, and $T = \frac{1}{f} = 0.5\text{ s}$.
3. **Instantaneous value at $t = 0.0625\text{ s}$:**
   $$u(0.0625) = 25\sin(4\pi \times 0.0625) = 25\sin\left(\frac{\pi}{4}\right) = 25 \times 0.7071 \approx 17.68\text{ units}$$`,
        },
      ],
      quickCheck: {
        question: String.raw`If the angle $\theta$ in a force or flux projection doubles from $30^\circ$ to $60^\circ$, by what factor does $\sin\theta$ increase?`,
        answer: String.raw`$\frac{\sin 60^\circ}{\sin 30^\circ} = \frac{\sqrt{3}/2}{1/2} = \sqrt{3} \approx 1.732$ (not $2\times$, because sine is nonlinear).`,
      },
      nigerianContext: `Directly prepares ${course.level} MOUAU ${course.department} students for practical lab reports and NUC CCMAS quantitative examination problems.`,
    };
  }

  if (domain === 'computing') {
    return {
      courseCode: course.code,
      moduleIndex,
      topic,
      summary: `Module ${moduleIndex + 1} of ${course.code} (${course.title}) breaks down formal algorithms, data abstractions, complexity bounds, and code/math illustrations for "${topic}".`,
      coreTeaching: String.raw`### Core Architecture & Computational Thinking
In **${course.code}**, mastering **${topic}** means linking conceptual models to deterministic implementations with provable correctness and bounded time/space complexity:
1. **Formal Specification:** State valid input domains, invariants, edge cases (empty/null/singleton), and expected outputs before coding.
2. **Algorithmic Efficiency:** Track worst-case vs. average-case operations ($O(1)$, $O(\log n)$, $O(n)$, $O(n\log n)$) and memory overhead.
3. **Discrete & Numeric Verification:** Validate logic tables, SQL normal forms, or mathematical lookup tables (including periodic sine-table sampling in embedded/graphics software) with concrete dry-run traces.`,
      keyFormulasOrRules: [
        'Always verify base/termination conditions and boundary indices ($0$ to $n-1$)',
        'Normalize relational tables cleanly: 1NF (atomic) -> 2NF (no partial dep) -> 3NF (no transitive dep)',
        String.raw`Lookup / Periodic Indexing: $y[k] = \sin\left(\frac{2\pi k}{N}\right)$ avoids expensive runtime floating-point calls`,
      ],
      workedExamples: [
        {
          title: `Example 1 · Structured Dry-Run & Complexity for ${topic}`,
          problem: String.raw`Suppose a MOUAU student portal stores $n = 1{,}024$ records for **${topic}**. Compare the worst-case number of comparisons required to locate a record using linear scan vs. binary search on a sorted key.`,
          solution: String.raw`1. **Linear scan ($O(n)$):** Inspects up to $1{,}024$ entries in the worst case.
2. **Binary search ($O(\log_2 n)$):** Halves the search space each step:
   $$\lceil \log_2(1024) \rceil + 1 = 11\text{ comparisons maximum}$$
   Choosing an indexed or sorted structure cuts worst-case lookup work by $> 98\%$.`,
        },
        {
          title: 'Example 2 · Generating a Sampled Sine Lookup Table in Code/Math',
          problem: String.raw`Digital systems implementing **${topic}** often precompute an $N = 8$-point sine lookup table using $S[k] = \sin\left(\frac{2\pi k}{8}\right)$ for $k = 0,1,\dots,7$. Compute $S[0]$, $S[1]$, and $S[2]$.`,
          solution: String.raw`- $S[0] = \sin(0) = 0$
- $S[1] = \sin\left(\frac{\pi}{4}\right) = \frac{\sqrt{2}}{2} \approx 0.7071$
- $S[2] = \sin\left(\frac{\pi}{2}\right) = 1.0000$
Storing these $O(1)$ precomputed values eliminates repetitive trigonometric CPU overhead in real-time loops.`,
        },
      ],
      quickCheck: {
        question: String.raw`Why must every loop or recursive call have a strictly decreasing variant or advancing index?`,
        answer: String.raw`To guarantee **termination** (avoiding infinite loops or stack overflow) regardless of valid input size.`,
      },
      nigerianContext: `Directly applicable to MOUAU ${course.department} practical lab assessments, database normalization projects, and software engineering capstones.`,
    };
  }

  if (domain === 'econ-mgmt') {
    return {
      courseCode: course.code,
      moduleIndex,
      topic,
      summary: `Module ${moduleIndex + 1} of ${course.code} (${course.title}) connects economic decision rules, Nigerian Naira financial analysis, and quantitative examples for "${topic}".`,
      coreTeaching: String.raw`### Core Economic & Managerial Principles
In **${course.code}**, **${topic}** evaluates how farms, agribusinesses, banks, and public enterprises allocate scarce capital under risk and seasonal demand shifts:
1. **Marginal & Discounted Decision Rules:** Compare marginal benefit against marginal cost ($\text{MB} \ge \text{MC}$) or discount future cash flows at rate $r$: $\text{PV} = \frac{CF_t}{(1+r)^t}$.
2. **Seasonal & Cyclical Demand Modeling:** Nigerian agro-commodity prices and hospitality occupancy fluctuate periodically across wet/dry seasons; sinusoidal equations $Y(t) = \bar{Y} + A\sin(\frac{2\pi t}{12})$ quantify peak vs. off-peak swings cleanly.
3. **Accounting & Policy Rigor:** Keep cash vs. accrual figures distinct and cite IFRS/IAS or CBN policy impacts where relevant.`,
      keyFormulasOrRules: [
        String.raw`Net Present Value: $\text{NPV} = \sum_{t=1}^{n} \frac{CF_t}{(1+r)^t} - C_0$ (Accept if $\text{NPV} > 0$)`,
        String.raw`Seasonal Cycle Model: $P(t) = P_0 + A\sin\left(\frac{2\pi t}{12} + \phi\right)$`,
        String.raw`Contribution / Gross Margin: $\text{GM} = \text{Total Revenue} - \text{Total Variable Costs}$`,
      ],
      workedExamples: [
        {
          title: `Example 1 · Quantitative Appraisal in ${course.code}`,
          problem: String.raw`An enterprise applying **${topic}** invests $\text{₦}2{,}000{,}000$ today and earns net cash inflow $\text{₦}1{,}250{,}000$ at Year 1 and $\text{₦}1{,}300{,}000$ at Year 2 at a $15\%$ discount rate. Compute the NPV.`,
          solution: String.raw`1. $\text{PV}_1 = \frac{1{,}250{,}000}{1.15} = \text{₦}1{,}086{,}956.52$
2. $\text{PV}_2 = \frac{1{,}300{,}000}{1.15^2} = \frac{1{,}300{,}000}{1.3225} = \text{₦}982{,}986.77$
3. $\text{NPV} = (1{,}086{,}956.52 + 982{,}986.77) - 2{,}000{,}000 = +\text{₦}69{,}943.29 > 0$
Since $\text{NPV} > 0$, the project adds value above the $15\%$ cost of capital.`,
        },
        {
          title: 'Example 2 · Seasonal Revenue Oscillation via Sine Modeling',
          problem: String.raw`Monthly sales revenue ($R$, in millions of Naira) for a firm analyzed under **${topic}** follows $R(t) = 12 + 4\sin\left(\frac{\pi t}{6}\right)$, where $t$ is month index. Calculate peak revenue ($t=3$) and trough revenue ($t=9$).`,
          solution: String.raw`- Peak ($t = 3$): $R(3) = 12 + 4\sin\left(\frac{\pi}{2}\right) = 12 + 4(1) = \text{₦}16.0\text{M}$.
- Trough ($t = 9$): $R(9) = 12 + 4\sin\left(\frac{3\pi}{2}\right) = 12 + 4(-1) = \text{₦}8.0\text{M}$.
Managers must reserve working capital during month $3$ to cover lean operations in month $9$.`,
        },
      ],
      quickCheck: {
        question: String.raw`If a project has $\text{BCR} = 1.18$ at a $12\%$ discount rate, is its $\text{NPV}$ positive or negative?`,
        answer: String.raw`**Positive**, because $\text{BCR} = \frac{\text{PV(Benefits)}}{\text{PV(Costs)}} > 1$ implies $\text{PV(Benefits)} > \text{PV(Costs)}$, so $\text{NPV} > 0$.`,
      },
      nigerianContext: `Reflects Abia State agro-industrial budgeting, Nigerian Naira discounting, and COLMAS/CAERSE examination rubrics.`,
    };
  }

  if (domain === 'bio-agri') {
    return {
      courseCode: course.code,
      moduleIndex,
      topic,
      summary: `Module ${moduleIndex + 1} of ${course.code} (${course.title}) integrates biological/agricultural mechanisms, field formulas, and worked tropical calculations for "${topic}".`,
      coreTeaching: String.raw`### Core Biological, Soil & Field Principles
In **${course.code}** (${course.department}), **${topic}** explains both physiological/chemical mechanisms and practical field quantification used at MOUAU Umudike:
1. **Mechanism & Structure:** Link molecular or anatomical traits directly to organism/crop performance under humid tropical conditions ($25\text{–}33^\circ\text{C}$, high rainfall Ultisols).
2. **Quantitative Field Ratios:** Compute concentrations, feed formulation proportions, soil porosity, stocking density, or dosage cleanly with unit tracking ($\text{mg/kg}$, $\text{g/cm}^3$, $\text{kg/ha}$).
3. **Diurnal & Seasonal Solar Cycles ($\sin$):** Biological processes such as tropical daylight irradiance, pond dissolved oxygen, and canopy photosynthesis rise and fall smoothly following half-sine daytime curves $I(t) = I_{\max}\sin(\frac{\pi t}{12})$.`,
      keyFormulasOrRules: [
        String.raw`Concentration / Dosage: $\text{Volume (mL)} = \frac{\text{Body Weight (kg)} \times \text{Dose (mg/kg)}}{\text{Concentration (mg/mL)}}$`,
        String.raw`Daytime Solar / Biological Sine Curve: $I(t) = I_{\max}\sin\left(\frac{\pi(t - 6)}{12}\right)$ for $6 \le t \le 18\text{ h}$`,
        String.raw`Percentage Yield / Efficiency: $\eta = \frac{\text{Measured Output}}{\text{Input or Theoretical Max}} \times 100\%$`,
      ],
      workedExamples: [
        {
          title: `Example 1 · Laboratory / Field Rate Calculation for ${topic}`,
          problem: String.raw`A field trial studying **${topic}** applies an active treatment at $40\text{ kg/ha}$ across a $0.25\text{ ha}$ experimental block using a commercial formulation containing $50\%$ active ingredient by mass. How many kilograms of formulation are required?`,
          solution: String.raw`1. Active ingredient needed for $0.25\text{ ha}$: $40 \times 0.25 = 10.0\text{ kg}$.
2. Because the product is $50\%$ ($0.50$) active ingredient:
   $$\text{Formulation mass} = \frac{10.0}{0.50} = 20.0\text{ kg}$$`,
        },
        {
          title: 'Example 2 · Diurnal Tropical Solar / Metabolic Sine Curve',
          problem: String.raw`Photosynthetically active solar irradiance on an Umudike field plot ($6\text{ am}$ to $6\text{ pm}$) follows $I(t) = 900\sin\left(\frac{\pi(t - 6)}{12}\right)\text{ W/m}^2$. Find $I$ at $9\text{ am}$ ($t=9$) and solar noon ($t=12$).`,
          solution: String.raw`- At $t = 9$ ($9\text{ am}$): $\frac{\pi(9 - 6)}{12} = \frac{\pi}{4}$, so $I(9) = 900\sin\left(\frac{\pi}{4}\right) = 900 \times 0.7071 \approx 636.4\text{ W/m}^2$.
- At $t = 12$ (noon): $\frac{\pi(12 - 6)}{12} = \frac{\pi}{2}$, so $I(12) = 900\sin\left(\frac{\pi}{2}\right) = 900\text{ W/m}^2$ (peak irradiance).`,
        },
      ],
      quickCheck: {
        question: String.raw`Why must dosage or chemical dilution units always match before multiplying?`,
        answer: String.raw`Mixing $\text{mg/mL}$ with $\text{g}$ or $\text{L}$ introduces $10^3\times$ errors that can cause crop toxicity, animal overdose, or failed assays.`,
      },
      nigerianContext: `Tuned to humid tropical agriculture, Umudike Ultisol/livestock practices, and ${course.department} laboratory standards.`,
    };
  }

  return {
    courseCode: course.code,
    moduleIndex,
    topic,
    summary: `Module ${moduleIndex + 1} of ${course.code} (${course.title}) delivers structured conceptual frameworks, analytical rubrics, and applied examples for "${topic}".`,
    coreTeaching: String.raw`### Core Conceptual Framework & Analytical Method
In **${course.code} — ${course.title}** (${course.department}), **${topic}** trains students to move beyond rote recall into clear academic argumentation and evidence-based analysis:
1. **Foundational Definitions & Taxonomy:** Clearly distinguish core terms, historical origins, and competing scholarly models before making an evaluative judgment.
2. **Structured Reasoning & Evidence:** Support every thesis claim with concrete Nigerian institutional examples, logical validity tests, or quantitative indicators (such as standardized scores $z = \frac{x-\mu}{\sigma}$ or periodic/sine attention & wave illustrations).
3. **Exam Essay Structure:** Open with a sharp thesis, organize 3–4 body paragraphs by clear criteria, address counter-arguments, and conclude with actionable synthesis.`,
    keyFormulasOrRules: [
      'Always anchor definitions in recognized academic authorities or statutory frameworks',
      'Balance theoretical models with concrete Nigerian civic, educational, or institutional cases',
      String.raw`Standardization & Wave Analogy: $z = \frac{x - \mu}{\sigma}$; smooth cyclical trends can be compared via $y(t) = \bar{y} + A\sin(\omega t)$`,
    ],
    workedExamples: [
      {
        title: `Example 1 · Analytical Case Application on ${topic}`,
        problem: String.raw`Outline a concise 3-part examination response evaluating **${topic}** within a Nigerian university or community context.`,
        solution: String.raw`1. **Conceptual Framing:** Define the central concept accurately and state two primary theoretical criteria.
2. **Applied Evidence:** Demonstrate how the criteria operate in practice using a specific Nigerian case (e.g., institutional governance, curriculum blueprint, or conflict mediation panel).
3. **Critical Evaluation:** Identify one structural limitation and propose a realistic policy or pedagogical improvement.`,
      },
      {
        title: 'Example 2 · Quantitative / Cyclical Wave Comparison Example',
        problem: String.raw`In communication phonetics, educational testing, and social trend tracking related to **${topic}**, an oscillating acoustic or attention index varies as $A(t) = 70 + 10\sin\left(\frac{\pi t}{2}\right)$ across stages $t = 0, 1, 2, 3$. Find the peak and minimum values.`,
        solution: String.raw`- At $t = 0$: $A(0) = 70 + 10\sin(0) = 70$.
- At $t = 1$: $A(1) = 70 + 10\sin(\pi/2) = 80$ (**peak**).
- At $t = 2$: $A(2) = 70 + 10\sin(\pi) = 70$.
- At $t = 3$: $A(3) = 70 + 10\sin(3\pi/2) = 60$ (**minimum**).
Notice how even qualitative/educational cycles follow predictable periodic peaks and troughs.`,
      },
    ],
    quickCheck: {
      question: String.raw`What distinguishes a strong analytical university essay from a purely descriptive summary?`,
      answer: String.raw`An analytical essay uses explicit criteria to **compare, evaluate cause-and-effect, and weigh evidence**, rather than merely listing facts.`,
    },
    nigerianContext: `Aligned with MOUAU General Studies (SGS) and College of Education (COED) continuous assessment and semester grading guides.`,
  };
}

export function getBuiltInModuleTeaching(
  courseCode: string,
  courseTitle: string,
  department: string,
  level: MouauCourse['level'],
  moduleIndex: number,
  topic: string
): BuiltInModuleTeaching {
  const normCode = courseCode.trim().toUpperCase();
  const exactKey = `${normCode}::${moduleIndex}`;
  const exactSeed = EXACT_MODULE_TEACHINGS[exactKey];

  if (exactSeed) {
    return {
      courseCode: normCode || courseCode,
      moduleIndex,
      topic,
      ...exactSeed,
    };
  }

  const catalogCourse = ALL_MOUAU_COURSES.find((c) => c.code.toUpperCase() === normCode);
  const courseObj: MouauCourse & { collegeId?: string; collegeName?: string } = catalogCourse ?? {
    code: normCode || 'COURSE',
    title: courseTitle || 'University Course',
    department: department || 'Academic Department',
    level,
    semester: 'First Semester',
    units: 3,
    defaultMode: 'Concept & Lecture Explainer',
    topics: [topic],
    samplePrompt: topic,
  };

  return buildDomainModuleTeaching(courseObj, moduleIndex, topic);
}
