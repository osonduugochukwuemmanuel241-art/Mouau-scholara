import type { ModuleSeed } from './types';

export const SGS2_TEACHINGS: Record<string, ModuleSeed> = {
  'GST 127::0': {
    summary:
      'Modern science emerged cumulatively from ancient Egyptian surveying/medicine, Babylonian base-60 astronomy, Indian/Chinese mathematics and inventions, Greek axiomatic reasoning, and Islamic Golden Age experimental optics.',
    learningObjectives: [
      'Define science as an empirical, systematic, testable, and self-correcting enterprise.',
      'Credit mathematical, astronomical, and medical innovations in Egypt, Babylon, India, and China.',
      'Explain how Islamic Golden Age scholars (Al-Khwarizmi, Ibn al-Haytham) bridged antiquity to modern science.',
      'Contrast Aristotelian natural philosophy with Galileo and Newton’s quantitative revolution.',
    ],
    coreTeaching: String.raw`### 1. Cumulative Cross-Cultural Origins of Science
Science derives from Latin *scientia* ("knowledge") and grew across multiple civilizations:
| Civilization | Key Scientific Contributions | Landmark Figures / Artifacts |
| :--- | :--- | :--- |
| **Ancient Egypt** | Surveying geometry (Nile floods), 365-day solar calendar, clinical trauma surgery | *Edwin Smith Papyrus*, Imhotep |
| **Mesopotamia** | Base-60 (sexagesimal) arithmetic ($360^\circ$, $60\text{ min}$), eclipse tables | Babylonian clay tablets |
| **India & China** | Decimal place value + **Zero**, sine (*jya*) tables, compass, paper, seismoscope | Aryabhata, Zhang Heng, Shen Kuo |
| **Classical Greece** | Axiomatic geometry, hydrostatics, deductive syllogisms | Euclid, Archimedes, Aristotle |
| **Islamic Golden Age** | **Algebra (*Al-Jabr*)**, experimental **Optics** (*Book of Optics*), medicine | Al-Khwarizmi, **Ibn al-Haytham**, Ibn Sina |

### 2. The Scientific Revolution (16th–17th Century)
- **Copernicus (1543):** Placed the Sun at the center (Heliocentrism), overturning Ptolemy’s geocentric epicycles.
- **Galileo Galilei:** Paired telescopic observations with controlled inclined-plane timing quantified mathematically.
- **Isaac Newton (*Principia*, 1687):** Unified earthly mechanics and planetary orbits via three laws of motion and universal gravitation ($F = G m_1 m_2 / r^2$).`,
    keyFormulasOrRules: [
      'Ibn al-Haytham (Alhazen, c. 1021) championed controlled experimental verification centuries before Francis Bacon',
      'Aryabhata (5th-century India) constructed early half-chord **sine** tables (*jya*)',
      'Babylonian base-60 survives today in 60 seconds/minute, 60 minutes/hour, and $360^\circ$ circles',
      'Scientific Revolution shifted explanation from Aristotelian "purpose" to quantitative physical laws',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Aristotle vs. Galileo on Falling Bodies',
        problem: String.raw`Contrast Aristotle's qualitative view of falling objects with Galileo's inclined-plane experiment.`,
        solution: String.raw`1. **Aristotle:** Believed heavier bodies fall faster in direct proportion to weight without controlling air drag.
2. **Galileo:** Rolled spheres down smooth grooved ramps (diluting gravity by $\sin\theta$) timed by water clocks, showing all masses accelerate equally ($s \propto t^2$) in the absence of drag.`,
      },
      {
        title: 'Example 2 · Galileo’s Ramp Sine Dilution Calculation',
        problem: String.raw`If Galileo tilted a ramp at $\theta = 5.74^\circ$ ($\sin 5.74^\circ \approx 0.10$), compute down-ramp acceleration ($g = 9.8\text{ m/s}^2$) and time to travel $2.0\text{ m}$ from rest.`,
        solution: String.raw`$a = g\sin\theta = 9.8(0.10) = 0.98\text{ m/s}^2$. Using $s = \frac{1}{2}at^2 \implies t = \sqrt{\frac{2(2.0)}{0.98}} \approx 2.02\text{ s}$ (vs. $0.64\text{ s}$ in vertical drop), making water-clock timing feasible!`,
      },
    ],
    examPitfalls: [
      'Claiming modern science started exclusively in 16th-century Europe while ignoring African, Asian, and Islamic contributions.',
      'Confusing **Ptolemy** (Earth-centered Geocentric) with **Copernicus** (Sun-centered Heliocentric).',
      'Equating technology (toolmaking) with pure science (explaining natural laws).',
    ],
    practiceQuestions: [
      {
        question: 'Which Islamic Golden Age scholar pioneered experimental verification in optics?',
        answer: '**Ibn al-Haytham (Alhazen)** (*Kitab al-Manazir* / *Book of Optics*).',
      },
      {
        question: 'Which ancient civilization gave us the 60-minute hour and 360-degree circle?',
        answer: '**Ancient Mesopotamia / Babylon** (via base-60 sexagesimal math).',
      },
      {
        question: 'Name two pre-colonial Nigerian scientific/technological traditions.',
        answer: '**Nok iron smelting** (c. 500 BC) and **Igbo-Ukwu lost-wax leaded bronze metallurgy** (9th century AD).',
      },
    ],
    nigerianContext:
      'Reminds MOUAU students that pre-colonial African iron/bronze metallurgy and agriculture reflect deep indigenous empirical traditions.',
  },

  'GST 127::1': {
    summary:
      'Scientific inquiry integrates inductive observation (specifics to general law) and deductive prediction (general law to testable particulars) inside controlled, replicated experiments.',
    learningObjectives: [
      'Execute the stages of the Scientific Method from observation to peer review.',
      'Contrast Inductive Reasoning (probabilistic) with Deductive Reasoning (valid certainty).',
      'Distinguish Hypothesis, Scientific Law, and Scientific Theory accurately.',
      'Identify Independent, Dependent, Control variables, and Control Groups in experiments.',
    ],
    coreTeaching: String.raw`### 1. The Hypothetico-Deductive Method
1. **Observation & Question** -> 2. **Testable, Falsifiable Hypothesis** -> 3. **Controlled Experiment** (manipulate one Independent Variable $X$, measure Dependent Variable $Y$, hold Controls constant against an untreated Control Group) -> 4. **Statistical Analysis & Peer Review**.

### 2. Induction vs. Deduction
- **Inductive Reasoning:** Specific observations -> General pattern (*"500 field plots with NPK yielded higher maize; therefore NPK boosts maize yield"*). Yields probability, faces Hume's Problem of Induction.
- **Deductive Reasoning:** General rule -> Specific prediction (*"All ruminants have a rumen; WAD goats are ruminants; therefore WAD goats have a rumen"*). Valid form guarantees truth if premises hold.

### 3. Hypothesis vs. Law vs. Theory
| Concept | Role in Science | Example |
| :--- | :--- | :--- |
| **Hypothesis** | Tentative, specific testable prediction | *"Biochar raises Ultisol pH by 0.5 units."* |
| **Scientific Law** | Concise mathematical/descriptive **pattern** ("what") | Boyle’s Law ($PV = k$), Ohm’s Law ($V = IR$) |
| **Scientific Theory** | Broad, well-tested **explanatory framework** ("why") | Germ Theory of Disease, Cell Theory |`,
    keyFormulasOrRules: [
      'A **Theory** never "graduates" into a **Law** — Laws describe patterns; Theories explain underlying mechanisms!',
      'Independent Variable = manipulated cause; Dependent Variable = measured response',
      'Control Group receives zero treatment under identical environmental conditions',
      'Problem of Induction (Hume): Finite positive cases never logically guarantee absolute future certainty',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Designing a Controlled Neem Biopesticide Trial',
        problem: String.raw`Test whether neem extract controls maize stalk borer. Specify variables and control.`,
        solution: String.raw`- **Independent Variable:** Neem concentration ($0\%, 5\%, 10\%$).
- **Dependent Variable:** Larval mortality (%) and undamaged stalk count after 14 days.
- **Control Group:** Plain-water spray ($0\%$) on randomized plots.
- **Controlled Variables:** Maize cultivar, soil type, spacing, and irrigation.`,
      },
      {
        title: 'Example 2 · Inductive Fit & Deductive Prediction of Canopy Temperature',
        problem: String.raw`Readings at $t = 0, 3, 6, 9, 12\text{ h}$ past sunrise yield excess leaf temperatures $0, 4.2, 6.0, 4.2, 0^\circ\text{C}$. Fit a sine law inductively and make a deductive prediction for $t = 2\text{ h}$.`,
        solution: String.raw`Inductive fit: $\Delta T(t) = 6.0\sin\left(\frac{\pi t}{12}\right)$. Deductive prediction at $t=2$: $6.0\sin(\pi/6) = 3.0^\circ\text{C}$. Testing $t=2$ either corroborates or refines the model.`,
      },
    ],
    examPitfalls: [
      'Claiming *"a theory turns into a law once proved"*.',
      'Reversing Induction (Specific -> General) and Deduction (General -> Specific).',
      'Writing unfalsifiable hypotheses that cannot be experimentally tested.',
    ],
    practiceQuestions: [
      {
        question: 'Explain why a Scientific Theory does not turn into a Scientific Law.',
        answer: '**Laws** describe observable mathematical/empirical relationships, while **Theories** explain *why* and *how* mechanisms operate.',
      },
      {
        question: 'Classify: "All tested copper wires conducted electricity; hence all copper wires conduct electricity."',
        answer: '**Inductive reasoning**.',
      },
      {
        question: 'Why is a Control Group indispensable in trials?',
        answer: 'It establishes an **untreated baseline** so observed effects can be isolated to the independent variable alone.',
      },
    ],
    nigerianContext:
      'Randomization, replication, and control plots underpin all MOUAU undergraduate and postgraduate thesis trials.',
  },

  'GST 127::2': {
    summary:
      'Karl Popper demarcated science from pseudoscience via falsifiability (risky refutable predictions), while Thomas Kuhn showed science progresses through Normal Science puzzle-solving punctuated by Crises and Paradigm Shifts.',
    learningObjectives: [
      'Apply Popper’s Falsifiability criterion to separate genuine science from pseudoscience.',
      'Trace Kuhn’s cycle: Pre-Science -> Normal Science -> Anomalies -> Crisis -> Paradigm Shift.',
      'Compare Popper’s continuous falsificationism with Kuhn’s revolutionary discontinuities.',
      'Explain Kuhn’s concept of incommensurability across rival paradigms.',
    ],
    coreTeaching: String.raw`### 1. Karl Popper: Falsifiability & Critical Rationalism
- **Demarcation Problem:** What separates astronomy from astrology, or physics from unfalsifiable dogma?
- **Falsifiability:** A theory is scientific **only if** it forbids some observable outcomes and risks refutation (*"No number of white swans proves all swans are white, but one black swan falsifies it"*).

### 2. Thomas Kuhn: Paradigms & Revolutions
- **Paradigm:** Shared worldview, textbooks, instruments, and standards defining a discipline.
- **Normal Science:** Routine puzzle-solving *inside* the accepted paradigm.
- **Anomaly & Crisis:** Stubborn anomalies accumulate until trust fractures.
- **Paradigm Shift (Scientific Revolution):** A new incompatible (**incommensurable**) paradigm replaces the old (e.g., Ptolemy -> Copernicus; Phlogiston -> Lavoisier Oxygen).

### 3. Comparison Matrix
| Aspect | Karl Popper | Thomas Kuhn |
| :--- | :--- | :--- |
| **Hallmark of Science** | **Falsifiability** (risky tests) | Shared **Paradigm** enabling puzzle-solving |
| **Handling Anomalies** | Refute/reject theory swiftly | Treat initially as unsolved puzzles until Crisis |
| **Trajectory** | Steady error-elimination | Stable eras interrupted by **Revolutions** |`,
    keyFormulasOrRules: [
      'Falsifiable ≠ False — Einstein’s Relativity is both well-supported AND falsifiable',
      'Kuhn Cycle: Pre-Science -> Normal Science -> Anomaly -> Crisis -> Scientific Revolution',
      'Incommensurability: Rival paradigms redefine fundamental terms and standards',
      'Ad hoc excuses saved collapsing theories artificially—Popper condemned them',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Testing Statements for Falsifiability',
        problem: String.raw`Classify: (A) *"It will either rain or not rain tomorrow."* vs. (B) *"Pure water boils at $100^\circ\text{C}$ at $1\text{ atm}$."*`,
        solution: String.raw`**A** is a logical tautology (**unfalsifiable**). **B** forbids any boiling point other than $100^\circ\text{C}$ at $1\text{ atm}$, so a thermometer experiment can refute it (**falsifiable & scientific**).`,
      },
      {
        title: 'Example 2 · Solar Starlight Deflection Test (1919 Eclipse)',
        problem: String.raw`Newtonian mechanics predicted deflection $\alpha_N = 0.875''$ while General Relativity predicted double ($1.75''$). How did Eddington's 1919 eclipse measurement illustrate both Popper and Kuhn?`,
        solution: String.raw`Measuring $\approx 1.75''$ **falsified** the Newtonian prediction (**Popper's risky test**) and catalyzed a **Paradigm Shift** from Newtonian absolute space to Einsteinian curved spacetime (**Kuhn's revolution**).`,
      },
    ],
    examPitfalls: [
      'Thinking "falsifiable" means "proven false".',
      'Ignoring **Normal Science** when summarizing Kuhn.',
      'Assuming Popper and Kuhn agree—Kuhn criticized naive falsificationism for overlooking real scientific communities.',
    ],
    practiceQuestions: [
      {
        question: 'Why does Karl Popper classify astrology as pseudoscience?',
        answer: 'Its statements are vague and retrofitted so **no observation can ever falsify them**.',
      },
      {
        question: 'What triggers a Scientific Revolution in Thomas Kuhn’s model?',
        answer: 'Accumulated stubborn **anomalies** causing a **Crisis** inside Normal Science.',
      },
      {
        question: 'Give one historical example of a Paradigm Shift.',
        answer: 'Replacing **Phlogiston theory** with **Oxygen combustion**, or **Geocentric** with **Heliocentric astronomy**.',
      },
    ],
    nigerianContext:
      'Encourages Nigerian researchers to report honest negative results and unexpected anomalies rather than concealing them.',
  },

  'GST 127::3': {
    summary:
      'Science and technology accelerate food security, clean energy, and public health, provided researchers uphold strict ethics (no FFP misconduct, 3Rs animal welfare) and sustainable appropriate technology.',
    learningObjectives: [
      'Differentiate Pure Science, Applied Science, and Appropriate Technology.',
      'Apply ethical rules against Fabrication, Falsification, and Plagiarism (FFP) and the 3Rs.',
      'Connect Nigerian STI to UN Sustainable Development Goals (SDGs 2, 6, 7, 9, 13).',
      'Evaluate trade-offs in environmental stewardship and dual-use technologies.',
    ],
    coreTeaching: String.raw`### 1. Science, Technology & Appropriate Design
- **Pure Science:** Seeks fundamental laws. **Applied Science / Technology:** Builds practical machines, vaccines, software, and crop varieties.
- **Appropriate Technology:** Solutions tailored to local climate, maintenance skills, affordability, and ecology (e.g., locally fabricated solar grain dryers vs. unserviceable imported diesel plants).

### 2. Research Ethics & Misconduct
- **FFP Misconduct:** **Fabrication** (inventing fake data), **Falsification** (manipulating/omitting inconvenient data), **Plagiarism** (stealing ideas/text).
- **Animal Research 3Rs:** **Replacement** (use models/cell lines), **Reduction** (minimum sample size), **Refinement** (minimize distress).

### 3. Sustainable Development
Brundtland (1987): *"Meeting present needs without compromising future generations' ability to meet theirs"* — balancing **People (Social Equity)**, **Planet (Environment)**, and **Profit (Economic Viability)** across SDGs.`,
    keyFormulasOrRules: [
      'FFP = Fabrication, Falsification, Plagiarism (zero tolerance in academia)',
      '3Rs = Replacement, Reduction, Refinement',
      '3 Sustainability Pillars: Economic + Social + Environmental',
      'Precautionary Principle requires safety evidence before unleashing persistent ecological hazards',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Selecting Appropriate Agro-Processing Tech',
        problem: String.raw`Compare an imported complex diesel peeler vs. a locally weldable solar-assisted cassava peeler for rural Abia cooperatives.`,
        solution: String.raw`The local solar-assisted machine uses locally sourced bearings/motors, cuts fossil emissions (SDG 7 & 13), and keeps repair jobs inside Nigeria—embodying **Appropriate & Sustainable Technology**.`,
      },
      {
        title: 'Example 2 · Sizing Clean Solar Clinic Power via Sine Curve',
        problem: String.raw`A health-post solar array yields $P(t) = 4.0\sin\left(\frac{\pi(t - 6)}{12}\right)\text{ kW}$ ($6\text{ am}$ to $6\text{ pm}$). Find output at $10\text{ am}$ ($t=10$).`,
        solution: String.raw`$P(10) = 4.0\sin(\pi/3) \approx 3.46\text{ kW}$. Battery storage must bridge evening/night hours when output drops to $0$.`,
      },
    ],
    examPitfalls: [
      'Reducing sustainability solely to "planting trees"—it requires economic and social viability too.',
      'Confusing **Fabrication** (inventing fake readings) with **Falsification** (tweaking/cherry-picking real readings).',
      'Ignoring dual-use cybersecurity/AI risks in technology deployment.',
    ],
    practiceQuestions: [
      {
        question: 'Name the three acts classified as FFP research misconduct.',
        answer: '**Fabrication, Falsification, and Plagiarism**.',
      },
      {
        question: 'What are the 3Rs of ethical animal experimentation?',
        answer: '**Replacement, Reduction, and Refinement**.',
      },
      {
        question: 'State the three pillars of Sustainable Development.',
        answer: '**Economic viability, Social equity, and Environmental protection**.',
      },
    ],
    nigerianContext:
      'Directly reflects MOUAU’s mandate uniting agriculture, engineering, and sustainable rural development across Nigeria.',
  },

  'GST 212::0': {
    summary:
      'Peace spans negative peace (absence of war) and positive peace (social justice), while conflict theories explain disputes via human needs, relative deprivation, and structural/cultural violence.',
    learningObjectives: [
      'Contrast Galtung’s Negative Peace vs. Positive Peace and Direct, Structural, and Cultural Violence.',
      'Explain Frustration-Aggression, Human Needs, Relative Deprivation, and Eco-Scarcity theories.',
      'Distinguish functional (constructive) conflict from destructive violent conflict.',
      'Map conflict lifecycle stages from latent tension to post-conflict peacebuilding.',
    ],
    coreTeaching: String.raw`### 1. Galtung’s Peace & Violence Framework
- **Negative Peace:** Absence of active fighting or gunfire (fragile truce).
- **Positive Peace:** Presence of justice, equity, clean water, jobs, and respected rights.
- **Violence Triangle:** **Direct Violence** (physical assault/war) + **Structural Violence** (poverty/exclusion built into unfair laws/institutions) + **Cultural Violence** (stereotypes justifying abuse).

### 2. Core Theories of Conflict
| Theory | Theorist | Core Mechanism |
| :--- | :--- | :--- |
| **Frustration-Aggression** | Dollard et al. | Blocked goals generate frustration leading to aggression |
| **Human Needs** | John Burton | Denial of non-negotiable identity/security needs fuels deep conflict |
| **Relative Deprivation** | Ted Gurr | Gap between expectations and reality sparks mobilization |
| **Eco-Scarcity** | Homer-Dixon | Shrinking arable land, water, and grazing intensify rivalry |`,
    keyFormulasOrRules: [
      'Negative Peace = No shooting; Positive Peace = Social justice + equity',
      'Violence = Direct + Structural + Cultural',
      'Conflict Lifecycle: Latent -> Confrontation -> Crisis -> Hurting Stalemate -> Peacebuilding',
      'Non-violent functional conflict exposes grievances and drives institutional reform',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Applying Galtung’s Triangle to a Community Protest',
        problem: String.raw`Unemployed youths blockade an unbuilt highway, sparking clashes. Classify Direct, Structural, and Cultural violence.`,
        solution: String.raw`**Structural:** Years of infrastructure neglect & job exclusion. **Cultural:** Dismissive stereotyping of youths. **Direct:** Physical clashes & tear gas. **Positive Peace** requires fixing jobs and roads, not curfews alone.`,
      },
      {
        title: 'Example 2 · Escalation Timing Window via Sine Tension Curve',
        problem: String.raw`If communal tension follows $T(t) = 50 + 35\sin\left(\frac{\pi t}{6}\right)$ ($0 \le t \le 6$ months), compare early intervention ($t=1$) vs. crisis peak ($t=3$).`,
        solution: String.raw`At $t=1$, tension is moderate ($67.5$), allowing low-cost dialogue; at $t=3$, tension peaks at $85$ (full crisis). Early preventive diplomacy saves lives and funds.`,
      },
    ],
    examPitfalls: [
      'Equating peace exclusively with military ceasefires (**negative peace**).',
      'Assuming all conflict is destructive—managed non-violent conflict drives justice.',
      'Confusing **John Burton** (Human Needs) with **Johan Galtung** (Structural Violence).',
    ],
    practiceQuestions: [
      {
        question: 'Distinguish Negative Peace from Positive Peace.',
        answer: '**Negative peace** is merely absence of direct violence; **positive peace** adds structural justice, equity, and harmonious institutions.',
      },
      {
        question: 'Define Structural Violence.',
        answer: 'Systemic harm embedded inside social/economic institutions (poverty, unequal clinics/schools) preventing people from meeting basic needs.',
      },
      {
        question: 'What is Ted Gurr’s Relative Deprivation?',
        answer: 'Discontent arising from the gap between citizens’ **expected rightful outcomes** and **actual lived conditions**.',
      },
    ],
    nigerianContext:
      'Equips graduates serving across Nigeria via NYSC and extension offices to diagnose structural grievances peacefully.',
  },

  'GST 212::1': {
    summary:
      'Nigerian communal and resource disputes stem from shrinking land/water corridors, boundary ambiguity, chieftaincy rivalries, and indigene-settler politics—best analyzed by mapping actors, positions, and underlying interests.',
    learningObjectives: [
      'Classify conflicts across interpersonal, intra-group, inter-group, and national levels.',
      'Diagnose resource, identity, information, and structural causes in Nigerian disputes.',
      'Distinguish surface Positions from deeper Interests in conflict mapping.',
      'Analyze farmer-pastoralist and land-boundary drivers with practical de-escalation measures.',
    ],
    coreTeaching: String.raw`### 1. Root Drivers of Conflict (Moore’s Circle)
- **Resource/Interest:** Grazing routes, fertile land, mineral royalties, budgets.
- **Identity/Value:** Indigene-settler divides, chieftaincy rotation, sectarian politics.
- **Information:** Rumours, fake news, missing survey beacons.
- **Structural:** Climate desertification, population pressure, weak rural policing.

### 2. Positions vs. Interests
- **Position:** Rigid public demand (*"Leave our valley forever!"*).
- **Interest:** Underlying practical need (*"Protect our dry-season farms & clean water"* vs. *"Keep cattle watered & fed"*). Focusing on **interests** unlocks shared solutions (fenced corridors, water troughs, rapid compensation).`,
    keyFormulasOrRules: [
      'Conflict Map tracks Primary Parties, Secondary Allies, and Spoilers (who profit from unrest)',
      'Positions = Rigid demands; Interests = Deeper survival/economic needs',
      'Many disputes labeled "ethnic/religious" originate in **land, water, or political exclusion**',
      'Clear cadastral boundaries and transparent communication neutralize Information Conflicts',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Mapping Farmer–Pastoralist Interests',
        problem: String.raw`Convert opposing rigid positions over dry-season stream access into an integrative compromise.`,
        solution: String.raw`Address **both interests** simultaneously: designate separated livestock watering troughs downstream, demarcate crop-safe transit lanes, and empower joint community committees to enforce instant fair compensation.`,
      },
      {
        title: 'Example 2 · Seasonal Dry-Spell Resource Stress Curve',
        problem: String.raw`Pasture scarcity peaks when $S(m) = 50 - 35\sin\left(\frac{\pi(m-4)}{6}\right)$ is highest. Which month sees maximum stress?`,
        solution: String.raw`Maximum ($S = 85$) hits at $m = 1$ (January dry peak when $\sin = -1$). Signing shared grazing agreements in October prevents January flashpoints.`,
      },
    ],
    examPitfalls: [
      'Confusing rigid **Positions** with underlying **Interests**.',
      'Overlooking **Spoilers** who profit financially or politically from prolonging clashes.',
      'Blaming climate or identity alone without examining weak local land governance.',
    ],
    practiceQuestions: [
      {
        question: 'Distinguish a party’s "Position" from its "Interest".',
        answer: 'A **Position** is the stated rigid demand; an **Interest** is the underlying security, economic, or identity need behind it.',
      },
      {
        question: 'Who is a "Spoiler" in conflict mapping?',
        answer: 'An actor who benefits from ongoing instability and deliberately sabotages peace deals.',
      },
      {
        question: 'Name three core elements drawn in a Conflict Map.',
        answer: 'Primary/secondary **actors**, **power balance**, and **issues/relationships** (alliances vs. broken ties).',
      },
    ],
    nigerianContext:
      'Relevant for agricultural extension agents, rural surveyors, and community leaders working across Nigeria’s farming belts.',
  },

  'GST 212::2': {
    summary:
      'Alternative Dispute Resolution (ADR) resolves disputes amicably and affordably outside slow courtrooms via Negotiation, Mediation, Conciliation, Arbitration, and Multi-Door Courthouses.',
    learningObjectives: [
      'Contrast Litigation with Negotiation, Mediation, Conciliation, and Arbitration.',
      'Apply Fisher & Ury’s four rules of Principled Win-Win Negotiation.',
      'Calculate BATNA and Zone of Possible Agreement (ZOPA) in commercial disputes.',
      'Integrate indigenous African restorative ADR with Nigerian Multi-Door Courthouses.',
    ],
    coreTeaching: String.raw`### 1. The ADR Spectrum
| Mechanism | Third Party? | Outcome Binding? | Best For |
| :--- | :--- | :--- | :--- |
| **Negotiation** | None (direct parties) | Voluntary contract | Quick bilateral deals |
| **Mediation** | Neutral facilitator (never decides!) | Binding only once signed | Preserving long-term partnerships |
| **Conciliation** | Proposes settlement terms | Voluntary until signed | Labour / industrial disputes |
| **Arbitration** | Chosen private judge/panel | **Legally Binding Award** | High-value commercial/technical contracts |

### 2. Principled Negotiation (*Getting to Yes*)
1. Separate people from the problem. 2. Focus on **interests**, not positions. 3. Invent mutual-gain options. 4. Insist on objective criteria and know your **BATNA** (*Best Alternative to a Negotiated Agreement*).`,
    keyFormulasOrRules: [
      'Mediators facilitate; **Arbitrators** issue legally binding awards',
      'BATNA = Your walk-away leverage floor; ZOPA = Overlap between seller floor and buyer ceiling',
      'Nigeria’s Arbitration & Mediation Act (2023) & State Multi-Door Courthouses institutionalize ADR',
      'African traditional ADR prioritizes reconciliation and restitution over retributive isolation',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Choosing Mediation vs. Arbitration',
        problem: String.raw`Two steady agro-suppliers want to settle a delivery delay quickly without ruining future business. Choose the ideal ADR path.`,
        solution: String.raw`**Mediation** — keeps both sides collaborative, protects confidentiality, and repairs commercial trust far better than adversarial litigation.`,
      },
      {
        title: 'Example 2 · Computing ZOPA & Seasonal Price Volatility',
        problem: String.raw`Seller BATNA $= \text{₦}520{,}000/\text{t}$, Buyer ceiling $= \text{₦}590{,}000/\text{t}$, with seasonal shift $\pm 20{,}000\sin(\pi t/2)$. Find the baseline ZOPA.`,
        solution: String.raw`Baseline $\text{ZOPA} = [\text{₦}520{,}000, \text{₦}590{,}000]$ (width $\text{₦}70{,}000/\text{t}$). Any price inside that band beats walking away to BATNA.`,
      },
    ],
    examPitfalls: [
      'Saying a **Mediator** imposes a binding ruling—only **Arbitrators** and judges do!',
      'Confusing **BATNA** with an opening offer.',
      'Forgetting indigenous ADR bodies (*Umuada*, council of elders) recognized alongside modern courts.',
    ],
    practiceQuestions: [
      {
        question: 'Who issues a legally binding Arbitral Award: a Mediator or an Arbitrator?',
        answer: 'An **Arbitrator**.',
      },
      {
        question: 'What does BATNA stand for?',
        answer: '**Best Alternative to a Negotiated Agreement**.',
      },
      {
        question: 'List the four principles of Fisher & Ury’s Principled Negotiation.',
        answer: 'Separate people from the problem; focus on interests not positions; invent options for mutual gain; insist on objective criteria.',
      },
    ],
    nigerianContext:
      'Abia and Lagos Multi-Door Courthouses actively divert commercial, land, and family disputes into fast ADR.',
  },

  'GST 212::3': {
    summary:
      'Sustainable peacebuilding combines Early Warning and Response Systems (EWERS), ECOWAS/AU security frameworks, and Disarmament, Demobilization, and Reintegration (DDR) to prevent conflict relapse.',
    learningObjectives: [
      'Distinguish Peacemaking, Peacekeeping, Peace Enforcement, and Peacebuilding.',
      'Explain Early Warning and Early Response Systems (ECOWARN, CEWS).',
      'Describe ECOWAS (ECOMOG) and African Union (APSA, PSC, Panel of the Wise) peacekeeping roles.',
      'Analyze the three DDR phases and why livelihood reintegration stops relapse.',
    ],
    coreTeaching: String.raw`### 1. Spectrum of Peace Operations
- **Peacemaking:** Diplomatic mediation to secure truces.
- **Peacekeeping:** Neutral monitoring forces deployed **with consent** of parties.
- **Peace Enforcement:** Coercive military action (Chapter VII) to stop atrocities without full consent (e.g., ECOMOG in Liberia/Sierra Leone).
- **Peacebuilding:** Rebuilding justice, governance, reconciliation, and jobs **after** war ends.

### 2. ECOWAS, AU & DDR
- **ECOWAS:** Operates **ECOWARN** early-warning network and Standby Force; Nigeria anchored historic West African peacekeeping in Liberia, Sierra Leone, and The Gambia.
- **African Union (APSA):** Led by the **15-member Peace & Security Council (PSC)**, **CEWS**, **Panel of the Wise**, and **African Standby Force**.
- **DDR:** **D**isarmament (surrendering arms) -> **D**emobilization (disbanding armed units) -> **R**eintegration (vocational skills, education, civic acceptance).`,
    keyFormulasOrRules: [
      'Peacekeeping requires consent & impartiality; Peace Enforcement authorizes coercive force',
      'Warning–Response Gap occurs when Early Warning alerts fail to trigger timely Early Response',
      'DDR fails if Disarmament occurs without sustainable economic **Reintegration**',
      'PSC = AU’s supreme 15-member peace and security organ',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Fixing the Warning–Response Gap',
        problem: String.raw`An EWERS unit logs surging hate speech and staple shortages, yet officials delay action until clashes erupt. Diagnose the breakdown.`,
        solution: String.raw`**Early Warning** functioned, but **Early Response** failed due to political hesitation. Effective EWERS links risk thresholds directly to pre-funded rapid mediation and emergency relief.`,
      },
      {
        title: 'Example 2 · Ex-Combatant Vulnerability Curve Without Reintegration',
        problem: String.raw`Economic relapse risk varies as $V(t) = 40 - 30\sin\left(\frac{\pi t}{6}\right)$. At $t=9$ ($\sin=-1$), risk spikes to $70$. How does DDR lower this?`,
        solution: String.raw`Vocational training, micro-credit, and community reconciliation lower baseline $V(t)$ so seasonal economic dips never push ex-fighters back into militancy.`,
      },
    ],
    examPitfalls: [
      'Confusing **Peacekeeping** (consent-based monitoring) with **Peace Enforcement** (coercive force).',
      'Stopping DDR at weapon collection without jobs/reintegration.',
      'Overlooking Nigeria’s central leadership in ECOMOG.',
    ],
    practiceQuestions: [
      {
        question: 'Expand ECOWARN and DDR.',
        answer: '**ECOWARN**: ECOWAS Early Warning and Response Network; **DDR**: Disarmament, Demobilization, and Reintegration.',
      },
      {
        question: 'Name the AU’s primary 15-member conflict-decision organ.',
        answer: 'The **AU Peace and Security Council (PSC)**.',
      },
      {
        question: 'Contrast Peacekeeping with Peacebuilding.',
        answer: '**Peacekeeping** monitors active ceasefires with neutral troops; **Peacebuilding** rebuilds fair institutions, rule of law, and livelihoods long-term.',
      },
    ],
    nigerianContext:
      'Illuminates Nigeria’s ECOMOG legacy, Lake Chad stabilization, and the Niger Delta Amnesty DDR model.',
  },

  'GST 217::0': {
    summary:
      'Philosophy conducts critical rational inquiry into reality (Metaphysics), knowledge (Epistemology), morality (Ethics), and valid reasoning (Logic).',
    learningObjectives: [
      'Define philosophy and contrast critical inquiry with unexamined dogma.',
      'Differentiate Metaphysics, Epistemology, Axiology (Ethics/Aesthetics), and Logic.',
      'Contrast Rationalism vs. Empiricism and Idealism vs. Materialism.',
      'Apply Utilitarian, Kantian Deontological, and Aristotelian Virtue Ethics.',
    ],
    coreTeaching: String.raw`### 1. Core Branches of Philosophy
| Branch | Core Question | Key Schools / Concepts |
| :--- | :--- | :--- |
| **Metaphysics** | *What is ultimately real?* | Idealism (Plato), Materialism (Marx), Mind-Body Dualism (Descartes) |
| **Epistemology** | *How do we know truth?* | Rationalism (reason first — Descartes) vs. Empiricism (senses first — Locke’s *tabula rasa*) |
| **Ethics** | *What makes actions right?* | Utilitarianism (Mill — greatest good), Kantian Deontology (duty/Categorical Imperative), Virtue Ethics (Aristotle’s Golden Mean) |
| **Logic** | *What makes reasoning valid?* | Deductive certainty vs. Inductive probability |`,
    keyFormulasOrRules: [
      'Philosophy = "Love of Wisdom" (rational, systematic, self-critical inquiry)',
      'Tripartite Knowledge = Justified True Belief',
      'Empiricism = Knowledge begins in sense experience (*tabula rasa*); Rationalism = Innate/a priori reason yields certainty',
      'Kant’s Categorical Imperative: Never treat persons merely as tools/means, always as ends in themselves',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Utilitarianism vs. Kantian Duty in Triage',
        problem: String.raw`Contrast a Utilitarian and Kantian view on sacrificing 1 experimental subject to test a cure for 50 others.`,
        solution: String.raw`**Utilitarian** weighs aggregate consequences ($50$ vs $1$); **Kantian Deontologist** strictly forbids violating an individual's rights/autonomy as a mere means regardless of aggregate gain.`,
      },
      {
        title: 'Example 2 · Rationalist Certainty of Trigonometric Identities',
        problem: String.raw`How do Rationalists vs. Empiricists interpret $\sin^2\theta + \cos^2\theta = 1$?`,
        solution: String.raw`**Rationalists** cite its deductive a priori necessity from Euclidean geometry independent of physical ruler error; **Empiricists** argue the very idea of circles/angles is abstracted from sensory observation.`,
      },
    ],
    examPitfalls: [
      'Confusing **Epistemology** (knowledge) with **Metaphysics** (reality).',
      'Calling John Locke a Rationalist (he founded British **Empiricism**).',
      'Treating Ethics as mere personal preference.',
    ],
    practiceQuestions: [
      {
        question: 'Which branch studies the origin and justification of human knowledge?',
        answer: '**Epistemology**.',
      },
      {
        question: 'Explain John Locke’s "tabula rasa".',
        answer: 'The empiricist view that the mind starts as a **blank slate** written upon by sensory experience.',
      },
      {
        question: 'What is Aristotle’s "Golden Mean" in Virtue Ethics?',
        answer: 'Moral virtue lies in the balanced **mean between excess and deficiency** (e.g., courage between cowardice and rashness).',
      },
    ],
    nigerianContext:
      'Links classical philosophy with African communal ethics (*Ubuntu / Umunna*) and Nigerian professional codes.',
  },

  'GST 217::1': {
    summary:
      'Propositional logic evaluates compound statements using truth-functional connectives ($\\neg, \\land, \\lor, \\rightarrow, \\leftrightarrow$), complete $2^n$-row truth tables, and the Three Laws of Thought.',
    learningObjectives: [
      'Translate English statements into symbolic propositional formulas.',
      'Construct $2^n$-row truth tables and evaluate argument validity.',
      'Distinguish Tautologies, Contradictions, and Contingencies.',
      'State and apply Identity, Non-Contradiction, and Excluded Middle.',
    ],
    coreTeaching: String.raw`### 1. Master Truth Table & Connectives
| $p$ | $q$ | $\neg p$ | $p \land q$ | $p \lor q$ | $p \rightarrow q$ | $p \leftrightarrow q$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **T** | **T** | F | **T** | **T** | **T** | **T** |
| **T** | **F** | F | F | **T** | **F** | F |
| **F** | **T** | **T** | F | **T** | **T** | F |
| **F** | **F** | **T** | F | F | **T** | **T** |

### 2. Semantic Types & Three Classical Laws of Thought
- **Tautology:** Always True | **Contradiction:** Always False | **Contingency:** Mixed T/F.
- **Laws of Thought:**
  1. **Identity:** $p \rightarrow p$ (every thing is itself).
  2. **Non-Contradiction:** $\neg(p \land \neg p)$ (cannot be both T and F simultaneously).
  3. **Excluded Middle:** $p \lor \neg p$ (either T or F, no third value).`,
    keyFormulasOrRules: [
      'Conditional $p \\rightarrow q$ is FALSE **only** when $p=T$ and $q=F$',
      'Contrapositive equivalence: $(p \\rightarrow q) \\equiv (\\neg q \\rightarrow \\neg p)$',
      'De Morgan: $\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q$; $\\neg(p \\lor q) \\equiv \\neg p \\land \\neg q$',
      'Number of truth-table rows for $n$ variables $= 2^n$',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Verifying Modus Ponens Validity',
        problem: String.raw`Test $((p \rightarrow q) \land p) \rightarrow q$ by truth table.`,
        solution: String.raw`In the only row where both premises $p\rightarrow q$ and $p$ are True (Row 1: $p=T, q=T$), $q$ is True. Every row of the full implication evaluates to **T** (**Tautology -> Valid**).`,
      },
      {
        title: 'Example 2 · Counter-Example to Converse Using Sine',
        problem: String.raw`Let $p$: $\sin\theta=0$, $q$: $\sin 2\theta=0$. Test $p\rightarrow q$ vs. $q\rightarrow p$ at $\theta=90^\circ$.`,
        solution: String.raw`At $\theta=90^\circ$: $p=F, q=T$. Thus $p\rightarrow q$ ($F\rightarrow T$) is **True**, while converse $q\rightarrow p$ ($T\rightarrow F$) is **False**!`,
      },
    ],
    examPitfalls: [
      'Marking $F \rightarrow F$ as False (it is **True**!).',
      'Confusing Converse ($q\rightarrow p$) with Contrapositive ($\neg q\rightarrow \neg p$).',
      'Applying De Morgan without flipping $\land$ and $\lor$.',
    ],
    practiceQuestions: [
      {
        question: 'When alone is $p \rightarrow q$ false?',
        answer: 'Only when **$p$ is True and $q$ is False**.',
      },
      {
        question: 'How many rows are in a truth table with 4 variables?',
        answer: '**$2^4 = 16$ rows**.',
      },
      {
        question: 'Which Law of Thought states $\\neg(p \\land \\neg p)$?',
        answer: 'The **Law of Non-Contradiction**.',
      },
    ],
    nigerianContext:
      'Underpins digital logic gates in CEET CME 311 / CSC 101 and structured legal reasoning.',
  },

  'GST 217::2': {
    summary:
      'Categorical syllogisms relate three terms across AEIO propositions and are tested rigorously using 3-circle Venn diagrams or the classical rules of distribution and quality.',
    learningObjectives: [
      'Translate statements into standard A, E, I, O categorical propositions.',
      'Identify Major (P), Minor (S), and Middle (M) terms plus Figure and Mood.',
      'Test syllogisms via 3-circle Venn diagrams (universal first, particular second).',
      'Detect Undistributed Middle, Illicit Major/Minor, and Exclusive Premises.',
    ],
    coreTeaching: String.raw`### 1. AEIO Propositions & Distribution
| Type | Form | Distributed Terms |
| :---: | :--- | :--- |
| **A** | All $S$ are $P$ | **Subject ($S$)** |
| **E** | No $S$ are $P$ | **Both $S$ and $P$** |
| **I** | Some $S$ are $P$ | **Neither** |
| **O** | Some $S$ are not $P$ | **Predicate ($P$)** |

### 2. Core Rules of Validity
1. **Middle Term ($M$)** must be distributed **at least once** (else *Undistributed Middle*).
2. Any term distributed in the conclusion must be distributed in its premise (else *Illicit Major / Minor*).
3. Two negative premises yield **no valid conclusion** (*Exclusive Premises*).
4. If one premise is negative, conclusion must be negative.
5. Two universal premises cannot yield a particular conclusion (Boolean Venn interpretation).`,
    keyFormulasOrRules: [
      'A distributes S; E distributes S & P; I distributes neither; O distributes P',
      'Always diagram **Universal (A/E)** premises before **Particular (I/O)** premises on Venn circles',
      'Shading = Empty region; X = At least one member exists',
      'Exactly 3 terms must appear twice each (4 terms = Fallacy of Equivocation)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Testing AII-1 (Darii) Validity',
        problem: String.raw`Test: *All agronomists study soil science; some researchers are agronomists; therefore some researchers study soil science.*`,
        solution: String.raw`$M$ (*agronomists*) is distributed in Major Premise **A**; conclusion **I** distributes neither term; zero negative premises. Valid (**AII-1**)!`,
      },
      {
        title: 'Example 2 · Detecting Undistributed Middle on Periodic Functions',
        problem: String.raw`Why is *"All sine waves are periodic; all cosine waves are periodic; so all cosine waves are sine waves"* invalid?`,
        solution: String.raw`Mood **AAA-2**: $M$ (*periodic*) is predicate of two A-propositions, hence **never distributed** (*Fallacy of Undistributed Middle*).`,
      },
    ],
    examPitfalls: [
      'Confusing premise **truth** with argument **validity**.',
      'Drawing X before shading in Venn diagrams.',
      'Assuming "Some S are P" implies "Some S are not P".',
    ],
    practiceQuestions: [
      {
        question: 'Which term is distributed in "Some engineers are not programmers"?',
        answer: 'Only the **predicate term** (*programmers*).',
      },
      {
        question: 'Name the fallacy in "All cats are mammals; all dogs are mammals; thus all dogs are cats."',
        answer: '**Fallacy of Undistributed Middle**.',
      },
      {
        question: 'What do shading and "X" represent in Venn testing?',
        answer: '**Shading** = empty set; **X** = at least one existing member.',
      },
    ],
    nigerianContext:
      'Sharpens deductive rigor for legal briefs, GST exams, and graduate aptitude tests.',
  },

  'GST 217::3': {
    summary:
      'Informal fallacies are seductive reasoning flaws rooted in irrelevance, weak induction, presumption, or ambiguity—such as Ad Hominem, Straw Man, False Dilemma, Post Hoc, and Equivocation.',
    learningObjectives: [
      'Distinguish Formal Fallacies from Informal Fallacies.',
      'Identify Fallacies of Relevance (Ad Hominem, Straw Man, Red Herring, Ad Ignorantiam).',
      'Diagnose Weak Induction (Hasty Generalization, Post Hoc, Slippery Slope).',
      'Spot Presumption & Ambiguity (False Dilemma, Begging the Question, Equivocation).',
    ],
    coreTeaching: String.raw`### 1. Three Families of Informal Fallacies
- **Relevance:** *Ad Hominem* (attack person, not claim), *Straw Man* (distort opponent's view to defeat it easily), *Red Herring* (distract off-topic), *Ad Verecundiam* (unqualified celebrity authority), *Ad Ignorantiam* ("unproved = true/false").
- **Weak Induction:** *Hasty Generalization* (tiny biased sample), *Post Hoc* (A came before B, so A caused B), *Slippery Slope* (unproven extreme domino chain).
- **Presumption & Ambiguity:** *False Dilemma* (artificial two-choice trap), *Begging the Question* (circular premise assumes conclusion), *Equivocation* (shifting word meaning mid-argument).`,
    keyFormulasOrRules: [
      'Correlation or sequence alone ≠ Causation (Post Hoc fallacy)',
      'Straw Man distorts the opponent’s view; Red Herring changes the subject completely',
      'Citing a genuine domain expert is valid evidence; citing an **unqualified** celebrity is fallacious',
      'Tu Quoque ("You do it too!") is a subspecies of Ad Hominem',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Naming Everyday Fallacies',
        problem: String.raw`Diagnose: (1) *"His maize paper is wrong because he failed to dress neatly."* (2) *"Every time I wear green, we win—so the shirt causes victory."*`,
        solution: String.raw`1. **Abusive Ad Hominem**. 2. **Post Hoc Ergo Propter Hoc (False Cause)**.`,
      },
      {
        title: 'Example 2 · Spurious Correlation in Periodic Sine Data',
        problem: String.raw`Both coastal tides and annual yam harvests follow 12-month $\sin(2\pi t/12)$ cycles ($r \approx 0.99$). Why is claiming *"tides grow yams"* fallacious?`,
        solution: String.raw`It commits the **False Cause / Common-Cause** fallacy—both cycles stem independently from seasonal planetary/climatic cycles, not direct causation.`,
      },
    ],
    examPitfalls: [
      'Confusing **Straw Man** with **Red Herring**.',
      'Labeling every expert citation a fallacy.',
      'Confusing **Hasty Generalization** with **False Dilemma**.',
    ],
    practiceQuestions: [
      {
        question: 'Identify: "Either cancel exams completely or everyone fails—there is no middle ground."',
        answer: '**False Dilemma**.',
      },
      {
        question: 'Differentiate "Begging the Question" from "Straw Man".',
        answer: '**Begging the Question** uses circular reasoning; **Straw Man** caricatures an opponent’s position.',
      },
      {
        question: 'Name the fallacy: "Nobody proved aliens do not exist, so aliens definitely exist."',
        answer: '**Appeal to Ignorance (Ad Ignorantiam)**.',
      },
    ],
    nigerianContext:
      'Builds critical media literacy against misleading health/political claims and weak research logic.',
  },

  'UGC 111::0': {
    summary:
      'University Farm Practice begins with selecting and maintaining manual tools, wearing protective PPE with safe 3-metre spacing, and clearing land via underbrushing, stumping, and zero-burn mulching.',
    learningObjectives: [
      'Classify cutlass, West African hoe, spade, shovel, mattock, and rake by function and care.',
      'Apply PPE and 3-metre field swing spacing to prevent group injuries.',
      'Execute land clearing (underbrushing, selective felling, stumping, windrowing) safely.',
      'Explain why zero-burn mulching outperforms bush burning on humid Ultisols.',
    ],
    coreTeaching: String.raw`### 1. Hand Tools & Post-Use Care
| Tool | Primary Role | Maintenance |
| :--- | :--- | :--- |
| **Cutlass** | Underbrushing, light clearing | Sharpen bevel, wipe sap, apply thin oil |
| **West African Hoe** | Ridging, mounding, weeding | Tighten handle wedge; clean clay |
| **Spade / Shovel** | Edging/trenching vs. scooping soil/manure | Wash & dry off concrete |
| **Mattock** | Chopping stumps & compacted hardpan | Inspect collar fit; 3 m clearance |

### 2. Safety & Zero-Burn Clearing
- **PPE & Spacing:** Closed boots, gloves, long trousers, and **$\ge 3\text{ m}$ clear swing radius**; never lay rakes/hoes blade-up in grass.
- **Land Clearing Sequence:** Underbrushing -> Selective Felling -> Stumping (prevents broken tractor ploughs) -> Windrowing for **mulching/composting** instead of bush burning (which destroys humus, nitrogen, and earthworms).`,
    keyFormulasOrRules: [
      '3-Metre Rule: Maintain $\\ge 3\\text{ m}$ spacing between students using cutlasses or hoes',
      'Always rest tools with **blades/teeth facing DOWN**',
      'Zero-Burn Clearing preserves soil organic carbon (SOC) and stops erosion',
      'Care sequence: Wash -> Dry -> Oil metal -> Rack vertically',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Spacing a Student Clearing Crew Safely',
        problem: String.raw`Arrange 24 students safely along a $30\text{ m}$ baseline for cutlass clearing.`,
        solution: String.raw`With $>3\text{ m}$ spacing, place at most **9 students abreast** ($3.3\text{ m}$ apart) across staggered shifts moving forward together—never face-to-face.`,
      },
      {
        title: 'Example 2 · Hoe Blade Force Resolution',
        problem: String.raw`A hoe handle pulled with $180\text{ N}$ at $\theta=35^\circ$ ($\sin 35^\circ=0.5736$, $\cos 35^\circ=0.8192$). Compute soil-pull and downward bite components.`,
        solution: String.raw`Horizontal pull $= 180\cos 35^\circ = 147.46\text{ N}$; downward bite $= 180\sin 35^\circ = 103.25\text{ N}$.`,
      },
    ],
    examPitfalls: [
      'Endorsing bush burning as ideal land clearing.',
      'Leaving tools upturned in tall grass.',
      'Confusing a flat **spade** with a curved **shovel**.',
    ],
    practiceQuestions: [
      {
        question: 'Give two soil hazards caused by indiscriminate bush burning.',
        answer: 'Destroys soil humus/nitrogen and kills beneficial soil microbes and earthworms.',
      },
      {
        question: 'Minimum safe spacing between cutlass operators?',
        answer: 'At least **3 metres**.',
      },
      {
        question: 'Compare a spade and a mattock.',
        answer: '**Spade** cuts clean bed edges/lifts topsoil; **mattock** chops heavy tree roots and breaks stony hardpan.',
      },
    ],
    nigerianContext:
      'Every MOUAU 100-level student completes UGC 111 practicals at the Teaching & Research Farm, Umudike.',
  },

  'UGC 111::1': {
    summary:
      'Tillage transforms cleared land into an aerated seedbed through ploughing (primary), harrowing (secondary), and contour ridging/mounding tailored to prevent tropical soil erosion.',
    learningObjectives: [
      'Sequence Primary (ploughing), Secondary (harrowing), and Ridging operations properly.',
      'Explain why disc ploughs outperform moldboard ploughs on stumped Nigerian fields.',
      'Design contour ridges perpendicular to slopes to stop gully erosion.',
      'Contrast conventional tillage with minimum/zero-tillage mulch farming.',
    ],
    coreTeaching: String.raw`### 1. Three Stages of Tillage
| Stage | Depth | Nigerian Implement | Purpose |
| :--- | :--- | :--- | :--- |
| **Ploughing (Primary)** | $15\text{–}30\text{ cm}$ | **Disc Plough** (rolls over hidden roots!) | Break hardpan, invert weeds, aerate soil |
| **Harrowing (Secondary)** | $5\text{–}12\text{ cm}$ | Tandem **Disc Harrow** | Pulverize clods into fine tilth, level bed |
| **Ridging / Mounding** | $20\text{–}35\text{ cm}$ | **Ridger** / West African Hoe | Drain water, expand root/tuber zone |

### 2. Conservation Principles
Always build ridges **across the slope (along contours)**—never straight down a hill! Minimum/zero tillage plants into protective surface mulch to conserve moisture and prevent **plough pans**.`,
    keyFormulasOrRules: [
      'Sequence: Ploughing -> Weed decay wait -> Harrowing -> Ridging',
      'Disc Ploughs roll safely over hidden roots/stumps; Moldboard ploughs suit clean rock-free soils',
      'Contour Ridges run perpendicular to slope direction to trap rainfall',
      'Tilling soaking-wet clay destroys structure and creates impermeable plough pans',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Selecting Implement & Ridge Orientation',
        problem: String.raw`A $4\%$ sloped Umudike field still has scattered shrub roots. Choose plough type and ridge direction.`,
        solution: String.raw`Use a **Disc Plough** (rolls safely over roots) and lay ridges strictly **along the contour** (across the slope) to prevent gullying.`,
      },
      {
        title: 'Example 2 · Slope Runoff Acceleration Ratio ($g\sin\theta$)',
        problem: String.raw`Compare down-furrow runoff drive along a $6^\circ$ slope ($\sin 6^\circ = 0.1045$) vs. a $0.5^\circ$ contour furrow ($\sin 0.5^\circ = 0.0087$).`,
        solution: String.raw`Ratio $= 0.1045 / 0.0087 \approx 12\times$ greater erosive force straight downhill—proving why contour ridging is mandatory!`,
      },
    ],
    examPitfalls: [
      'Putting harrowing before ploughing.',
      'Assuming zero tillage requires zero weed management.',
      'Aligning ridges straight up-and-down hillsides.',
    ],
    practiceQuestions: [
      {
        question: 'Why are disc ploughs preferred over moldboard ploughs on newly cleared Nigerian soils?',
        answer: 'Rotating circular discs roll smoothly over residual roots and stumps without breaking shares.',
      },
      {
        question: 'State two benefits of growing cassava on raised ridges.',
        answer: 'Loose aerated root volume for tuber expansion and improved drainage against root rot.',
      },
      {
        question: 'What is a plough pan?',
        answer: 'A compacted impermeable subsoil layer created by repeated heavy ploughing at constant depth, especially on wet soil.',
      },
    ],
    nigerianContext:
      'High Umudike rainfall ($>2{,}000\text{ mm/yr}$) makes contour ridging on sandy-loam Ultisols essential.',
  },

  'UGC 111::2': {
    summary:
      'Cassava–maize intercropping maximizes Land Equivalent Ratio (LER > 1) by pairing fast-maturing maize with long-cycle cassava using calibrated spacing and upward-facing node polarity.',
    learningObjectives: [
      'Compute crop populations per hectare ($10{,}000\text{ m}^2$) from spacing and plants/stand.',
      'Lay out standard $1.0\text{ m} \times 1.0\text{ m}$ cassava + $1.0\text{ m} \times 0.5\text{ m}$ maize intercrops.',
      'Orient cassava cuttings properly (nodes pointing upward at $45^\circ$).',
      'Calculate Land Equivalent Ratio (LER) to quantify intercrop advantage.',
    ],
    coreTeaching: String.raw`### 1. Complementary Intercrop Design
Maize matures in **90–110 days**, clearing the upper canopy right before cassava enters heavy tuber bulking (9–12 months).
- **Cassava Spacing:** $1.0\text{ m} \times 1.0\text{ m}$ on ridge crests ($10{,}000\text{ stands/ha}$), using $20\text{–}25\text{ cm}$ lignified cuttings ($\ge 5$ nodes) tilted at $45^\circ$ with **buds pointing UP**.
- **Maize Spacing:** $1.0\text{ m} \times 0.5\text{ m}$ on ridge sides ($20{,}000\text{ hills/ha} \times 2\text{ plants/hill} = 40{,}000\text{ plants/ha}$).

### 2. Core Equations
$$\text{Population/ha} = \frac{10{,}000}{\text{Inter-row} \times \text{Intra-row}} \times \text{Plants/Stand}, \qquad \text{LER} = \frac{Y_{C,\text{inter}}}{Y_{C,\text{sole}}} + \frac{Y_{M,\text{inter}}}{Y_{M,\text{sole}}}$$`,
    keyFormulasOrRules: [
      '$1\text{ ha} = 10{,}000\text{ m}^2$',
      'Plant cassava cuttings right-side-up (axillary buds facing UP) at $45^\circ$',
      'Use CMD-resistant varieties (e.g., TME 419, NR 8082) from NRCRI Umudike',
      'LER $> 1.0$ confirms intercropping biological land advantage',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Stand Count & LER Calculation',
        problem: String.raw`Cassava ($1\times 1\text{ m}$, 1/stand) + maize ($1\times 0.5\text{ m}$, 2/stand). Sole yields: $24\text{ t/ha}$ cassava, $4\text{ t/ha}$ maize; intercrop: $19.2\text{ t/ha}$ cassava, $2.8\text{ t/ha}$ maize. Find populations & LER.`,
        solution: String.raw`Cassava $= 10{,}000/\text{ha}$; Maize $= \frac{10{,}000}{0.5} \times 2 = 40{,}000/\text{ha}$.
$\text{LER} = \frac{19.2}{24} + \frac{2.8}{4} = 0.80 + 0.70 = 1.50$ ($50\%$ land-efficiency gain!).`,
      },
      {
        title: 'Example 2 · $45^\circ$ Slanted Cassava Stake Burial Depth',
        problem: String.raw`A $24\text{ cm}$ stake is buried $16\text{ cm}$ deep along a $45^\circ$ slant. Find vertical burial depth.`,
        solution: String.raw`$d = 16\sin 45^\circ = 16 \times 0.7071 \approx 11.31\text{ cm}$—ideal moist rooting depth without suffocating sprouts.`,
      },
    ],
    examPitfalls: [
      'Planting cassava stakes upside-down.',
      'Forgetting to multiply stands/ha by plants per hill for maize.',
      'Choosing soft green tip cuttings instead of mature woody middle stems.',
    ],
    practiceQuestions: [
      {
        question: 'How many cassava cuttings are needed for $2.5\text{ ha}$ at $1\times 1\text{ m}$ (1 cutting/stand)?',
        answer: '$2.5 \times 10{,}000 = \mathbf{25{,}000\text{ cuttings}}$.',
      },
      {
        question: 'What does $\\text{LER} = 1.35$ mean?',
        answer: 'The intercrop achieves **35% higher combined yield per hectare** than sole cropping.',
      },
      {
        question: 'Why does maize fit well alongside cassava?',
        answer: 'Maize matures in ~3 months, vacating light and nutrients before cassava bulks tubers.',
      },
    ],
    nigerianContext:
      'Standard NRCRI Umudike smallholder farming package across Abia and South-East Nigeria.',
  },

  'UGC 111::3': {
    summary:
      'Timely weeding during the Critical Period (3–8 WAP), calibrated ring-placed NPK/Urea fertilization, and accurate farm diaries protect crop yield and profitability.',
    learningObjectives: [
      'Identify major tropical arable weeds and the Critical Period of Weed Competition.',
      'Compare manual, cultural, and pre-/post-emergence chemical weeding.',
      'Compute fertilizer bag requirements from kg N/ha recommendations (NPK 15-15-15, Urea 46% N).',
      'Maintain farm diaries, input logs, and harvest yield ledgers.',
    ],
    coreTeaching: String.raw`### 1. Weed Control & Critical Windows
Weeds cut yields by $40\text{–}80\%$ if unchecked during **3–8 WAP** (cassava critical checks: **3, 8, and 12 WAP**). Major weeds: *Imperata cylindrica* (Speargrass), *Chromolaena odorata* (Siam weed), *Cyperus rotundus* (Nutsedge).
- **Pre-emergence herbicides** go onto moist soil within 48 hrs of planting; **post-emergence** herbicides target emerged weeds carefully.

### 2. Fertilizer Placement & Calculation
- Place fertilizer in a shallow ring/band **$5\text{–}10\text{ cm}$ from stems** and cover immediately (prevents stem salt burn & Urea $\text{NH}_3$ volatilization).
$$\text{Fertilizer Mass (kg)} = \frac{\text{Recommended Nutrient (kg)}}{\text{Grade Fraction (e.g., }0.46\text{ for Urea)}}$$

### 3. Farm Record Keeping
Maintain a daily **Farm Diary**, **Input Inventory**, and **Production/Sales Ledger**.`,
    keyFormulasOrRules: [
      'Fertilizer kg = Target Nutrient kg / Nutrient Fraction ($0.46$ Urea, $0.15$ NPK 15-15-15)',
      'Cover Urea with soil promptly to stop ammonia gas loss',
      'Weed before flowering to deplete next season’s weed seedbank',
      'Pre-emergence sprays need moist topsoil before germination',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Urea Bag & Per-Stand Dose Calculation',
        problem: String.raw`A $1\text{ ha}$ maize plot needs $60\text{ kg N/ha}$ from Urea (46% N). Find 50 kg bags needed and g/plant for $40{,}000$ plants.`,
        solution: String.raw`Urea mass $= \frac{60}{0.46} = 130.43\text{ kg}$ -> **3 bags** ($50\text{ kg}$ each). Dose $= \frac{130{,}430}{40{,}000} \approx 3.26\text{ g/plant}$.`,
      },
      {
        title: 'Example 2 · Weed Canopy Surge Curve',
        problem: String.raw`Unchecked weed cover grows as $W(t) = 50 - 50\cos\left(\frac{\pi t}{8}\right)$ ($\%$, $t$ in weeks). Find cover at Week 4.`,
        solution: String.raw`$W(4) = 50 - 50\cos(\pi/2) = 50\%$ ground cover—confirming why **3–4 WAP weeding** catches weeds before total choke-out.`,
      },
    ],
    examPitfalls: [
      'Confusing kg of Urea with kg of pure Nitrogen (divide by $0.46$!).',
      'Dumping granules directly on stems or leaving Urea uncovered in hot sun.',
      'Confusing selective herbicides with non-selective glyphosate.',
    ],
    practiceQuestions: [
      {
        question: 'How many kg of pure N, P2O5, and K2O are in one 50 kg bag of NPK 15-15-15?',
        answer: '**7.5 kg N**, **7.5 kg P2O5**, and **7.5 kg K2O**.',
      },
      {
        question: 'Why place fertilizer 5–10 cm away from crop stems?',
        answer: 'To prevent **fertilizer salt burn (plasmolysis)** on tender stems.',
      },
      {
        question: 'State two purposes of keeping a Farm Yield Ledger.',
        answer: 'Measures farm profitability and provides credible documentation for agricultural credit.',
      },
    ],
    nigerianContext:
      'Equips MOUAU students to calibrate farm inputs accurately and avoid costly fertilizer wastage.',
  },
};
