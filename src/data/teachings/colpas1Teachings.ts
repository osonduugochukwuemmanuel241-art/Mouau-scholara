import type { ModuleSeed } from './types';

export const COLPAS1_TEACHINGS: Record<string, ModuleSeed> = {
  'CSC 101::0': {
    summary:
      'Modern computing evolved from mechanical calculators and vacuum tubes to stored-program Von Neumann architecture where Control Unit, ALU, Memory, and I/O share a unified instruction-data bus.',
    learningObjectives: [
      'Trace the five computing generations from vacuum tubes through VLSI microprocessors to AI accelerators.',
      'Explain all five subsystems of the Von Neumann stored-program architecture and the Fetch–Decode–Execute cycle.',
      'Contrast Von Neumann unified-memory bottlenecks with Harvard split-bus architecture.',
      'Differentiate primary memory hierarchy (Registers, L1/L2 Cache, RAM) from secondary non-volatile storage.',
    ],
    coreTeaching: String.raw`### 1. Five Generations of Digital Computers
| Generation | Era | Switching Hardware | Key Architectural Advance |
| :--- | :--- | :--- | :--- |
| **1st** | 1940–1956 | Vacuum Tubes | Stored-program ENIAC/EDVAC; machine code |
| **2nd** | 1956–1963 | Transistors | Smaller, cooler; assembly, FORTRAN, COBOL |
| **3rd** | 1964–1971 | Integrated Circuits (IC) | Multiprogramming OS, high-level languages |
| **4th** | 1971–Present | VLSI Microprocessors | Personal computers, RISC/CISC, internet |
| **5th** | Current | Parallel/GPU/AI Silicon | Neural cores, distributed cloud, quantum research |

### 2. Von Neumann Architecture & Instruction Cycle
John von Neumann’s design stores **both program instructions and data in the same main memory**. Its core units are:
1. **Control Unit (CU):** Directs timing using the Program Counter ($PC$), Instruction Register ($IR$), and Memory Address/Buffer Registers ($MAR, MBR$).
2. **Arithmetic Logic Unit (ALU):** Performs binary addition, subtraction, shifts, and bitwise logic.
3. **Main Memory & Buses:** Connected via Address Bus (unidirectional), Data Bus (bidirectional), and Control Bus.
**Fetch–Decode–Execute:** CU reads instruction at $PC \to$ places into $IR \to$ increments $PC \to$ decodes opcode $\to$ ALU executes $\to$ writes result.`,
    keyFormulasOrRules: [
      String.raw`Clock Cycle Period: $T = \frac{1}{f}$ (a $2.5\text{ GHz}$ CPU ticks once every $0.4\text{ ns}$)`,
      String.raw`CPU Execution Time: $T_{\text{CPU}} = \text{Instruction Count} \times \text{CPI} \times T_{\text{clk}}$`,
      String.raw`Byte Units (IEC binary vs SI): $1\text{ KiB} = 2^{10} = 1024\text{ B}$; $1\text{ MiB} = 2^{20}\text{ B}$`,
      String.raw`Von Neumann Bottleneck: Shared instruction/data bus limits simultaneous instruction fetch and data access (solved partially by Harvard L1 split cache)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · CPU Performance & Execution Time Trade-off',
        problem: String.raw`Processor A runs at $2.0\text{ GHz}$ with average $\text{CPI} = 2.0$ on a program of $4\times 10^9$ instructions. Processor B runs at $2.5\text{ GHz}$ with $\text{CPI} = 3.0$ on the same binary. Which processor finishes faster?`,
        solution: String.raw`- **Processor A:** $T_A = \frac{4\times 10^9 \times 2.0}{2.0\times 10^9} = 4.0\text{ s}$.
- **Processor B:** $T_B = \frac{4\times 10^9 \times 3.0}{2.5\times 10^9} = 4.8\text{ s}$.
Even with a higher GHz clock, Processor A wins by $20\%$ because lower CPI beats raw clock speed!`,
      },
      {
        title: 'Example 2 · Oscillating Thermal Clock Scaling (Sine Thermal Throttle Model)',
        problem: String.raw`A campus workstation CPU dynamically adjusts clock frequency over a 12-hour lab cooling cycle via $f(t) = 3.0 + 0.6\sin\left(\frac{2\pi t}{12}\right)\text{ GHz}$. Calculate the clock period $T = 1/f$ at peak speed ($t=3\text{ h}$) and throttled trough ($t=9\text{ h}$).`,
        solution: String.raw`- At $t = 3\text{ h}$ ($\sin(\pi/2) = +1$): $f = 3.6\text{ GHz} \implies T = \frac{1}{3.6\times 10^9} \approx 0.278\text{ ns}$.
- At $t = 9\text{ h}$ ($\sin(3\pi/2) = -1$): $f = 2.4\text{ GHz} \implies T = \frac{1}{2.4\times 10^9} \approx 0.417\text{ ns}$.`,
      },
    ],
    examPitfalls: [
      'Assuming higher GHz clock speed automatically guarantees faster runtime while ignoring Instruction Count and CPI.',
      'Confusing volatile SRAM/DRAM (loses contents without power) with non-volatile ROM/SSD flash storage.',
      'Claiming Von Neumann stores instructions in ROM and data in RAM strictly — the key insight of Von Neumann is unified read-write storage for both.',
    ],
    practiceQuestions: [
      {
        question: String.raw`Which CPU register always holds the memory address of the NEXT instruction to be fetched?`,
        answer: String.raw`The Program Counter ($PC$).`,
      },
      {
        question: String.raw`What distinguishes Harvard architecture from classic Von Neumann architecture?`,
        answer: String.raw`Separate physical memories and buses for instructions and data, eliminating instruction-data bus contention.`,
      },
      {
        question: String.raw`How many bytes are in $4\text{ MiB}$?`,
        answer: String.raw`$4 \times 1024 \times 1024 = 4{,}194{,}304$ bytes.`,
      },
    ],
    nigerianContext:
      'Every CSC/CEET 100-level MOUAU student learns this hardware foundation before programming in C, Python, and microcontrollers.',
  },

  'CSC 101::1': {
    summary:
      'Digital computers encode integers, text, and signals in positional binary (base 2), using octal and hexadecimal as compact shorthands and Two’s Complement for negative signed arithmetic.',
    learningObjectives: [
      'Convert integers and fractional values accurately across Binary, Octal, Decimal, and Hexadecimal.',
      'Represent signed negative integers in 8-bit and 16-bit Sign-Magnitude, One’s Complement, and Two’s Complement.',
      'Perform binary addition and subtraction using Two’s Complement and detect signed overflow.',
      'Compare ASCII, UTF-8, and IEEE 754 floating-point encoding basics.',
    ],
    coreTeaching: String.raw`### 1. Positional Bases & Fast Groupings
In base $b$, digits represent $d_k b^k + \dots + d_0 b^0 + d_{-1} b^{-1} \dots$.
- **Binary $\leftrightarrow$ Octal (base 8):** Group binary digits in **3-bit** chunks from the binary point ($2^3 = 8$).
- **Binary $\leftrightarrow$ Hexadecimal (base 16):** Group in **4-bit** nibbles ($2^4 = 16$, symbols $0\text{–}9, A\text{–}F$).

### 2. Signed Two’s Complement Representation ($n$ bits)
Range spans from $-2^{n-1}$ to $+(2^{n-1} - 1)$ (for 8 bits: $-128$ to $+127$).
- Positive numbers: ordinary binary starting with MSB $= 0$.
- **Negating $+X \to -X$:** Invert all bits (One’s Complement) and **add 1**!
- Advantage: Subtraction $A - B$ runs on the exact same adder circuit as $A + (-B)$, with **zero** negative-zero ambiguity.`,
    keyFormulasOrRules: [
      String.raw`$n$-bit Two’s Complement Range: $[-2^{n-1},\; 2^{n-1}-1]$`,
      String.raw`Two’s Complement shortcut: Copy bits from right up to and including the first '1', then flip all remaining bits left`,
      String.raw`Signed Overflow rule: Adding two numbers of the SAME sign produces a result of the OPPOSITE sign`,
      String.raw`Fractional Decimal to Binary: Multiply fractional part repeatedly by 2 and record integer carries top-to-bottom`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Binary, Hex & Two’s Complement Signed Subtraction',
        problem: String.raw`Compute $29 - 45$ in 8-bit Two’s Complement arithmetic, verify the negative result, and convert the resulting 8-bit pattern to Hexadecimal.`,
        solution: String.raw`1. $+29 = 0001\,1101_2$; $+45 = 0010\,1101_2$.
2. Form $-45$ (flip + 1): $1101\,0010 + 1 = 1101\,0011_2$.
3. Add $29 + (-45)$:
   $$0001\,1101 + 1101\,0011 = 1111\,0000_2$$
4. Verify value (MSB $=1$ means negative): flip $1111\,0000 \to 0000\,1111 + 1 = 0001\,0000_2 = 16$, so result $= -16$ (exact!).
5. Hexadecimal: split into nibbles $1111_2 = \text{F}$, $0000_2 = 0 \implies \text{F0}_{16}$.`,
      },
      {
        title: 'Example 2 · Quantizing a Sine Wave Value into Fixed-Point Binary',
        problem: String.raw`An audio ADC scales $\sin(\theta)$ into Q0.7 signed fractional binary (value $= N / 128$). Compute the exact 8-bit representation for $\sin(30^\circ) = 0.5$ and $-\sin(30^\circ) = -0.5$.`,
        solution: String.raw`1. $+0.5 \times 128 = 64 = 0100\,0000_2 = \text{40}_{16}$.
2. For $-0.5$ (Two’s Complement of $64$): flip $0100\,0000 \to 1011\,1111 + 1 = 1100\,0000_2 = \text{C0}_{16}$ ($-64/128 = -0.5$).`,
      },
    ],
    examPitfalls: [
      'Forgetting to pad with leading zeros to full 8-bit width BEFORE taking Two’s Complement.',
      'Reversing the integer-part remainder order vs. fractional-part carry order during base conversion (integers read bottom-up; fractions read top-down).',
      'Treating the Carry-Out bit $C_8$ in Two’s Complement as an error — in Two’s Complement addition, ignore carry-out and inspect the MSB/sign consistency instead.',
    ],
    practiceQuestions: [
      {
        question: String.raw`Convert $\text{2B.C}_{16}$ directly to binary and decimal.`,
        answer: String.raw`Binary: $0010\,1011.1100_2 = 101011.11_2$. Decimal: $(2\times 16 + 11) + 12/16 = 43.75$.`,
      },
      {
        question: String.raw`What is the minimum (most negative) number representable in 6-bit Two’s Complement?`,
        answer: String.raw`$-2^{5} = -32$ ($100000_2$).`,
      },
      {
        question: String.raw`Check whether $0110\,0100 + 0100\,0000$ ($100 + 64$) overflows in 8-bit Two’s Complement.`,
        answer: String.raw`Sum $= 1010\,0100_2$ (negative sign bit from two positive numbers) — YES, signed overflow occurs because $164 > 127$.`,
      },
    ],
    nigerianContext:
      'Essential for reading memory dumps, subnet masks, IPv6 hex prefixes, and microprocessor ports in Nigeria’s tech industry.',
  },

  'CSC 101::2': {
    summary:
      'Logic gates physically implement Boolean truth tables (AND, OR, NOT, NAND, NOR, XOR), while Operating Systems virtualize CPU time, RAM, and files safely for user programs.',
    learningObjectives: [
      'Draw truth tables, ANSI symbols, and algebraic outputs for all seven basic logic gates.',
      'Explain why NAND and NOR are Universal Gates capable of building any digital circuit.',
      'Describe the core responsibilities of an Operating System kernel (process scheduling, memory management, file systems, device I/O).',
      'Trace basic CPU scheduling policies (FCFS, SJF, Round-Robin) and OS states (New, Ready, Running, Waiting, Terminated).',
    ],
    coreTeaching: String.raw`### 1. Fundamental & Universal Logic Gates
- **AND ($A\cdot B$):** $1$ only if both inputs are $1$.
- **OR ($A + B$):** $1$ if at least one input is $1$.
- **XOR ($A \oplus B = A\overline{B} + \overline{A}B$):** $1$ when inputs **differ** (parity & addition).
- **NAND ($\overline{A\cdot B}$) & NOR ($\overline{A+B}$):** Universal gates — tie both inputs together to make NOT, follow with another to make AND/OR.

### 2. Operating System Kernel Functions
An **Operating System** sits between hardware and applications:
1. **Process Management:** Schedules threads/processes across states (*Ready $\to$ Running $\to$ Blocked/Waiting*). Preemptive **Round-Robin** assigns a fixed time quantum $q$ to ensure responsiveness.
2. **Memory Management:** Paging & Virtual Memory map logical addresses to physical RAM frames, isolating process spaces.
3. **File Systems & Device Drivers:** Abstract disk sectors into hierarchical folders and permissions (rwx).`,
    keyFormulasOrRules: [
      String.raw`XOR parity property: $A \oplus A = 0$, $A \oplus 0 = A$, $A \oplus 1 = \overline{A}$`,
      String.raw`Universal Gate synthesis: NOT(A) = NAND(A,A); AND(A,B) = NAND(NAND(A,B), NAND(A,B))`,
      String.raw`Turnaround Time $= T_{\text{completion}} - T_{\text{arrival}}$; Waiting Time $= \text{Turnaround} - \text{Burst}$`,
      String.raw`Dual-mode protection: User mode vs. Kernel (Supervisor) mode reached solely via controlled system calls/traps`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Evaluating a Multi-Gate Circuit & Checking De Morgan',
        problem: String.raw`Find simplified Boolean output $Y$ of an XNOR gate feeding into a NAND gate alongside input $C$, where the XNOR inputs are $A$ and $B$. Evaluate $Y$ when $A=1, B=1, C=1$.`,
        solution: String.raw`1. XNOR output: $X = \overline{A \oplus B} = AB + \overline{A}\,\overline{B}$.
2. Output after NAND with $C$: $Y = \overline{X \cdot C} = \overline{X} + \overline{C} = (A \oplus B) + \overline{C}$.
3. At $A=1, B=1, C=1$: $X = 1$, $X\cdot C = 1$, so $Y = \overline{1} = 0$.`,
      },
      {
        title: 'Example 2 · Round-Robin Scheduling Under Cyclic (Sinusoidal) Arrival Bursts',
        problem: String.raw`Three processes arrive at $t=0$ with bursts $P_1 = 6\text{ ms}$, $P_2 = 4\text{ ms}$, $P_3 = 2\text{ ms}$ (modeled cleanly around an average burst of $4 + 2\sin(\theta)$ ms). Compute Average Waiting Time under Round-Robin with quantum $q = 2\text{ ms}$.`,
        solution: String.raw`1. Gantt timeline ($q = 2$):
   $[0\text{–}2]: P_1$, $[2\text{–}4]: P_2$, $[4\text{–}6]: P_3$ (done!), $[6\text{–}8]: P_1$, $[8\text{–}10]: P_2$ (done!), $[10\text{–}12]: P_1$ (done!).
2. Waiting Times ($\text{Completion} - \text{Burst}$):
   - $P_1$: $12 - 6 = 6\text{ ms}$
   - $P_2$: $10 - 4 = 6\text{ ms}$
   - $P_3$: $6 - 2 = 4\text{ ms}$
3. Average Waiting Time $= \frac{6 + 6 + 4}{3} = 5.33\text{ ms}$.`,
      },
    ],
    examPitfalls: [
      'Confusing XNOR ($\overline{A \oplus B}$, equals 1 when inputs MATCH) with XOR ($A \oplus B$, equals 1 when inputs DIFFER).',
      'Setting Round-Robin quantum $q$ too tiny — excessive context-switching overhead drops effective CPU throughput.',
      'Believing a process transitions directly from Waiting/Blocked straight to Running (it MUST return to the Ready queue first).',
    ],
    practiceQuestions: [
      {
        question: String.raw`How many 2-input NAND gates are needed to build a 2-input OR gate?`,
        answer: String.raw`$3$ NAND gates: invert $A$, invert $B$, and NAND the two inverted outputs ($\overline{\overline{A}\cdot\overline{B}} = A + B$).`,
      },
      {
        question: String.raw`Which scheduling algorithm gives the mathematically minimum average waiting time for non-preemptive batch jobs?`,
        answer: String.raw`Shortest Job First (SJF).`,
      },
      {
        question: String.raw`What happens when a process tries to access a memory page not currently loaded in physical RAM?`,
        answer: String.raw`A Page Fault occurs; the OS pauses the process, loads the page from disk into a free frame, updates the page table, and resumes.`,
      },
    ],
    nigerianContext:
      'Linux OS administration, shell scripting, and gate-level design underpin Nigerian fintech infrastructure and university ICT centers.',
  },

  'CSC 101::3': {
    summary:
      'Structured problem-solving designs finite, unambiguous step-by-step algorithms expressed cleanly through pseudocode and ANSI flowcharts before coding.',
    learningObjectives: [
      'Verify the five properties of an algorithm: Input, Output, Definiteness, Finiteness, and Effectiveness.',
      'Write structured pseudocode combining Sequence, Selection (IF–ELSE), and Iteration (FOR, WHILE) constructs.',
      'Draw ANSI-standard flowcharts with Oval terminators, Parallelograms, Rectangles, and Diamond decision nodes.',
      'Trace variable values via step-by-step desk-check trace tables to catch off-by-one bugs.',
    ],
    coreTeaching: String.raw`### 1. Five Essential Properties of an Algorithm
Every valid algorithm must have: (1) zero or more well-defined inputs, (2) at least one output, (3) **definiteness** (unambiguous steps), (4) **finiteness** (terminates in finite steps), and (5) **effectiveness** (basic executable steps).

### 2. Three Structured Control Constructs (Böhm–Jacopini Theorem)
Any computable program requires only:
- **Sequence:** Execute statements strictly top-to-bottom.
- **Selection:** Single ('IF'), binary ('IF ... ELSE'), or multi-way ('SWITCH / CASE') branching.
- **Iteration:** Count-controlled ('FOR') or condition-controlled ('WHILE' pre-test / 'REPEAT-UNTIL' post-test).

### 3. Flowchart Symbol Standard
- **Oval (Terminator):** START / STOP.
- **Parallelogram:** INPUT / OUTPUT (Read, Print).
- **Rectangle:** Processing / Assignment ($x \leftarrow x + 1$).
- **Diamond:** Decision / Branch (Yes/True and No/False arrows).`,
    keyFormulasOrRules: [
      String.raw`Always initialize accumulator variables ('sum <- 0', 'prod <- 1') BEFORE entering a loop`,
      String.raw`Guard division steps with a pre-check ('IF count > 0 THEN avg <- sum / count')`,
      String.raw`Pre-test ('WHILE') may execute 0 times; post-test ('DO-WHILE') always executes at least 1 time`,
      String.raw`Convergence guard in series approximation (e.g. Taylor sine): stop when $|term| < \epsilon$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Desk-Check Trace Table for GCD (Euclid’s Algorithm)',
        problem: String.raw`Trace Euclid’s algorithm ('WHILE b != 0 DO r <- a MOD b; a <- b; b <- r ENDWHILE; OUTPUT a') for inputs $a = 48, b = 18$.`,
        solution: String.raw`| Step | $a$ | $b$ | Condition $b \ne 0$ | $r = a \bmod b$ |
| :--- | :--- | :--- | :--- | :--- |
| Init | 48 | 18 | True | 12 |
| After Step 1 | 18 | 12 | True | 6 |
| After Step 2 | 12 | 6 | True | 0 |
| After Step 3 | 6 | 0 | False (Exit) | — |
Output: $\gcd(48, 18) = 6$. Guaranteed finite because $b$ strictly decreases non-negatively.`,
      },
      {
        title: 'Example 2 · Iterative Pseudocode Algorithm for $\\sin(x)$ via Taylor Series',
        problem: String.raw`Design an efficient iterative algorithm computing $\sin(x) \approx \sum_{k=0}^{N} (-1)^k \frac{x^{2k+1}}{(2k+1)!}$ in $O(N)$ without recomputing factorials from scratch, and trace the first 2 terms for $x = 0.5\text{ rad}$.`,
        solution: String.raw`**Recurrence Ratio:** $\text{term}_k = -\text{term}_{k-1} \cdot \frac{x^2}{(2k)(2k+1)}$ starting at $\text{term}_0 = x$.
- **k = 0:** $\text{term} = 0.5$, $\text{sum} = 0.50000$.
- **k = 1:** $\text{term} = -0.5 \cdot \frac{0.25}{2 \times 3} = -0.02083$, $\text{sum} = 0.47917$.
(Exact $\sin(0.5) = 0.47943$ — already accurate to $0.05\%$ after just two terms!)`,
      },
    ],
    examPitfalls: [
      'Leaving `sum` uninitialized or forgetting to increment loop counters inside a `WHILE` loop (creating an infinite loop!).',
      'Drawing multiple arrows leaving a processing rectangle instead of a diamond decision node.',
      'Confusing `=` (equality comparison) with `<-` or `:=` (assignment) in pseudocode.',
    ],
    practiceQuestions: [
      {
        question: String.raw`Which control structure guarantees the loop body executes at least once even if the condition starts false?`,
        answer: String.raw`A post-test loop ('DO ... WHILE' or 'REPEAT ... UNTIL').`,
      },
      {
        question: String.raw`What flowchart shape represents keyboard input or screen printing?`,
        answer: String.raw`A parallelogram.`,
      },
      {
        question: String.raw`What is wrong with: 'WHILE x > 0 DO y <- y + x ENDWHILE' when $x$ starts at $5$?`,
        answer: String.raw`It violates finiteness (infinite loop) because $x$ is never updated inside the loop.`,
      },
    ],
    nigerianContext:
      'Used as the mandatory pre-coding design rubric in MOUAU CSC 101 examinations and NUC practical assessments.',
  },

  'CSC 201::0': {
    summary:
      'Object-Oriented Programming (OOP) bundles data attributes and behavioral methods inside classes, enforcing Encapsulation through access modifiers and code reuse through Inheritance.',
    learningObjectives: [
      'Distinguish classes (blueprints) from instantiated objects (heap instances with state, identity, and behavior).',
      'Enforce encapsulation using `private` fields, constructors, validation setters, and read-only getters.',
      'Build clean inheritance hierarchies (`extends` in Java / `: public` in C++) using `super` / base constructors.',
      'Apply the Liskov Substitution Principle (“IS-A”) vs. Composition (“HAS-A”) cleanly.',
    ],
    coreTeaching: String.raw`### 1. Classes, Constructors & Encapsulation
A **Class** defines member fields (state) and methods (behavior). A **Constructor** initializes an object immediately upon 'new' allocation, establishing class invariants (e.g., rejecting negative bank balances or invalid GPA scores).
- **Encapsulation:** Declare fields 'private' so external code cannot corrupt object state directly; expose controlled 'public' methods instead.

### 2. Inheritance & Access Control
| Modifier | Same Class | Subclass | Outside Package/Class |
| :--- | :--- | :--- | :--- |
| **private** | Yes | No | No |
| **protected** | Yes | Yes | Package only (Java) / No (C++) |
| **public** | Yes | Yes | Yes |

Use **Inheritance** strictly for genuine **IS-A** hierarchies ('UndergraduateStudent IS-A Student'), and prefer **Composition** for **HAS-A** relationships ('Department HAS-A Lecturer[]') to avoid fragile deep hierarchies.`,
    keyFormulasOrRules: [
      String.raw`Constructor Rule: Same name as class, zero return type (not even void)`,
      String.raw`Java single inheritance ('class Sub extends Base'); C++ supports multiple inheritance ('class C : public A, public B')`,
      String.raw`Destructor in C++ ('~ClassName()') cleans heap pointers to prevent memory leaks`,
      String.raw`Call 'super(...)' as the very first statement in a Java subclass constructor`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Encapsulated Student Record Hierarchy (Java/C++ Design)',
        problem: String.raw`Design base class 'Student' ('matricNo', 'private double cgpa' validated between $0.0$ and $5.0$) and subclass 'EngineeringStudent' adding 'siwesCompleted'. Trace constructor chaining and invalid CGPA rejection.`,
        solution: String.raw`1. 'Student(String matric, double cgpa)' checks 'if (cgpa < 0 || cgpa > 5.0) throw IllegalArgumentException'.
2. 'EngineeringStudent(String matric, double cgpa, boolean siwes)' calls 'super(matric, cgpa)' first, then sets 'this.siwesCompleted = siwes'.
3. Any direct write like 's.cgpa = 9.5' fails at compile time because 'cgpa' is 'private' — invariant stays guaranteed!`,
      },
      {
        title: 'Example 2 · Encapsulated `SineWaveSignal` Class with Phase Validation',
        problem: String.raw`Model an encapsulated signal generator 'SineWave' holding 'amplitude' ($A > 0$), 'freqHz' ($f > 0$), and method 'sampleAt(double t)' returning $A\sin(2\pi f t)$. Evaluate 'sampleAt(0.005)' for $A = 12, f = 25\text{ Hz}$.`,
        solution: String.raw`1. Angle: $2\pi(25)(0.005) = 0.25\pi = \frac{\pi}{4}\text{ rad}$ ($45^\circ$).
2. 'sampleAt(0.005)' computes $12 \times \sin(\pi/4) = 12 \times 0.7071 \approx 8.485$.
Encapsulation ensures 'freqHz' can never accidentally become $\le 0$ externally.`,
      },
    ],
    examPitfalls: [
      'Declaring return type `void` on a constructor — turning it into a normal method that never runs during object instantiation.',
      'Using Inheritance when Composition fits better (e.g., making `Car` inherit from `Engine` instead of holding an `Engine` field).',
      'Forgetting C++ `virtual` destructor on a polymorphic base class, causing partial destruction.',
    ],
    practiceQuestions: [
      {
        question: String.raw`What happens in Java if you define a parameterized constructor 'Student(String id)' without writing a no-argument constructor?`,
        answer: String.raw`The compiler stops generating the default no-arg constructor, so 'new Student()' becomes a compile error.`,
      },
      {
        question: String.raw`Can a subclass directly read a 'private' field declared in its parent class?`,
        answer: String.raw`No — it must access it via a 'protected' or 'public' getter/setter method.`,
      },
      {
        question: String.raw`What keyword lets a subclass invoke an overridden method version in its immediate parent (Java)?`,
        answer: String.raw`The 'super' keyword (e.g., 'super.computeFees()').`,
      },
    ],
    nigerianContext:
      'Forms the object-oriented software engineering backbone for Nigerian enterprise portals, Remita/Paystack client SDKs, and MOUAU CSC 201 labs.',
  },

  'CSC 201::1': {
    summary:
      'Polymorphism allows one shared interface or superclass variable to invoke specialized runtime behavior depending on the actual instantiated object via virtual dispatch, abstract classes, and interfaces.',
    learningObjectives: [
      'Distinguish compile-time polymorphism (method/operator overloading) from runtime polymorphism (method overriding / virtual dispatch).',
      'Design abstract base classes (`abstract` / pure `virtual = 0`) vs. behavioral interfaces.',
      'Trace dynamic method dispatch across arrays or collections of superclass references.',
      'Apply the Dependency Inversion Principle by programming to interfaces rather than concrete implementations.',
    ],
    coreTeaching: String.raw`### 1. Compile-Time vs. Runtime Polymorphism
- **Overloading (Static):** Multiple methods share a name in the same class with **different parameter lists** (resolved at compile time). Return type alone cannot overload!
- **Overriding (Dynamic):** A subclass redefines a base method with the **exact same signature**.
  - In **Java**, all non-static, non-final methods use dynamic dispatch automatically.
  - In **C++**, runtime dispatch requires marking the base method 'virtual' (uses the **vtable** pointer 'vptr'); otherwise base pointer calls the base version statically!

### 2. Abstract Classes vs. Interfaces
- **Abstract Class:** Cannot be instantiated ('new Shape()' illegal); holds shared state fields, constructors, concrete helper methods, AND unimplemented 'abstract' methods ('virtual double area() = 0' in C++).
- **Interface:** Pure behavioral contract ('interface Payable') specifying what an object CAN DO across unrelated class hierarchies.`,
    keyFormulasOrRules: [
      String.raw`Use '@Override' annotation in Java ('override' specifier in C++11) to catch signature typos at compile time`,
      String.raw`C++ Pure Virtual syntax: 'virtual double area() const = 0;' turns class into an Abstract Class`,
      String.raw`Dynamic dispatch rule: Reference type checks what methods are VALID at compile time; Object type determines WHICH implementation runs at runtime`,
      String.raw`Open–Closed Principle: Add new subclasses cleanly without modifying dispatch loops`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Virtual Dispatch on Payment & Academic Shape Hierarchies',
        problem: String.raw`Suppose 'PaymentMethod' declares 'abstract double totalWithFee(double amount)'. 'CardPayment' adds $1.5\%$ and 'BankTransfer' adds flat $\text{₦}50$. Trace 'PaymentMethod p = new CardPayment(); p.totalWithFee(10000);'.`,
        solution: String.raw`1. Compile-time check: Does 'PaymentMethod' declare 'totalWithFee(double)'? Yes.
2. Runtime dispatch: 'p' points to a 'CardPayment' object on the heap, so 'CardPayment.totalWithFee(10000)' executes dynamically:
   $$10{,}000 \times 1.015 = \text{₦}10{,}150.00$$`,
      },
      {
        title: 'Example 2 · Polymorphic `Waveform` Interface Comparing Sine vs. Square Output',
        problem: String.raw`Given interface 'Waveform { double sample(double t); }', class 'SineWave' returns $A\sin(2\pi f t)$ and 'SquareWave' returns $+A$ if $\sin(2\pi f t) \ge 0$ else $-A$. Trace an array '{new SineWave(10, 1), new SquareWave(10, 1)}' at $t = 0.125\text{ s}$.`,
        solution: String.raw`At $t = 0.125\text{ s}$, $2\pi(1)(0.125) = \pi/4$:
- 'waves[0].sample(0.125)' invokes 'SineWave': $10\sin(\pi/4) = +7.071$.
- 'waves[1].sample(0.125)' invokes 'SquareWave': since $\sin(\pi/4) > 0$, returns $+10.000$.
One clean loop 'for (Waveform w : waves) w.sample(0.125)' renders completely different shapes!`,
      },
    ],
    examPitfalls: [
      'Forgetting `virtual` on the base method in C++ — causing static binding (early binding) that ignores the subclass override.',
      'Attempting to instantiate an abstract class or interface directly with `new`.',
      'Narrowing access visibility when overriding (e.g., overriding a `public` base method as `private` is illegal).',
    ],
    practiceQuestions: [
      {
        question: String.raw`Can two methods in one class differ ONLY by return type ('int foo()' and 'double foo()')?`,
        answer: String.raw`No — Java and C++ forbid overloading by return type alone.`,
      },
      {
        question: String.raw`What internal mechanism allows C++ to resolve 'virtual' method calls at runtime?`,
        answer: String.raw`The virtual method table (**vtable**) accessed through each polymorphic object’s hidden 'vptr'.`,
      },
      {
        question: String.raw`When should you choose an Abstract Class instead of an Interface in Java?`,
        answer: String.raw`When closely related subclasses need to share common instance fields, constructors, or non-public helper methods.`,
      },
    ],
    nigerianContext:
      'Powering extensible payment gateways (Paystack/Flutterwave adapter interfaces) and simulation engines across Nigerian software engineering teams.',
  },

  'CSC 201::2': {
    summary:
      'Robust programs isolate errors cleanly using structured exception handling, persist data across binary and text File I/O streams, and achieve type-safe code reuse via Generics/Templates.',
    learningObjectives: [
      'Separate normal execution from error recovery using `try–catch–finally` (RAII / `try-with-resources`).',
      'Distinguish checked vs. unchecked exceptions and design custom domain exception classes.',
      'Read and write text and buffered binary streams cleanly while preventing resource leaks.',
      'Author type-safe Generic classes/methods (Java) and C++ Function/Class Templates with bounded type parameters.',
    ],
    coreTeaching: String.raw`### 1. Exception Handling & Resource Safety
- **Try–Catch–Finally:** 'finally' (or Java 'try-with-resources' / C++ RAII smart pointers) ALWAYS executes to close files/sockets even if an exception unwinds the stack.
- Order 'catch' blocks from **most specific subclass to most general** ('FileNotFoundException' before 'IOException'), otherwise general catches mask specific handlers.
- Throw exceptions for genuine failures (missing file, invalid negative divisor), NOT ordinary loop control flow.

### 2. Generics (Java) & Templates (C++)
Generics parameterize types ('Box<T>') so bugs like inserting a 'String' into an 'Integer' list fail at **compile time** instead of crashing at runtime with 'ClassCastException'.
- **Java Bounded Type:** '<T extends Comparable<T>>' ensures 'T' supports '.compareTo(...)' (note Java generics undergo **type erasure** at runtime).
- **C++ Templates:** 'template <typename T>' generates specialized machine code for each used type at compile time (zero runtime boxing overhead).`,
    keyFormulasOrRules: [
      String.raw`Always close streams via 'try (BufferedReader br = ...)' (Java) or RAII/destructors (C++)`,
      String.raw`Specific catch clauses MUST precede superclass catch clauses`,
      String.raw`Java Generics do not accept primitives ('List<int>' illegal -> use 'List<Integer>'); C++ Templates accept primitives ('vector<int>' valid)`,
      String.raw`Prefer buffered I/O ('BufferedWriter' / buffered streams) to reduce costly OS disk syscalls`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Generic `maxElement` Method & Custom Validation Exception',
        problem: String.raw`Write the logic of a Java generic method '<T extends Comparable<T>> T findMax(T[] items)' that throws 'EmptyDatasetException' when 'items.length == 0', and trace it on '{3.1, 4.8, 2.9}'.`,
        solution: String.raw`1. Guard: 'if (items == null || items.length == 0) throw new EmptyDatasetException("No data");'
2. Initialize 'T best = items[0];' ($3.1$).
3. Compare 'items[1]' ($4.8$): '4.8.compareTo(3.1) > 0' $\implies$ 'best = 4.8'.
4. Compare 'items[2]' ($2.9$): '2.9.compareTo(4.8) < 0' $\implies$ stays $4.8$. Returns '4.8' cleanly with zero casting!`,
      },
      {
        title: 'Example 2 · Buffered CSV Export of Sampled Sine Sensor Data with File I/O',
        problem: String.raw`A C++ lab logger writes 5 samples of $y_k = 5\sin\left(\frac{2\pi k}{4}\right)$ ($k=0..4$) to 'wave.csv' via 'ofstream', checking 'if (!out.is_open())'. Show the exact lines written to disk.`,
        solution: String.raw`1. Guard failure immediately if disk is read-only by throwing 'runtime_error("Cannot open wave.csv")'.
2. Computed values written:
   - '0,0.00'
   - '1,5.00' ($\sin \pi/2 = 1$)
   - '2,0.00' ($\sin \pi = 0$)
   - '3,-5.00' ($\sin 3\pi/2 = -1$)
   - '4,0.00' ($\sin 2\pi = 0$)
3. Exiting scope invokes '~ofstream()', flushing and closing the OS file descriptor automatically via RAII.`,
      },
    ],
    examPitfalls: [
      'Swallowing exceptions silently with empty `catch (Exception e) {}` blocks, making production bugs impossible to diagnose.',
      'Forgetting `flush()` or closing output files when writing unbuffered streams, leaving zero-byte files on crash.',
      'Placing `catch (Exception e)` BEFORE `catch (ArithmeticException e)` — causes a compile error for unreachable code in Java.',
    ],
    practiceQuestions: [
      {
        question: String.raw`What is the key difference between Checked and Unchecked ('RuntimeException') exceptions in Java?`,
        answer: String.raw`Checked exceptions must be caught or declared in the method 'throws' signature at compile time; Unchecked exceptions represent programming errors ('NullPointerException', 'IndexOutOfBoundsException') and need not be declared.`,
      },
      {
        question: String.raw`Why can’t you write 'new T()' inside a standard Java generic class?`,
        answer: String.raw`Because of **type erasure**, the runtime JVM sees 'Object' rather than the concrete type 'T'.`,
      },
      {
        question: String.raw`Does a 'finally' block still run if a 'return' statement executes inside 'try'?`,
        answer: String.raw`Yes (unless the JVM crashes or calls 'System.exit').`,
      },
    ],
    nigerianContext:
      'Reliable student result CSV exporters, offline-first POS terminals, and lab telemetry loggers depend on safe File I/O and exception recovery.',
  },

  'CSC 201::3': {
    summary:
      'Standard Library Collections (Lists, Sets, Maps) paired with built-in comparators and $O(n\log n)$ sorting replace fragile manual array resizing and quadratic bubble sorts.',
    learningObjectives: [
      'Select the optimal standard collection (`ArrayList`/`vector`, `HashSet`, `HashMap`/`unordered_map`, `TreeMap`/`map`) by lookup and mutation Big-$O$.',
      'Compare array-backed lists vs. doubly linked lists under random access and middle insertion.',
      'Implement custom sorting orders using `Comparator` (Java) or lambda predicates (C++ `std::sort`).',
      'Choose between Merge Sort / Timsort (stable) and Quicksort / Introsort based on stability and memory limits.',
    ],
    coreTeaching: String.raw`### 1. Standard Collections Cheat Sheet (Java / C++ STL)
| Abstract Type | Java Class | C++ STL | Typical Access / Lookup | Ordered? |
| :--- | :--- | :--- | :--- | :--- |
| **Dynamic Array** | 'ArrayList<T>' | 'std::vector<T>' | Index $O(1)$, Append $O(1)$ amort. | Insertion index |
| **Hash Map** | 'HashMap<K,V>' | 'std::unordered_map' | Key lookup $O(1)$ avg | Unordered |
| **Balanced Tree Map** | 'TreeMap<K,V>' | 'std::map' | Key lookup $O(\log n)$ | Sorted by Key |
| **Unique Set** | 'HashSet<T>' | 'std::unordered_set' | Contains $O(1)$ avg | Unique elements |

### 2. Practical Sorting & Stability
A sort is **stable** if equal keys preserve their original relative order (crucial when sorting students first by Name, then by CGPA!).
- **Java 'Collections.sort' / 'Arrays.sort(Object[])':** Uses **Timsort** — stable, $O(n\log n)$ worst case, adaptive $O(n)$ on nearly sorted data.
- **C++ 'std::sort':** Uses **Introsort** (Quicksort + Heapsort + Insertion Sort) — $O(n\log n)$ worst case, non-stable (use 'std::stable_sort' when stability is needed).`,
    keyFormulasOrRules: [
      String.raw`Implement 'equals()' AND 'hashCode()' consistently whenever placing custom keys inside 'HashMap' / 'HashSet' (Java)`,
      String.raw`Vector capacity doubling gives amortized $O(1)$ 'push_back' cost across $n$ inserts`,
      String.raw`Never modify/remove elements of a Java Collection directly inside a 'for-each' loop ('ConcurrentModificationException') — use 'Iterator.remove()'`,
      String.raw`Prefer 'HashMap' ($O(1)$) unless sorted key range queries ('subMap', 'lower_bound') require 'TreeMap' ($O(\log n)$)`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Multi-Key Student Ranking with Custom Comparator',
        problem: String.raw`Sort 3 students '(Obi, CGPA 4.50)', '(Ada, CGPA 4.80)', '(Chidi, CGPA 4.50)' by **descending CGPA**, breaking ties alphabetically by name. Show exact comparator logic.`,
        solution: String.raw`1. Compare CGPA reversed: 'int cmp = Double.compare(b.cgpa, a.cgpa);'
2. If 'cmp != 0', return 'cmp'; else return 'a.name.compareTo(b.name);'
3. Sorted order: '(Ada, 4.80)' $\to$ '(Chidi, 4.50)' $\to$ '(Obi, 4.50)'. Runs in $O(n\log n)$ cleanly!`,
      },
      {
        title: 'Example 2 · Sorting Peak Sinusoidal Sensor Magnitudes into a Priority Map',
        problem: String.raw`Four sensors record signals at phase $\theta_i$: $S_1: 10\sin 30^\circ$, $S_2: 8\sin 90^\circ$, $S_3: 12\sin 30^\circ$, $S_4: 6\sin 90^\circ$. Trace sorting them in ascending magnitude and verify stability on ties.`,
        solution: String.raw`1. Computed values: $S_1 = 5.0$, $S_2 = 8.0$, $S_3 = 6.0$, $S_4 = 6.0$.
2. Applying a **stable** $O(n\log n)$ sort yields:
   '[S1 (5.0), S3 (6.0), S4 (6.0), S2 (8.0)]'.
   Notice 'S3' stays strictly before 'S4' because stable sorting preserves input order on ties!`,
      },
    ],
    examPitfalls: [
      'Subtracting floating-point values and casting to `int` inside a comparator (`return (int)(a.cgpa - b.cgpa)` turns $4.9 - 4.5 = 0.4$ into `0`, breaking sort transitivity!).',
      'Overriding `equals()` without overriding `hashCode()`, causing duplicate entries in `HashSet` or failed lookups in `HashMap`.',
      'Using `LinkedList` assuming faster middle-removal without counting the $O(n)$ traversal needed to reach the node.',
    ],
    practiceQuestions: [
      {
        question: String.raw`What is the worst-case time complexity of 'HashMap.get(key)' if every key collides into the same bucket (before treeification)?`,
        answer: String.raw`$O(n)$ linear traversal (note Java 8+ converts buckets exceeding 8 items to balanced Red-Black trees giving $O(\log n)$ worst case).`,
      },
      {
        question: String.raw`Why does 'std::vector' invalidate pointers/iterators after 'push_back()'?`,
        answer: String.raw`When capacity overflows, 'vector' allocates a larger contiguous memory block and moves all elements, freeing the old buffer.`,
      },
      {
        question: String.raw`Which collection guarantees zero duplicate elements AND maintains sorted ascending iteration order?`,
        answer: String.raw`'TreeSet' (Java) or 'std::set' (C++).`,
      },
    ],
    nigerianContext:
      'Powering fast result computation, student transcript lookups, and e-commerce product filters across Nigerian engineering stacks.',
  },

  'CSC 301::0': {
    summary:
      'Asymptotic notation ($O, \\Omega, \\Theta$) abstracts algorithm scaling away from hardware clock speed, while recurrence trees and the Master Theorem solve divide-and-conquer runtimes.',
    learningObjectives: [
      'Prove $O(g(n))$, $\Omega(g(n))$, and $\Theta(g(n))$ bounds formally using witness constants $c, n_0$.',
      'Order standard growth rates from $O(1)$ and $O(\log n)$ up to $O(n!)$ and $O(2^n)$.',
      'Count exact dominant loop operations including nested dependent loops and geometric steps.',
      'Solve divide-and-conquer recurrences $T(n) = aT(n/b) + f(n)$ via all three Master Theorem cases.',
    ],
    coreTeaching: String.raw`### 1. Formal Asymptotic Bounds
For non-negative $T(n)$ and $g(n)$:
- **$T(n) = O(g(n))$ (Upper Bound):** $\exists\, c > 0, n_0 \ge 1$ such that $T(n) \le c\,g(n)$ for all $n \ge n_0$.
- **$T(n) = \Omega(g(n))$ (Lower Bound):** $T(n) \ge c\,g(n)$ for $n \ge n_0$.
- **$T(n) = \Theta(g(n))$ (Tight Bound):** Both $O(g(n))$ and $\Omega(g(n))$.

### 2. Master Theorem for $T(n) = aT(n/b) + f(n)$ ($a \ge 1, b > 1$)
Compare $f(n)$ against watershed $n^{\log_b a}$:
1. **Leaf-heavy ($f(n) = O(n^{\log_b a - \epsilon})$):** $T(n) = \Theta(n^{\log_b a})$.
2. **Balanced ($f(n) = \Theta(n^{\log_b a}\log^k n)$):** $T(n) = \Theta(n^{\log_b a}\log^{k+1} n)$.
3. **Root-heavy ($f(n) = \Omega(n^{\log_b a + \epsilon})$ + regularity):** $T(n) = \Theta(f(n))$.`,
    keyFormulasOrRules: [
      String.raw`Growth hierarchy: $O(1) < O(\log n) < O(\sqrt{n}) < O(n) < O(n\log n) < O(n^2) < O(2^n) < O(n!)$`,
      String.raw`Arithmetic loop sum: $\sum_{i=1}^n i = \frac{n(n+1)}{2} = \Theta(n^2)$`,
      String.raw`Merge Sort / FFT recurrence: $T(n) = 2T(n/2) + \Theta(n) \implies \Theta(n\log n)$ (Master Case 2)`,
      String.raw`Binary Search recurrence: $T(n) = T(n/2) + O(1) \implies \Theta(\log n)$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Master Theorem on Three Divide-and-Conquer Recurrences',
        problem: String.raw`Solve tightly: (a) $T(n) = 4T(n/2) + n$, (b) $T(n) = 2T(n/2) + n\log n$, and (c) $T(n) = 3T(n/4) + n\log n$.`,
        solution: String.raw`- **(a)** $n^{\log_2 4} = n^2$. Since $n = O(n^{2-1})$, Case 1 gives $T(n) = \Theta(n^2)$.
- **(b)** $n^{\log_2 2} = n$. Here $f(n) = n\log^1 n$ matches Case 2 with $k=1$: $T(n) = \Theta(n\log^2 n)$.
- **(c)** $n^{\log_4 3} \approx n^{0.792}$. Since $n\log n = \Omega(n^{0.792 + 0.2})$ and satisfies regularity, Case 3 gives $T(n) = \Theta(n\log n)$.`,
      },
      {
        title: 'Example 2 · Direct Nested Sine DFT vs. Fast Fourier Transform (FFT)',
        problem: String.raw`Computing $N$ frequency bins of a sampled sensor waveform $y[k] = \sum_{n=0}^{N-1} x[n]\sin(2\pi k n / N)$ directly takes $\Theta(N^2)$ multiply-adds, whereas FFT takes $\Theta(N\log_2 N)$. Compare operation counts for $N = 1024$.`,
        solution: String.raw`- Direct nested loops: $1024^2 = 1{,}048{,}576$ operations.
- Recursive FFT ($T(N) = 2T(N/2) + \Theta(N)$): $1024 \times \log_2(1024) = 1024 \times 10 = 10{,}240$ operations — **$102.4\times$ faster**!`,
      },
    ],
    examPitfalls: [
      'Applying the Master Theorem when the gap between $f(n)$ and $n^{\log_b a}$ is only a $\log n$ factor in Case 3 (polynomial gap $\epsilon > 0$ is mandatory!).',
      'Assuming $T(n) = T(n-1) + n$ solves via Master Theorem — subtract-and-conquer uses recursion trees or summation ($\Theta(n^2)$), not $n/b$.',
      'Confusing Big-$O$ (upper bound only) with Big-$\Theta$ (tight upper and lower bound).',
    ],
    practiceQuestions: [
      {
        question: String.raw`What is the time complexity of 'for (i = 1; i < n; i *= 2) for (j = 0; j < n; j++)'?`,
        answer: String.raw`Outer loop runs $\log_2 n$ times, inner loop runs $n$ times $\implies \Theta(n\log n)$.`,
      },
      {
        question: String.raw`Does $2^{n+1} = O(2^n)$ hold true? What about $2^{2n} = O(2^n)$?`,
        answer: String.raw`$2^{n+1} = 2\cdot 2^n = O(2^n)$ is **True** (constant $c=2$), whereas $2^{2n} = (2^n)^2 \ne O(2^n)$ is **False**.`,
      },
      {
        question: String.raw`Give the tight bound for $T(n) = 8T(n/2) + n^2$ (standard Strassen baseline).`,
        answer: String.raw`$n^{\log_2 8} = n^3 > n^2 \implies \Theta(n^3)$ (Case 1).`,
      },
    ],
    nigerianContext:
      'Differentiates scalable backend APIs built by MOUAU CSC graduates from quadratic bottlenecks that stall under peak course-registration traffic.',
  },

  'CSC 301::1': {
    summary:
      'Linear abstract data types (Stacks, Queues, Linked Lists) control sequential insertion/access orders, while Hash Tables deliver $O(1)$ expected key lookup via collision resolution.',
    learningObjectives: [
      'Apply LIFO Stacks to balanced delimiter checking, recursion simulation, and Infix-to-Postfix evaluation.',
      'Implement circular array Queues and Doubly Linked Lists with exact $O(1)$ boundary pointer updates.',
      'Explain hash functions, load factor $\alpha = n/m$, Separate Chaining, and Open Addressing (Linear/Double Hashing).',
      'Analyze why hash performance degrades as $\alpha \to 1$ and when dynamic rehashing triggers.',
    ],
    coreTeaching: String.raw`### 1. Stacks (LIFO), Queues (FIFO) & Linked Lists
- **Stack ('push', 'pop', 'peek'):** All $O(1)$. Used for function call frames, Undo stacks, and Shunting-Yard expression parsing.
- **Circular Queue ('enqueue', 'dequeue'):** Array wrap-around using '(idx + 1) % capacity' avoids $O(n)$ shifting!
- **Singly vs. Doubly Linked List:** $O(1)$ insertion/deletion given node pointer, $O(n)$ indexed lookup; Doubly Linked Lists maintain 'prev' pointers enabling $O(1)$ tail deletion (used in LRU Caches).

### 2. Hash Tables & Collision Resolution
Map arbitrary key $k$ into table slot $h(k) \in \{0, \dots, m-1\}$ (e.g., $k \bmod m$ where $m$ is prime).
- **Separate Chaining:** Each slot holds a linked list. Expected search time $= O(1 + \alpha)$ where $\alpha = n/m$.
- **Open Addressing (Linear Probing):** Probe $(h(k) + i) \bmod m$. Suffers **primary clustering**; deletions require special **Tombstone** markers so probe chains do not break early!`,
    keyFormulasOrRules: [
      String.raw`Circular Queue next index: 'rear = (rear + 1) % N', Full check when '(rear + 1) % N == front'`,
      String.raw`Load Factor: $\alpha = \frac{n}{m}$ (rehash to $2m$ when $\alpha > 0.75$ for Chaining or $> 0.5$ for Open Addressing)`,
      String.raw`Double Hashing probe: $h(k, i) = (h_1(k) + i\cdot h_2(k)) \bmod m$ with $h_2(k) \ne 0$`,
      String.raw`Postfix evaluation: Push operands; on operator pop $b$ then $a$, push $a \text{ op } b$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Evaluating a Postfix Expression via a Stack',
        problem: String.raw`Evaluate the postfix string '5 3 2 * + 8 4 / -' step by step using a LIFO stack.`,
        solution: String.raw`- Push '5', '3', '2' $\to$ Stack '[5, 3, 2]'.
- Read '*': pop '2', '3' $\to 3 \times 2 = 6$, push '6' $\to$ '[5, 6]'.
- Read '+': pop '6', '5' $\to 5 + 6 = 11$, push '11' $\to$ '[11]'.
- Push '8', '4' $\to$ '[11, 8, 4]'.
- Read '/': pop '4', '8' $\to 8 / 4 = 2$, push '2' $\to$ '[11, 2]'.
- Read '-': pop '2', '11' $\to 11 - 2 = 9$, push '9'. Final result $= \mathbf{9}$.`,
      },
      {
        title: 'Example 2 · Open Addressing Linear Probing & Trigonometric Hash Mapping',
        problem: String.raw`Insert keys $17, 24, 31$ into a size-$7$ hash table using $h(k) = k \bmod 7$ with linear probing, and compare with multiplicative hashing using fractional sine $h(k) = \lfloor 7 \cdot |\sin(k)| \rfloor$ for $k=17$ ($\sin 17 \approx -0.9614$).`,
        solution: String.raw`1. **Modulo Linear Probing ($m=7$):**
   - '17 % 7 = 3' $\to$ Slot 3.
   - '24 % 7 = 3' (collision!) $\to$ probe 4 $\to$ Slot 4.
   - '31 % 7 = 3' (collision at 3, 4!) $\to$ probe 5 $\to$ Slot 5.
2. **Irrational-Step Sine Hash for $k=17$:**
   $$h(17) = \lfloor 7 \times 0.9614 \rfloor = \lfloor 6.73 \rfloor = \text{Slot } 6$$
   Because $\pi$ is irrational, integer inputs $k$ scatter across $(0, 1)$ pseudo-uniformly.`,
      },
    ],
    examPitfalls: [
      'Deleting an element from an Open-Addressed hash table by resetting its slot to EMPTY instead of TOMBSTONE — breaking searches for keys placed later along the cluster.',
      'Reversing subtraction/division operands popped from a stack (`a - b` uses the SECOND-popped item minus the FIRST-popped item!).',
      'Updating `head` before linking the new node’s `next` pointer in a linked list, losing the rest of the list.',
    ],
    practiceQuestions: [
      {
        question: String.raw`Convert the infix expression 'A + B * (C - D)' into Postfix notation.`,
        answer: String.raw`'A B C D - * +'.`,
      },
      {
        question: String.raw`What is the load factor $\alpha$ if a 200-bucket hash table holds 150 records?`,
        answer: String.raw`$\alpha = 150 / 200 = 0.75$.`,
      },
      {
        question: String.raw`Why can’t binary search achieve $O(\log n)$ on a sorted singly linked list?`,
        answer: String.raw`Because reaching the middle element takes $O(n)$ pointer hops rather than $O(1)$ array indexing.`,
      },
    ],
    nigerianContext:
      'Underpins fast in-memory Redis caches, expression evaluators, and browser/campus portal session lookup tables.',
  },

  'CSC 301::2': {
    summary:
      'Binary Search Trees (BST) enable ordered $O(h)$ queries, AVL rotations rebalance height strictly to $O(\log n)$, and Binary Heaps manage priority queues in compact arrays.',
    learningObjectives: [
      'Perform Inorder, Preorder, Postorder, and Level-Order traversals as well as BST insertion and 3-case deletion.',
      'Identify AVL balance-factor violations ($|h_L - h_R| > 1$) and fix them using LL, RR, LR, and RL single/double rotations.',
      'Represent a complete Binary Max/Min-Heap inside an array (`left = 2i+1`, `right = 2i+2`) and trace Heapify.',
      'Build a heap in linear $O(n)$ time via bottom-up Floyd Heapify and perform $O(n\log n)$ in-place Heapsort.',
    ],
    coreTeaching: String.raw`### 1. BST Properties & Traversals
In a Binary Search Tree, every node $x$ satisfies $\text{Left} < x < \text{Right}$.
- **Inorder (L–Root–R):** Visits BST keys in **sorted ascending order**.
- **3-Case Deletion:** (1) Leaf $\to$ remove; (2) 1 child $\to$ splice child up; (3) 2 children $\to$ swap with Inorder Successor (minimum of right subtree), then delete successor.

### 2. AVL Self-Balancing Rotations
Balance Factor $\text{BF}(u) = h(u.\text{left}) - h(u.\text{right}) \in \{-1, 0, +1\}$. When insertion causes $|\text{BF}| = 2$ at lowest ancestor $z$:
- **LL ($\text{BF}=+2$, heavy in left-left):** Right Rotation at $z$.
- **RR ($\text{BF}=-2$, heavy in right-right):** Left Rotation at $z$.
- **LR / RL (zig-zag):** Double rotation — rotate child first to straighten, then rotate $z$.

### 3. Binary Heaps (Array Layout, 0-indexed)
For node at index $i$: parent $= \lfloor(i-1)/2\rfloor$, left $= 2i+1$, right $= 2i+2$. Max-Heap enforces $A[\text{parent}] \ge A[\text{child}]$, supporting 'extractMax' in $O(\log n)$ and 'buildHeap' in $\Theta(n)$!`,
    keyFormulasOrRules: [
      String.raw`AVL height bound for $n$ nodes: $h \le 1.44\log_2(n+2)$, guaranteeing $O(\log n)$ worst-case search`,
      String.raw`Heapify down runs in $O(\log n)$; bottom-up 'buildMaxHeap' runs in $\Theta(n)$ (NOT $O(n\log n)$)`,
      String.raw`Inorder + Preorder uniquely reconstructs any binary tree`,
      String.raw`Max nodes in binary tree of height $h$ (root at height 0): $2^{h+1} - 1$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Fixing an LR Imbalance in an AVL Tree',
        problem: String.raw`Insert keys '30, 10, 20' sequentially into an empty AVL tree and trace the balance factor and double rotation.`,
        solution: String.raw`1. Insert '30', then '10' (left child of '30'). Balance at '30' is $1 - 0 = +1$ (OK).
2. Insert '20' (right child of '10'). Now $\text{BF}(30) = 2 - 0 = +2$, while $\text{BF}(10) = 0 - 1 = -1$ (**LR zig-zag**!).
3. **Left Rotate at child '10':** '20' rises to become left child of '30', with '10' as left child of '20' (now LL straight line).
4. **Right Rotate at '30':** '20' becomes root, '10' left child, '30' right child. All $\text{BF} = 0$!`,
      },
      {
        title: 'Example 2 · Building a Priority Min-Heap of Sampled Sine Values',
        problem: String.raw`Given array $A = [0.87, -0.50, 1.00, -1.00, 0.00]$ (sine readings at angles), construct a Min-Heap via bottom-up heapify from index $\lfloor 5/2 \rfloor - 1 = 1$.`,
        solution: String.raw`1. Index 1 ('-0.50', children '-1.00' at 3, '0.00' at 4): swap '-0.50' with smaller child '-1.00' $\implies [-, -1.00, 1.00, -0.50, 0.00]$.
2. Index 0 ('0.87', children '-1.00' at 1, '1.00' at 2): swap '0.87' with '-1.00', then sift '0.87' down past '-0.50' at index 3!
3. Final Min-Heap array: '[-1.00, -0.50, 1.00, 0.87, 0.00]' — minimum reading '-1.00' sits at root 'A[0]' in $O(n)$ work.`,
      },
    ],
    examPitfalls: [
      'Using a single Right Rotation on an LR zig-zag case (leaves the tree equally unbalanced in the opposite direction!).',
      'Confusing Max-Heap property (parent $\ge$ children, NO ordering between left and right siblings!) with BST property (left < root < right).',
      'Using top-down $n$ insertions ($O(n\log n)$) when bottom-up Floyd Heapify builds a heap in $\Theta(n)$.',
    ],
    practiceQuestions: [
      {
        question: String.raw`Which traversal visits nodes of a BST in strictly non-decreasing sorted order?`,
        answer: String.raw`Inorder traversal (Left $\to$ Root $\to$ Right).`,
      },
      {
        question: String.raw`In a 0-indexed array heap, what are the indices of the parent and right child of node index $i = 4$?`,
        answer: String.raw`Parent $= \lfloor(4-1)/2\rfloor = 1$; Right child $= 2(4) + 2 = 10$.`,
      },
      {
        question: String.raw`What is the worst-case search complexity of an unbalanced BST receiving sorted input $1, 2, 3, \dots, n$?`,
        answer: String.raw`$\Theta(n)$ — it degenerates into a linked list.`,
      },
    ],
    nigerianContext:
      'Balanced B-Trees (generalizations of AVL) power database indexes in PostgreSQL/MySQL, while Priority Heaps power job schedulers and network routing queues.',
  },

  'CSC 301::3': {
    summary:
      'Graphs model arbitrary networks using adjacency lists/matrices, traversed in $O(V+E)$ via BFS/DFS, optimized for shortest paths by Dijkstra, and scaled across overlapping subproblems by Dynamic Programming.',
    learningObjectives: [
      'Compare Adjacency Matrix ($O(V^2)$) vs. Adjacency List ($O(V+E)$) representations for dense and sparse graphs.',
      'Execute Breadth-First Search (shortest unweighted hops) and Depth-First Search (topological sort, cycle detection).',
      'Trace Dijkstra’s greedy shortest-path algorithm with a Min-Heap in $O((V+E)\log V)$.',
      'Identify optimal substructure and overlapping subproblems to formulate Top-Down Memoization and Bottom-Up Dynamic Programming tables.',
    ],
    coreTeaching: String.raw`### 1. Graph Representations & Traversals
- **BFS (Queue):** Visits vertices layer-by-layer; guarantees shortest path (fewest edges) in unweighted graphs; $O(V + E)$.
- **DFS (Stack / Recursion):** Explores deep along branches; detects back-edge cycles and computes **Topological Sort** on DAGs via decreasing finish times.

### 2. Dijkstra’s Algorithm (Non-Negative Edge Weights)
Maintain array $dist[v]$ initialized to $\infty$ ($dist[s]=0$) in a Min-Priority Queue. Extract minimum $u$, relax every neighbor $v$:
$$\text{if } dist[u] + w(u,v) < dist[v] \implies dist[v] = dist[u] + w(u,v)$$
*Warning:* Fails on negative edges (use Bellman–Ford $O(VE)$ when negative weights exist).

### 3. Dynamic Programming (DP)
Solve each unique subproblem **once** and store it:
- **0/1 Knapsack:** $dp[i][w] = \max\big(dp[i-1][w],\; v_i + dp[i-1][w - w_i]\big)$ in $\Theta(nW)$.
- **Longest Common Subsequence (LCS):** Match adds $+1$ to diagonal $dp[i-1][j-1]$; mismatch takes $\max(dp[i-1][j], dp[i][j-1])$.`,
    keyFormulasOrRules: [
      String.raw`BFS / DFS Complexity on Adjacency List: $O(V + E)$; on Matrix: $O(V^2)$`,
      String.raw`Dijkstra with Binary Min-Heap: $O((V + E)\log V)$ — requires $w(u,v) \ge 0$`,
      String.raw`Handshaking Lemma (undirected): $\sum_{v \in V} \deg(v) = 2|E|$`,
      String.raw`Greedy vs. DP: Greedy commits to one local choice never revisited; DP evaluates all choices over memoized subproblems`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Tracing Dijkstra’s Shortest Campus Fiber Route',
        problem: String.raw`Campus hubs '{A, B, C, D}' have directed fiber costs: 'A->B(4), A->C(1), C->B(2), B->D(5), C->D(8)'. Find shortest path distances from 'A'.`,
        solution: String.raw`1. Init: 'dist = {A:0, B:∞, C:∞, D:∞}'. Pop 'A(0)': update 'B=4, C=1'.
2. Pop min 'C(1)': relax 'C->B' ($1+2=3 < 4 \implies$ update 'B=3'); relax 'C->D' ($1+8=9 \implies D=9$).
3. Pop min 'B(3)': relax 'B->D' ($3+5=8 < 9 \implies$ update 'D=8').
4. Pop 'D(8)'. Shortest path to 'D' is 'A -> C -> B -> D' with total cost **8**.`,
      },
      {
        title: 'Example 2 · Dynamic Programming for Minimum-Cost Sine Path Interpolation',
        problem: String.raw`Three route stages ($k=1,2,3$) have step penalties proportional to $|\sin(\theta)|$: 'dp[0] = 0', and from stage $k-1$ you can take Path 1 (cost $10\sin 30^\circ = 5$) or Path 2 from $k-2$ (cost $10\sin 90^\circ = 10$). Find 'dp[1], dp[2], dp[3]' for minimum cumulative cost.`,
        solution: String.raw`- 'dp[0] = 0'.
- 'dp[1] = dp[0] + 5 = 5'.
- 'dp[2] = min(dp[1] + 5, dp[0] + 10) = min(10, 10) = 10'.
- 'dp[3] = min(dp[2] + 5, dp[1] + 10) = min(15, 15) = 15'.
Storing 'dp[i]' eliminates exponential $O(2^n)$ branch recomputation!`,
      },
    ],
    examPitfalls: [
      'Running Dijkstra’s algorithm on a graph containing negative edge weights (greedy popping locks in non-optimal distances!).',
      'Using BFS instead of Dijkstra when edge weights are unequal positive costs (BFS counts edge count, NOT sum of weights).',
      'Recomputing DP states recursively without a memo table — turning polynomial $O(nW)$ into exponential $O(2^n)$ runtime.',
    ],
    practiceQuestions: [
      {
        question: String.raw`When should you choose an Adjacency Matrix over an Adjacency List?`,
        answer: String.raw`When the graph is **dense** ($E \approx V^2$) or requires frequent $O(1)$ edge-existence queries '(u, v) in E?'.`,
      },
      {
        question: String.raw`What condition guarantees a directed graph possesses a valid Topological Ordering?`,
        answer: String.raw`It must be a Directed Acyclic Graph (**DAG** — containing zero directed cycles).`,
      },
      {
        question: String.raw`In the 0/1 Knapsack problem with $n = 20$ items and capacity $W = 100$, what is the DP table complexity?`,
        answer: String.raw`$O(nW) = O(2{,}000)$ states (pseudo-polynomial).`,
      },
    ],
    nigerianContext:
      'Powering logistics route optimization in Lagos/Abia delivery fleets, network fiber topology planning, and prerequisite course schedulers.',
  },

  'CSC 411::0': {
    summary:
      'Software engineering processes structure system delivery through SDLC models (Waterfall vs. Agile Scrum) and rigorous Requirements Engineering uniting functional specs, non-functional constraints, and UML design.',
    learningObjectives: [
      'Compare Waterfall, Iterative Prototyping, Spiral, and Agile/Scrum SDLC models by risk and requirement volatility.',
      'Run Scrum ceremonies (Sprint Planning, Daily Stand-up, Sprint Review, Retrospective) using backlogs and velocity.',
      'Distinguish Functional Requirements (what the system does) from Non-Functional Requirements (latency, security, availability).',
      'Model user interactions and system structure via Use Case Diagrams and Sequence/Class Diagrams.',
    ],
    coreTeaching: String.raw`### 1. SDLC Models Compared
- **Waterfall:** Linear sequential phases (Requirements $\to$ Design $\to$ Code $\to$ Test $\to$ Deploy). Best only when specs are frozen and safety-critical.
- **Agile / Scrum:** Time-boxed iterations (**Sprints**, 1–4 weeks) producing potentially shippable increments.
  - Roles: **Product Owner** (prioritizes Product Backlog), **Scrum Master** (removes blockers), **Dev Team**.
  - Metrics: **Story Points**, **Sprint Velocity**, and **Burndown Chart**.

### 2. Requirements Engineering & Testing Pyramid
- **Functional:** *"The portal shall calculate semester GPA using NUC 5.0-point grading."*
- **Non-Functional:** *"95% of API queries shall respond under 200 ms under 2,000 concurrent MOUAU logins."*
- **Verification vs. Validation:** Verification = *"Are we building the product right?"* (specs/unit tests); Validation = *"Are we building the right product?"* (user acceptance).`,
    keyFormulasOrRules: [
      String.raw`Scrum Sprint duration stays fixed (1–4 weeks); scope flexes while quality/Definition of Done never drops`,
      String.raw`MoSCoW Prioritization: Must-have, Should-have, Could-have, Won’t-have`,
      String.raw`Testing Pyramid: Many fast **Unit Tests** -> fewer **Integration Tests** -> targeted **End-to-End (E2E) Tests**`,
      String.raw`Defect Cost Law: Fixing a requirements defect in production costs $10\times\text{–}100\times$ more than during design`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Scrum Velocity & Release Forecast Calculation',
        problem: String.raw`A MOUAU portal team has 120 story points left in its Product Backlog. Over the last 3 two-week Sprints, the team completed 22, 26, and 24 points respectively. Estimate remaining Sprints and weeks.`,
        solution: String.raw`1. Average Sprint Velocity $= \frac{22 + 26 + 24}{3} = 24\text{ story points/Sprint}$.
2. Sprints remaining $= \frac{120}{24} = 5\text{ Sprints}$.
3. Calendar forecast $= 5 \times 2 = 10\text{ weeks}$ (note: partially completed stories earn **0** velocity points until passing Definition of Done!).`,
      },
      {
        title: 'Example 2 · Sinusoidal Workload & Burndown Deviation Modeling',
        problem: String.raw`During a 12-day Sprint starting at $R_0 = 60$ points, actual team output varies cyclically with exam/midweek load: remaining points follow $R(t) = 60 - 5t + 4\sin\left(\frac{2\pi t}{6}\right)$. Check whether the team is ahead or behind the ideal linear burndown ($60 - 5t$) at day $t = 1.5$ and day $t = 4.5$.`,
        solution: String.raw`- At $t = 1.5$: $\sin(\frac{\pi}{2}) = +1 \implies R(1.5) = 52.5 + 4 = 56.5$ vs. ideal $52.5$ (**4 pts behind**).
- At $t = 4.5$: $\sin(\frac{3\pi}{2}) = -1 \implies R(4.5) = 37.5 - 4 = 33.5$ vs. ideal $37.5$ (**4 pts ahead**).`,
      },
    ],
    examPitfalls: [
      'Counting half-finished features toward Sprint Velocity (violates binary Definition of Done).',
      'Treating Agile as "no documentation or planning" — Agile replaces rigid up-front contracts with continuous backlog refinement and working software.',
      'Confusing a Use Case Diagram (actor goals) with a Flowchart (step-by-step control logic).',
    ],
    practiceQuestions: [
      {
        question: String.raw`Who holds final authority over the priority order of items in a Scrum Product Backlog?`,
        answer: String.raw`The **Product Owner**.`,
      },
      {
        question: String.raw`Classify: "All student passwords must be hashed with Argon2id or bcrypt before storage."`,
        answer: String.raw`A **Non-Functional Requirement** (Security).`,
      },
      {
        question: String.raw`What is the main advantage of Test-Driven Development (TDD: Red $\to$ Green $\to$ Refactor)?`,
        answer: String.raw`Forces clear API requirements before coding and leaves a comprehensive automated regression safety net.`,
      },
    ],
    nigerianContext:
      'Used daily across Nigerian engineering teams (Paystack, Moniepoint, Andela alumni startups) and final-year MOUAU CSC 499 software projects.',
  },

  'CSC 411::1': {
    summary:
      'Entity-Relationship (ER) modeling captures real-world entities, attributes, and participation cardinalities cleanly before transforming them into sound relational SQL tables and foreign keys.',
    learningObjectives: [
      'Model strong vs. weak entities, composite/multivalued attributes, and total/partial participation in Crow’s Foot or Chen ER notation.',
      'Translate 1:1, 1:N, and M:N relationships accurately into relational schemas with Primary and Foreign Keys.',
      'Resolve Many-to-Many ($M:N$) relationships using associative junction tables.',
      'Design Superclass/Subtype ISA specialization hierarchies cleanly.',
    ],
    coreTeaching: String.raw`### 1. ER Modeling Constructs
- **Strong Entity:** Possesses its own Primary Key ('Student(matric_no)').
- **Weak Entity:** Relies on an owner entity via a **partial key** + identifying foreign key (e.g., 'ExamSitting(course_code, sitting_no)').
- **Attributes:** Simple vs. Composite ('full_name' $\to$ 'first, last'), Single vs. Multivalued ('phone_numbers' $\to$ separate child table!), Derived ('age' from 'dob').

### 2. ER-to-Relational Mapping Rules
1. **1:N Relationship (One Department has Many Students):** Place the **1-side** primary key ('dept_id') as a **Foreign Key** inside the **N-side** table ('Student').
2. **M:N Relationship (Students enroll in Courses):** Create a **Junction (Bridge) Table** ('Enrollment(matric_no, course_code, grade)') with a composite PK '(matric_no, course_code)'.
3. **1:1 Relationship:** Place the FK on the side with **Total Participation** to eliminate NULL foreign keys.`,
    keyFormulasOrRules: [
      String.raw`Golden Rule of 1:N Mapping: Foreign key ALWAYS migrates to the Many ($N$) side`,
      String.raw`Never store comma-separated multi-valued lists ('"CSC 301, MTH 211"') inside one column — create a child or junction table`,
      String.raw`Entity Integrity: Primary Key columns can NEVER contain 'NULL'`,
      String.raw`Referential Integrity: Every non-null Foreign Key must match an existing parent Primary Key (enforced via 'ON DELETE RESTRICT/CASCADE')`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · MOUAU Course Registration ER-to-Relational Schema',
        problem: String.raw`Transform: One 'College' houses many 'Departments'; each 'Student' belongs to one 'Department' and registers for many 'Courses' ('M:N') recording 'semester_score'. Write exact relational tables and PK/FK annotations.`,
        solution: String.raw`1. 'College(college_id [PK], acronym, name)'
2. 'Department(dept_id [PK], dept_name, college_id [FK -> College])' (1:N $\to$ FK in Department)
3. 'Student(matric_no [PK], full_name, level, dept_id [FK -> Department])' (1:N $\to$ FK in Student)
4. 'Course(course_code [PK], title, units)'
5. 'Enrollment(matric_no [PK, FK], course_code [PK, FK], semester_score)' (Resolves M:N cleanly!).`,
      },
      {
        title: 'Example 2 · Storing Time-Series Sensor Sine Waveforms in a Relational Schema',
        problem: String.raw`An agronomy weather station ('Sensor(sensor_id, location)') logs 1,440 readings/day following $T(t) = 27 + 5\sin(\omega t)$. Should 'readings' be columns 't0..t1439' on 'Sensor', or a normalized child table?`,
        solution: String.raw`Create a 1:N child table 'Telemetry(reading_id [PK], sensor_id [FK], recorded_at, temp_c)'!
Storing 1,440 horizontal columns breaks schema flexibility, while the child table supports any sample frequency ($t$) and fast SQL 'BETWEEN' range indexing.`,
      },
    ],
    examPitfalls: [
      'Putting the Foreign Key on the `1` side of a `1:N` relationship (causes repeating groups or impossible multi-valued cells).',
      'Leaving an `M:N` relationship un-bridged in relational tables instead of creating an associative junction table.',
      'Forgetting composite Primary Key uniqueness on junction tables, allowing a student to register for the exact same course twice in one semester.',
    ],
    practiceQuestions: [
      {
        question: String.raw`In an ER diagram linking 'Lecturer' and 'Department' where each department has exactly 1 HOD ('1:1'), which table should hold 'hod_staff_id'?`,
        answer: String.raw`Place 'hod_staff_id' (UNIQUE FK) inside 'Department', because every Department MUST have an HOD (total participation), avoiding NULLs.`,
      },
      {
        question: String.raw`What constitutes the full Primary Key of a Weak Entity table?`,
        answer: String.raw`Its own Partial Key (discriminator) combined with the Owner Entity’s Primary Key.`,
      },
      {
        question: String.raw`What happens on 'DELETE FROM Course WHERE course_code = 'CSC 411'' if 'Enrollment' uses 'ON DELETE RESTRICT'?`,
        answer: String.raw`The database blocks deletion with a referential integrity error as long as student enrollment rows still reference 'CSC 411'.`,
      },
    ],
    nigerianContext:
      'Direct schema blueprint behind university ERP portals, hospital EMRs, and Nigerian banking ledger tables.',
  },

  'CSC 411::2': {
    summary:
      'Normalization systematically eliminates insertion, update, and deletion anomalies through Functional Dependencies ($X \\to Y$) across 1NF, 2NF, 3NF, and Boyce–Codd Normal Form (BCNF).',
    learningObjectives: [
      'Identify Insertion, Update, and Deletion anomalies caused by redundant unnormalized tables.',
      'Compute attribute closures $X^+$ from a set of Functional Dependencies (FDs) to discover all Candidate Keys.',
      'Decompose schemas rigorously into **1NF** (atomic), **2NF** (no partial deps), **3NF** (no transitive deps), and **BCNF** (every determinant is a superkey).',
      'Verify Lossless-Join and Dependency-Preserving decompositions.',
    ],
    coreTeaching: String.raw`### 1. Functional Dependencies & Attribute Closure
$X \to Y$ means knowing $X$ uniquely determines $Y$. A set $K$ is a **Superkey** if $K^+ = R$ (all attributes), and a **Candidate Key** if no proper subset of $K$ is a superkey.

### 2. Normal Forms Progression
| Normal Form | Condition to Satisfy | Anomaly Eliminated |
| :--- | :--- | :--- |
| **1NF** | Every cell holds a single **atomic** value; no repeating groups | Multi-valued columns |
| **2NF** | In 1NF + **no Partial Dependency** (non-prime attr depends on PART of a composite key) | Redundant info tied to half a key |
| **3NF** | In 2NF + **no Transitive Dependency** ($A \to B \to C$ for non-prime $B, C$) | Indirect non-key dependencies |
| **BCNF** | For every non-trivial FD $X \to Y$, $X$ MUST be a **Superkey** | Overlapping candidate-key anomalies |`,
    keyFormulasOrRules: [
      String.raw`Singleton PK tables in 1NF are AUTOMATICALLY in 2NF (no partial subset of a 1-attribute key exists!)`,
      String.raw`3NF formal test for $X \to A$: EITHER $X$ is a superkey OR $A$ is a prime attribute (part of SOME candidate key)`,
      String.raw`BCNF formal test for $X \to A$: $X$ MUST be a superkey (stricter than 3NF; lossless always, may drop dependency preservation)`,
      String.raw`Lossless-Join check for $R = R_1 \cup R_2$: $(R_1 \cap R_2) \to R_1$ OR $(R_1 \cap R_2) \to R_2$`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · Normalizing `CourseAllocation` Step-by-Step to BCNF',
        problem: String.raw`Given 'R(Matric, Course, StudentName, Units, Lecturer)' with FDs: '{Matric -> StudentName}', '{Course -> Units, Lecturer}', and '{Matric, Course -> ALL}'. Identify Candidate Key, diagnose normal form, and normalize to 3NF/BCNF.`,
        solution: String.raw`1. **Candidate Key:** Only '{Matric, Course}' (neither alone determines the other).
2. **Current Form:** 1NF only — 'StudentName' depends partially on 'Matric', and 'Units, Lecturer' depend partially on 'Course' (violates 2NF!).
3. **Decompose (Eliminate Partial Dependencies):**
   - 'Student(Matric [PK], StudentName)' (BCNF)
   - 'CourseInfo(Course [PK], Units, Lecturer)' (BCNF)
   - 'Registration(Matric [PK], Course [PK])' (BCNF)
Every determinant ('Matric', 'Course') is now a superkey of its own table — **BCNF achieved** with lossless joins!`,
      },
      {
        title: 'Example 2 · Closure & 3NF vs. BCNF Check on Signal Calibration Data',
        problem: String.raw`A lab table 'Calib(Sensor, Freq, Gain)' has FDs '{Sensor, Freq -> Gain}' (Gain tracks $20\sin(\text{Freq})$ per sensor) and '{Gain -> Freq}'. Find Candidate Keys and test 3NF vs. BCNF.`,
        solution: String.raw`1. Closure of '{Sensor, Freq}^+ = {Sensor, Freq, Gain}' and '{Sensor, Gain}^+ = {Sensor, Gain, Freq}' $\implies$ TWO Candidate Keys ('{Sensor, Freq}' and '{Sensor, Gain}'). All 3 attributes are **prime**!
2. Test 'Gain -> Freq': Right side ('Freq') is prime, so **3NF PASSES**. However, 'Gain' is NOT a superkey, so **BCNF FAILS**.`,
      },
    ],
    examPitfalls: [
      'Calling a table in 2NF when a composite key `{A, B}` allows `{A -> C}` for non-prime `C` — partial dependency fails 2NF.',
      'Stopping at 3NF when decomposing into BCNF splits a functional dependency unless you specifically choose dependency-preserving 3NF.',
      'Assuming two tables joined on a non-key column is lossless (creates spurious fake rows!).',
    ],
    practiceQuestions: [
      {
        question: String.raw`If relation 'R(A, B, C, D)' has single-column key 'A' and FDs '{A -> B, B -> C, C -> D}', what is the highest normal form 'R' currently satisfies?`,
        answer: String.raw`**2NF** (no partial key dependencies since key is single column 'A', but 'A -> B -> C' is a transitive dependency violating 3NF).`,
      },
      {
        question: String.raw`Does BCNF always guarantee a Lossless-Join decomposition?`,
        answer: String.raw`Yes, lossless-join decomposition into BCNF always exists (though dependency preservation is not always guaranteed).`,
      },
      {
        question: String.raw`When do engineers intentionally **denormalize** a 3NF schema in real production databases?`,
        answer: String.raw`In read-heavy analytical warehouses (OLAP) or caching views to avoid expensive multi-table 'JOIN' latency.`,
      },
    ],
    nigerianContext:
      'Prevents inconsistent student tuition balances and duplicated staff records inside Nigerian university and bank SQL backends.',
  },

  'CSC 411::3': {
    summary:
      'SQL expresses declarative set queries (`SELECT-JOIN-GROUP BY-HAVING`), while ACID database transactions and Two-Phase Locking protect concurrent multi-user data integrity.',
    learningObjectives: [
      'Write complex multi-table SQL queries using `INNER`/`LEFT JOIN`, subqueries, `GROUP BY`, and `HAVING`.',
      'Distinguish `WHERE` (row pre-filtering) from `HAVING` (post-aggregation group filtering).',
      'Explain all four **ACID** transaction guarantees (Atomicity, Consistency, Isolation, Durability).',
      'Diagnose concurrency anomalies (Dirty Read, Non-Repeatable Read, Phantom Read) and Strict 2PL / Deadlock handling.',
    ],
    coreTeaching: String.raw`### 1. SQL Query Execution Order
Although written 'SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY', SQL executes logically as:
1. 'FROM' / 'JOIN' (combine tables)
2. 'WHERE' (filter individual rows BEFORE grouping)
3. 'GROUP BY' + Aggregates ('COUNT, SUM, AVG, MAX')
4. 'HAVING' (filter grouped buckets!)
5. 'SELECT' $\to$ 'ORDER BY' $\to$ 'LIMIT'

### 2. Transactions, ACID & Concurrency Control
- **Atomicity:** All operations commit together or rollback completely (Write-Ahead Log Undo).
- **Consistency:** Moves database from one valid constraint state to another.
- **Isolation:** Concurrent transactions produce the same final state as some **serial** schedule (**Conflict Serializability** checked via acyclic Precedence Graph!).
- **Durability:** Committed writes survive power outage via WAL Redo logs.
**Strict Two-Phase Locking (2PL):** Acquire S (Shared read) or X (Exclusive write) locks during growing phase; hold **all X-locks until COMMIT/ABORT** to prevent cascading aborts.`,
    keyFormulasOrRules: [
      String.raw`Filter individual rows in 'WHERE'; filter aggregate metrics ('HAVING AVG(score) >= 70') in 'HAVING'`,
      String.raw`Always use 'LEFT JOIN' + 'IS NULL' (or 'NOT EXISTS') rather than 'NOT IN' when NULLs might exist`,
      String.raw`Conflict Serializability: Two operations conflict iff different transactions, same data item, and at least one is a WRITE`,
      String.raw`Prevent Deadlock in 2PL by ordering lock acquisition or running Wait-Die / Wound-Wait timestamps`,
    ],
    workedExamples: [
      {
        title: 'Example 1 · SQL Departmental GPA Aggregation & Filtering Query',
        problem: String.raw`Given 'Student(matric, dept, cgpa)' and 'Dept(dept_id, name)', write an SQL query listing every department having **at least 20 students** whose average CGPA exceeds '3.50', ordered highest average first.`,
        solution: String.raw`Query logic:
'''sql
SELECT d.name, COUNT(s.matric) AS num_students, AVG(s.cgpa) AS avg_cgpa
FROM Dept d
JOIN Student s ON d.dept_id = s.dept
GROUP BY d.dept_id, d.name
HAVING COUNT(s.matric) >= 20 AND AVG(s.cgpa) > 3.50
ORDER BY avg_cgpa DESC;
'''
Notice 'HAVING' filters groups *after* 'COUNT' and 'AVG' execute!`,
      },
      {
        title: 'Example 2 · Diagnosing Concurrent Conflict Serializability & Sinusoidal Load Spikes',
        problem: String.raw`Check whether schedule $S: R_1(X), W_2(X), W_1(X)$ is conflict-serializable. (Assume portal transaction rate fluctuates as $\lambda(t) = 500 + 300\sin(\pi t/12)$ tx/s peaking at noon.)`,
        solution: String.raw`Check conflicting pairs on item $X$:
1. $R_1(X) \prec W_2(X)$ $\implies$ edge $T_1 \to T_2$.
2. $W_2(X) \prec W_1(X)$ $\implies$ edge $T_2 \to T_1$.
The precedence graph contains cycle $T_1 \leftrightarrow T_2$! Therefore $S$ is **NOT conflict-serializable** (Dirty/Lost Update hazard) — Strict 2PL blocks $T_2$'s write until $T_1$ finishes.`,
      },
    ],
    examPitfalls: [
      'Putting aggregate functions like `COUNT(*) > 5` inside the `WHERE` clause (SQL rejects it because grouping hasn’t happened yet!).',
      'String-concatenating user input directly into SQL queries instead of using parameterized queries (opens fatal SQL Injection!).',
      'Lowering isolation level blindly to `READ UNCOMMITTED` on financial ledgers, causing Dirty Reads and balance corruption.',
    ],
    practiceQuestions: [
      {
        question: String.raw`What is the difference between 'COUNT(*)' and 'COUNT(column_name)' in SQL?`,
        answer: String.raw`'COUNT(*)' counts every row including NULLs; 'COUNT(column_name)' ignores rows where that column is 'NULL'.`,
      },
      {
        question: String.raw`Which ACID property is guaranteed by Write-Ahead Logging (WAL) Redo recovery after a sudden NEPA power outage?`,
        answer: String.raw`**Durability** (and Undo ensures **Atomicity** for uncommitted transactions).`,
      },
      {
        question: String.raw`Under 'REPEATABLE READ' isolation, what anomaly can still occur in SQL standard unless gap/range locks are used?`,
        answer: String.raw`**Phantom Reads** (newly inserted rows matching a 'WHERE' range appear on a second query).`,
      },
    ],
    nigerianContext:
      'ACID serializability and parameterized SQL protect Nigerian fintech settlement transfers (NIBSS/Paystack) and university portal registrations from double-charges.',
  },
};
