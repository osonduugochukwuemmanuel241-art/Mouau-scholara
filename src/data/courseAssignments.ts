import { AcademicLevel, OutputMode } from '../types/academic';

export interface CourseAssignmentSheet {
  id: string;
  courseCode: string;
  relatedCourseCodes?: string[];
  courseTitle: string;
  collegeId: string;
  level: AcademicLevel;
  mode: OutputMode;
  title: string;
  dueDate: string;
  sourceNote: string;
  imageUrl: string;
  questionText: string;
  workedSolution: string;
}

export const COURSE_ASSIGNMENT_BANK: CourseAssignmentSheet[] = [
  // ================= GST 111: Communication in English I =================
  {
    id: 'gst111-adverbs',
    courseCode: 'GST 111',
    courseTitle: 'Communication in English I',
    collegeId: 'SGS',
    level: '100 Level',
    mode: 'Essay & Case Brief',
    title: 'Exercise: Identifying Adverbs in Sentences (10 Sentences)',
    dueDate: '',
    sourceNote: 'Course Exercise Sheet · Parts of Speech (Adverbs)',
    imageUrl: '/assets/aistudio/IMG-20261212-WA0364_c218472a.jpg',
    questionText: `Exercise: Assignment
List adverbs in the following sentences:
1. Catherine works hard and sleeps soundly.
2. Suddenly both bags of flour burst open.
3. The host greeted his guests warmly and graciously.
4. Sometimes Okwuchi means really what she says.
5. I will never believe him again.
6. They did not fully believe my statement.
7. Slowly and silently the defendant rose and faced the jury.
8. Eventually we learned to move our bodies gracefully to the rhythm of the music.
9. Mother is working late tonight, but nobody ever reminded Dad about it.
10. The plane left yesterday, but the senator stayed here.`,
    workedSolution: String.raw`### Worked Answers — Adverbs in Each Sentence

1. **hard**, **soundly** *(adverbs of manner modifying "works" and "sleeps")*
2. **Suddenly** *(adverb of manner/time modifying "burst"; note "open" acts as a resultative complement after "burst")*
3. **warmly**, **graciously** *(adverbs of manner modifying "greeted")*
4. **Sometimes** *(adverb of frequency)*, **really** *(adverb of degree/emphasis modifying "means")*
5. **never** *(adverb of frequency/negation)*, **again** *(adverb of time/frequency)*
6. **not** *(adverb of negation)*, **fully** *(adverb of degree modifying "believe")*
7. **Slowly**, **silently** *(adverbs of manner modifying "rose")*
8. **Eventually** *(adverb of time)*, **gracefully** *(adverb of manner modifying "move")*
9. **late** *(adverb of time/manner modifying "is working")*, **tonight** *(adverb of time)*, **ever** *(adverb of frequency modifying "reminded")*
10. **yesterday** *(adverb of time modifying "left")*, **here** *(adverb of place modifying "stayed")*`,
  },
  {
    id: 'gst111-word-formation',
    courseCode: 'GST 111',
    courseTitle: 'Communication in English I',
    collegeId: 'SGS',
    level: '100 Level',
    mode: 'Essay & Case Brief',
    title: 'Exercise 1: English Word Formation Processes (9 Types × 5 Examples)',
    dueDate: '',
    sourceNote: 'Course Exercise Sheet · English Morphology & Word Formation',
    imageUrl: '/assets/aistudio/IMG-20261212-WA0363_7e8ebf69.jpg',
    questionText: `Assignment / Exercise (1):
Give five examples each of:
1. Suffixation
2. Circumfixation
3. Endocentric compounds
4. Exocentric compounds
5. Clipping
6. Reduplication
7. Blending
8. Coinage
9. Borrowing in English.`,
    workedSolution: String.raw`### Worked Answers — Five Examples of Each Word-Formation Process

1. **Suffixation** *(adding a bound morpheme after the root)*:
   - **teacher** (*teach + -er*), **kindness** (*kind + -ness*), **creation** (*create + -ion*), **quickly** (*quick + -ly*), **useful** (*use + -ful*)
2. **Circumfixation** *(attaching both a prefix and a suffix simultaneously/parasynthetically around a root)*:
   - **enlightenment** (*en- + light + -en + -ment*), **embolden** (*em- + bold + -en*), **unbreakable** (*un- + break + -able*), **disagreement** (*dis- + agree + -ment*), **illegality** (*il- + legal + -ity*)
3. **Endocentric Compounds** *(the meaning is a subtype of the head element)*:
   - **blackbird** *(a type of bird)*, **classroom** *(a type of room)*, **handbag** *(a type of bag)*, **armchair** *(a type of chair)*, **textbook** *(a type of book)*
4. **Exocentric Compounds** *(meaning lies outside the literal sum of the parts — headless/bahuvrihi)*:
   - **pickpocket** *(a thief, not a pocket)*, **redhead** *(a person with red hair, not a head)*, **scarecrow** *(a decoy figure, not a crow)*, **turncoat** *(a traitor, not a coat)*, **paperback** *(a soft-cover book, not a back)*
5. **Clipping** *(shortening a longer polysyllabic word without changing meaning)*:
   - **exam** (*examination*), **lab** (*laboratory*), **phone** (*telephone*), **ad** (*advertisement*), **flu** (*influenza*)
6. **Reduplication** *(repeating an entire root or rhyming/ablaut syllable)*:
   - **bye-bye**, **tick-tock**, **zig-zag**, **chit-chat**, **mish-mash**
7. **Blending** *(fusing parts of two separate words into one)*:
   - **brunch** (*breakfast + lunch*), **smog** (*smoke + fog*), **motel** (*motor + hotel*), **infotainment** (*information + entertainment*), **emoticon** (*emotion + icon*)
8. **Coinage** *(inventing completely new words or genericized trade names)*:
   - **nylon**, **aspirin**, **kleenex**, **google**, **xerox**
9. **Borrowing** *(adopting words from other languages into English)*:
   - **tsunami** *(Japanese)*, **café** *(French)*, **pizza** *(Italian)*, **algebra** *(Arabic)*, **safari** *(Swahili)*`,
  },

  // ================= IGB 111: Igbo Language & Culture =================
  {
    id: 'igb111-mmalite-akaoru',
    courseCode: 'IGB 111',
    relatedCourseCodes: ['GST 112'],
    courseTitle: 'Igbo Language & Culture (Asụsụ na Omenala Igbo)',
    collegeId: 'SGS',
    level: '100 Level',
    mode: 'Concept & Lecture Explainer',
    title: 'Ajụjụ Nnwale (1–10): Mmalite, Steeti, Olu na Akaọrụ Ndị Igbo (Section 1.5)',
    dueDate: '',
    sourceNote: 'Igbo Textbook Page 3 · Section 1.5 Akaọrụ Ndị Igbo & Ajụjụ Nnwale',
    imageUrl: '/assets/aistudio/IMG-20261212-WA0097_9372526b.jpg',
    questionText: `1.5 Akaọrụ Ndị Igbo & Ajụjụ Nnwale (1–10):
1. E kere ụkpụrụ mmalite ndị Igbo n'ụzọ atọ ndị a: __________, __________ na __________.
2. Ụkpụrụ nke epum ọkpụ banyere mmalite ndị Igbo kwenyere na __________.
3. Steeti ndị mebere ala Igbo bụ __________, __________, __________, __________ na __________.
4. Agbataobi ndị Igbo gụnyere: __________, __________, __________ na __________.
5. Olu dị iche iche a na-asụgasị na mpaghara ala Igbo niile ka a na-akpọ __________.
6. Olu Igbo nke onye Igbo ọbụla ga-aghọta, nụ maọbụ gụọ ka a na-akpọ __________.
7. Ụdị nri anọ e ji mara ndị Igbo bụ: __________, __________, __________ na __________.
8. Mkpurụosisi atọ a na-ahụta n'ala Igbo gụnyere: __________, __________ na __________.
9. Ụdị ofe abụọ zuru Igbo ọnụ bụ: __________ na __________.
10. Ọrụaka anọ e ji mara ndị Igbo gụnyere: __________, __________, __________ na __________.`,
    workedSolution: String.raw`### Azịza Ajụjụ Nnwale (Section 1.5 — Mmalite na Omenala Ndị Igbo)

1. **Ụkpụrụ mmalite ndị Igbo atọ:**
   - **Mmalite n'ala Igbo n'onwe ya (Nri–Ọka / Epum ọkpụ)**, **Mmalite sitere n'ọwụwa anyanwụ / Izrel**, na **Mmalite sitere n'ala Ijipt / Bini**.
2. **Ụkpụrụ nke epum ọkpụ (autochthonous theory):** kwenyere na **ndị Igbo esighị ebe ọzọ bịa, kama ha ebiela n'ala Igbo (karịsịa gburugburu Nri, Ọka, Ọlụ na Okigwe) kemgbe ụwa**, dị ka ihe mgbe ochie e gwutara n'Igbo-Ukwu gosiri.
3. **Steeti ise ndị mebere ala Igbo:** **Abịa, Anambara, Ebonyi, Enugwu** na **Imo** *(a na-ahụkwa ndị Igbo n'akụkụ steeti Delta na Rivers)*.
4. **Agbataobi ndị Igbo:** **Igala/Idoma** (n'ebe ugwu), **Ibibio/Efik** (n'ọwụwa anyanwụ), **Ijaw/Ogoni** (n'ebe ndịda) na **Bini/Edo** (n'ọdịda anyanwụ).
5. **Olu dị iche iche a na-asụgasị na mpaghara ala Igbo:** **Olumba** *(Igbo dialects)*.
6. **Olu Igbo nke onye Igbo ọbụla ga-aghọta, nụ maọbụ gụọ:** **Igbo Izugbe** *(Standard Igbo)*.
7. **Ụdị nri anọ e ji mara ndị Igbo:** **Ji** (Yam), **Akpụ / Fufu** (Cassava), **Ede** (Cocoyam) na **Ọka / Agwa** (Maize / Beans; maọbụ *Achịcha / Ugba*).
8. **Mkpurụosisi atọ a na-ahụta n'ala Igbo:** **Oroma** (Orange), **Ụbe** (African Pear) na **Udara** (African Star Apple) *(maọbụ Unere, Aki bekee, Mangoro, Ọjị)*.
9. **Ụdị ofe abụọ zuru Igbo ọnụ:** **Ofe Egwusi** na **Ofe Onugbu / Ofe Oha / Ofe Nsara**.
10. **Ọrụaka anọ e ji mara ndị Igbo (site na 1.5):** **Ahịa** (Trading), **Ịkpụ Ụzụ** (Blacksmithing), **Ọrụ Ugbo/Ubi** (Farming) na **Ịkpụ Ụrọ** (Pottery) *(ndị ọzọ gụnyere Ọrụ Ịrụ Ụlọ, Ịgba Ọkpụkpụ, Ịkụ azụ, Ịtụ Osisi, Ịkụ Ngwọ)*.`,
  },
  {
    id: 'igb111-edide-udaume',
    courseCode: 'IGB 111',
    relatedCourseCodes: ['GST 112'],
    courseTitle: 'Igbo Language & Culture (Asụsụ na Omenala Igbo)',
    collegeId: 'SGS',
    level: '100 Level',
    mode: 'Concept & Lecture Explainer',
    title: 'Ajụjụ Nnwale (1–10): Nsoro Edide, Ndakọrịta Ụdaume, Mgbochiume & Myiriụdaume (Page 6)',
    dueDate: '',
    sourceNote: 'Igbo Textbook Page 6 · Sections 2.4–2.6 & Ajụjụ Nnwale',
    imageUrl: '/assets/aistudio/IMG-20261212-WA0098_a3979066.jpg',
    questionText: `Sections 2.4–2.6 · Ajụjụ Nnwale (Page 6):
1. Onyeisioche otu wepụtara nsoro edide e ji ede asụsụ Igbo ugbua bụ __________ n'afọ __________.
2. Mkpụrụedemede Igbo dị __________ n'ọnụọgụgụ.
3. Ụdaume Igbo dị __________ n'ọnụọgụgụ.
4. Depụta ụdaume mfe n'ezi usoro: __________, __________, __________, __________.
5. Depụta ụdaume arọ n'ezi usoro: __________, __________, __________, __________.
6. Mkpụrụokwu atọ rubere isi n'iwu ndakọrịta ụdaume bụ __________, __________ na __________.
7. Mkpụrụokwu atọ nupuru isi n'iwu ndakọrịta ụdaume bụ __________, __________ na __________.
8. Mgbochiume Igbo dị __________ n'ọnụọgụgụ.
9. Mgbochiume nge dị __________ n'ọnụọgụgụ, ebe ndị nke mkpị dị __________.
10. Myiriụdaume e nwere n'Igbo bụ __________ na __________.`,
    workedSolution: String.raw`### Azịza Ajụjụ Nnwale (Page 6 — Edide Igbo, Ụdaume na Mgbochiume)

1. **Onyeisioche otu & afọ:** **Dr. S. E. Ọnwụ (Onwu)** n'afọ **1961** *(Ọnwụ Orthography of 1961)*.
2. **Ọnụọgụgụ mkpụrụedemede Igbo:** **iri atọ na isii (36)** *(ụdaume 8 + mgbochiume 28 = 36)*.
3. **Ọnụọgụgụ ụdaume Igbo:** **asatọ (8)** *(a, e, i, ị, o, ọ, u, ụ)*.
4. **Ụdaume mfe (Light vowels / +ATR) n'ezi usoro:** **e, i, o, u**.
5. **Ụdaume arọ (Heavy vowels / −ATR) n'ezi usoro:** **a, ị, ọ, ụ**.
6. **Mkpụrụokwu atọ rubere isi n'iwu ndakọrịta ụdaume (site na 2.4.1):** **ite**, **ụlọ** na **ube** *(maọbụ akụ, oke, ọba, mgbede, ọnya, akịdị, añụrị — nke ọ bụla na-enwe naanị ụdaume otu otu)*.
7. **Mkpụrụokwu atọ nupuru isi n'iwu ndakọrịta ụdaume (site na 2.4.2):** **akupe**, **agidi** na **ụdaume** *(maọbụ alọ, Ashawo, suya, omenụkọ, chidịebere)*.
8. **Ọnụọgụgụ mgbochiume Igbo:** **iri abụọ na asatọ (28)**.
9. **Mgbochiume nge & mkpị:** Mgbochiume nge dị **iri na itoolu (19)** *(b, d, f, g, h, j, k, l, m, n, ñ, p, r, s, t, v, w, y, z)*, ebe ndị nke mkpị dị **itoolu (9)** *(ch, gb, gh, gw, kp, kw, nw, ny, sh)*.
10. **Myiriụdaume (Syllabic Nasals) abụọ e nwere n'Igbo:** **M** na **N** *(dị ka n'okwu: **m**miri, **m**manụ, **n**na, **n**ne)*.`,
  },

  // ================= MTH 112 (MATHS 112): Quadratic Equations =================
  {
    id: 'mth112-quadratic-assignment',
    courseCode: 'MTH 112',
    relatedCourseCodes: ['MTH 111'],
    courseTitle: 'Elementary Algebra II & Quadratic Equations (MATHS 112)',
    collegeId: 'COLPAS',
    level: '100 Level',
    mode: 'Step-by-Step Solution',
    title: 'MATHS 112 Assignment (07/12/2026) — Solving Quadratic Equations',
    dueDate: '2026-12-07',
    sourceNote: 'Handwritten Assignment Sheet · Dated 07/12/2026',
    imageUrl: '/assets/aistudio/IMG-20261212-WA0373_73d4a850.jpg',
    questionText: `MATHS 112 Assignment (Date: 07/12/2026)
Solve the following quadratic equations:
1. x² - 6x + 7 = 0
2. 3x² + 25x - 18 = 0
3. 4x² + 48x + 132 = 0`,
    workedSolution: String.raw`### Complete Step-by-Step Solutions — MATHS 112 Assignment

#### 1. Solve $x^2 - 6x + 7 = 0$
Using **completing the square** (or the quadratic formula with $a = 1, b = -6, c = 7$):
$$x^2 - 6x = -7$$
Add $\left(\frac{-6}{2}\right)^2 = 9$ to both sides:
$$x^2 - 6x + 9 = -7 + 9$$
$$(x - 3)^2 = 2$$
Taking the square root of both sides:
$$x - 3 = \pm\sqrt{2} \implies x = 3 \pm \sqrt{2}$$
**Exact Roots:** $x = 3 + \sqrt{2} \approx 4.414$ or $x = 3 - \sqrt{2} \approx 1.586$.

---

#### 2. Solve $3x^2 + 25x - 18 = 0$
Using **factorization**: find two numbers whose product is $a \cdot c = 3 \times (-18) = -54$ and whose sum is $b = +25$. Those numbers are $+27$ and $-2$:
$$3x^2 + 27x - 2x - 18 = 0$$
Factor by grouping:
$$3x(x + 9) - 2(x + 9) = 0$$
$$(3x - 2)(x + 9) = 0$$
Setting each factor to zero:
- $3x - 2 = 0 \implies x = \frac{2}{3}$
- $x + 9 = 0 \implies x = -9$

**Exact Roots:** $x = \frac{2}{3}$ or $x = -9$.

---

#### 3. Solve $4x^2 + 48x + 132 = 0$
First divide every term by $4$ to simplify:
$$x^2 + 12x + 33 = 0$$
Using **completing the square**:
$$x^2 + 12x = -33$$
Add $\left(\frac{12}{2}\right)^2 = 36$ to both sides:
$$x^2 + 12x + 36 = -33 + 36$$
$$(x + 6)^2 = 3$$
$$x + 6 = \pm\sqrt{3} \implies x = -6 \pm \sqrt{3}$$
**Exact Roots:** $x = -6 + \sqrt{3} \approx -4.268$ or $x = -6 - \sqrt{3} \approx -7.732$.`,
  },

  // ================= PHY 111: General Physics I (Mechanics & Heat) =================
  {
    id: 'phy111-exercises4-part1',
    courseCode: 'PHY 111',
    courseTitle: 'General Physics I (Mechanics & Heat)',
    collegeId: 'COLPAS',
    level: '100 Level',
    mode: 'Step-by-Step Solution',
    title: 'Exercises 4 (Part A · Page 61, Q1–Q10): Newton’s Laws, Momentum & Friction',
    dueDate: '',
    sourceNote: 'Physics Textbook Page 61 · Exercises 4 (Questions 1–10)',
    imageUrl: '/assets/aistudio/IMG-20261212-WA0368_d65d5325.jpg',
    questionText: `Exercises 4 (Page 61 · Questions 1–10):
1. Which of the following is/are correct about Newton's laws of motion:
   I. Newton's first law of motion is otherwise known as law of inertia
   II. The rate of change of linear momentum is not directly proportional to the applied force
   III. Ft = impulse
   A. I & II only   B. I and III only   C. I, II and III only   D. II only

2. An object of mass 10 kg rests on a frictionless horizontal surface. How large an acceleration will it undergo if a horizontal force of 12 N acts on it?
   A. 1 m/s²   B. 1.2 m/s²   C. 2.2 m/s²   D. 1.5 m/s²

3. A body of 6 kg undergoes a constant horizontal acceleration of 2 m/s². Calculate the resultant horizontal force acting on the body. What will be the resultant force on the body when it moves with a uniform velocity of 5 m/s?
   A. 12 N, 0 N   B. 12 N, 3 N   C. 12 N, 3 N   D. 15 N, 4 N

4. A 10 kg block is at rest. A constant force F acts on the block along the x-axis. At time t = 2 secs the block moves 8 m. Find F.
   A. 30 N   B. 40 N   C. 50 N   D. 60 N

5. Which of the following is correct about Newton's third law of motion?
   I. When a person in a boat throws out a package, the boat moves in the opposite direction.
   II. If a moving car hits a stationary car B, the force exerted on B by A will be the same as action of B on A.
   III. It has a very useful application in the operation of jet aeroplanes and rockets.
   A. III only   B. I & II only   C. I, II & III only   D. I & III only

6. A revolver of mass 5 kg releases a bullet of mass 0.10 kg at a speed of 100 m/s. Find the revolver's recoil speed.
   A. 3 m/s   B. 4 m/s   C. 2 m/s   D. 3.5 m/s

7. A car of mass 200 kg, moving with a forward acceleration of 3 m/s² is acted upon by a constant resistive force of 500 N. Calculate the force exerted from the engine to maintain this forward acceleration.
   A. 1000 N   B. 1,100 N   C. 1,200 N   D. 1,300 N

8. Which of the following is/are ways of reducing the effect of friction:
   I. Lubrication   II. Streamlining   III. Polishing the surfaces in contact   IV. Pouring water on the surface of the contact.
   A. I, II & IV only   B. I, II & III only   C. IV only   D. I only

9. An object of mass 5 kg rests on a plane. The coefficient of static friction is 0.2. Find the maximum value of θ for which the object remains at rest on the plane.
   A. 11.3°   B. 17.0°   C. 12.0°   D. 13.2°

10. What is the weight of a 60 kg astronaut on the moon (g = 1.7 m/s²)?
   A. 100 N   B. 120 N   C. 102 N   D. 110 N`,
    workedSolution: String.raw`### Worked Solutions — Exercises 4 (Page 61, Questions 1–10)

1. **Answer: B (I and III only)**
   - **I** is true (1st Law = Law of Inertia). **II** is false (Newton's 2nd Law states rate of change of momentum *is* directly proportional to applied force). **III** is true ($\text{Impulse} = F\Delta t$).
2. **Answer: B ($1.2\text{ m/s}^2$)**
   - $a = \frac{F}{m} = \frac{12\text{ N}}{10\text{ kg}} = 1.2\text{ m/s}^2$.
3. **Answer: A ($12\text{ N}, 0\text{ N}$)**
   - During acceleration: $F = ma = 6 \times 2 = 12\text{ N}$.
   - At uniform velocity ($a = 0$): $F_{\text{net}} = 6 \times 0 = 0\text{ N}$.
4. **Answer: B ($40\text{ N}$)**
   - From rest ($u = 0$): $s = \frac{1}{2}at^2 \implies 8 = \frac{1}{2}a(2)^2 = 2a \implies a = 4\text{ m/s}^2$.
   - Force: $F = ma = 10 \times 4 = 40\text{ N}$.
5. **Answer: C (I, II & III only)** *(Magnitude note: in magnitude $|F_{AB}| = |F_{BA}|$, though vector directions are strictly opposite; if "same" is read strictly as vector direction, D — I & III only — applies. Both I and III are direct applications of Newton's 3rd Law).*
6. **Answer: C ($2\text{ m/s}$)**
   - Conservation of momentum: $m_r v_r = m_b v_b \implies 5 v_r = 0.10 \times 100 = 10 \implies v_r = \frac{10}{5} = 2\text{ m/s}$.
7. **Answer: B ($1,100\text{ N}$)**
   - $F_{\text{engine}} - F_{\text{resist}} = ma \implies F_{\text{engine}} - 500 = 200 \times 3 = 600 \implies F_{\text{engine}} = 1,100\text{ N}$.
8. **Answer: B (I, II & III only)**
   - Lubrication, streamlining, and polishing contact surfaces are standard friction-reduction methods.
9. **Answer: A ($11.3^\circ$)**
   - At the limiting angle of repose: $\tan\theta_{\max} = \mu_s = 0.2 \implies \theta_{\max} = \arctan(0.2) \approx 11.31^\circ$.
10. **Answer: C ($102\text{ N}$)**
    - $W = mg_{\text{moon}} = 60 \times 1.7 = 102\text{ N}$.`,
  },
  {
    id: 'phy111-exercises4-part2',
    courseCode: 'PHY 111',
    courseTitle: 'General Physics I (Mechanics & Heat)',
    collegeId: 'COLPAS',
    level: '100 Level',
    mode: 'Step-by-Step Solution',
    title: 'Exercises 4 (Part B · Page 62, Q11–Q20): Pulleys, Elevators & Dynamics',
    dueDate: '',
    sourceNote: 'Physics Textbook Page 62 · Exercises 4 (Questions 11–20)',
    imageUrl: '/assets/aistudio/IMG-20261212-WA0370_0e735352.jpg',
    questionText: `Exercises 4 (Page 62 · Questions 11–20):
11. A big lump of meat of mass 5 kg is hung from a spring balance in an elevator. Find the reading of the balance if: (i) the elevator is moving with a steady speed; (ii) the elevator is moving upwards with acceleration of 0.2 m/s² (g = 10 m/s²).
12. A net force of 20 N acts on a 5 kg object: (a) What acceleration does the object have? (b) Determine how far the object travels, starting from rest, to acquire a speed of 8 m/s.
13. If the weight W is supported by the arrangement of pulleys as shown in the Figure (single fixed overhead pulley with force F pulling downward on one side and weight W hanging on the other, suspended by tension T), what force F must be applied to keep the system in equilibrium? What is the tension T in the rope securing the upper pulley to the overhead support?
14. A child has a toy car on a horizontal platform. The car starts from rest and reaches a maximum speed in 4 s. If the mass of the car is 0.1 kg and engine has an effective pull of 0.4 N, find the acceleration and the maximum speed of the car.
15. If an 8 kg mass is pulled up an incline at a constant speed, determine (a) the tension in the string and (b) the coefficient of friction between the 8 kg mass and the surface (assume there is no friction between the cord and the pulley).
16. A space traveller whose mass is 75 kg leaves Earth. Compute his weight on (a) Earth, g = 10 m/s², (b) Mars, g = 3.8 m/s², and (c) interplanetary space free from gravity. (d) What is the mass in each of these locations?
17. A slingshot accelerates a 12 g stone to a velocity of 35 m/s within a distance of 5.0 cm. To what (constant) force is the stone subjected during the acceleration?
18. A block of ice slides down a 45° inclined plane in twice the time it takes to slide down a 45° frictionless inclined plane. What is the coefficient of kinetic friction between the ice block and the incline?
19. A 0.20 kg mass attached to the end of a spring is whirled in a vertical circle by a student. At some position, the mass experiences a downward force of -62j N and a horizontal force 38i N. Determine its acceleration in this position.
20. Forces F₁ (east) and F₂ are simultaneously applied to a 3.0 kg mass. When F₂ is east, a = 5.0 m/s² east and when F₂ is west, a = 1.0 m/s² east. Determine the magnitude of F₁ and F₂.`,
    workedSolution: String.raw`### Worked Solutions — Exercises 4 (Page 62, Questions 11–20)

11. **Elevator Spring Balance ($m = 5\text{ kg}, g = 10\text{ m/s}^2$):**
    - (i) Steady speed ($a = 0$): $R = mg = 5 \times 10 = \mathbf{50\text{ N}}$ *(or $5.0\text{ kg}$ reading)*.
    - (ii) Moving upward at $a = 0.2\text{ m/s}^2$: $R = m(g + a) = 5(10 + 0.2) = \mathbf{51\text{ N}}$ *(or $5.1\text{ kg}$ reading)*.

12. **Net Force $20\text{ N}$ on $5\text{ kg}$:**
    - (a) $a = \frac{F}{m} = \frac{20}{5} = \mathbf{4\text{ m/s}^2}$.
    - (b) $v^2 = u^2 + 2as \implies 8^2 = 0 + 2(4)s \implies s = \frac{64}{8} = \mathbf{8\text{ m}}$.

13. **Single Fixed Overhead Pulley:**
    - Tension throughout the continuous cord equals the load: $\mathbf{F = W}$.
    - Both vertical sides of the cord pull down on the pulley: $\mathbf{T = F + W = 2W}$.

14. **Toy Car ($m = 0.1\text{ kg}, F = 0.4\text{ N}, t = 4\text{ s}$):**
    - $a = \frac{F}{m} = \frac{0.4}{0.1} = \mathbf{4\text{ m/s}^2}$.
    - $v_{\max} = u + at = 0 + 4(4) = \mathbf{16\text{ m/s}}$.

15. **8 kg Mass Pulled Up an Incline at Constant Speed:**
    - *(Note: the textbook print omits the incline angle $\theta$ and hanging/applied force or $\mu_k$ value. In symbolic form for any angle $\theta$ with $m = 8\text{ kg}$ and $g = 10\text{ m/s}^2$):*
    - Along the plane ($a = 0$): $T = mg\sin\theta + f_k = 80\sin\theta + \mu_k(80\cos\theta)$.
    - Hence **(a)** $T = 80(\sin\theta + \mu_k\cos\theta)\text{ N}$ (or $T = m_{\text{hanging}} g$ if pulled by a known hanging mass), and **(b)** $\mu_k = \frac{T - 80\sin\theta}{80\cos\theta}$. Substitute the specific angle $\theta$ given by your lecturer.

16. **Space Traveller ($m = 75\text{ kg}$):**
    - (a) Earth: $W = 75 \times 10 = \mathbf{750\text{ N}}$.
    - (b) Mars: $W = 75 \times 3.8 = \mathbf{285\text{ N}}$.
    - (c) Interplanetary space ($g = 0$): $W = \mathbf{0\text{ N}}$.
    - (d) Mass is invariant everywhere: **$\mathbf{75\text{ kg}}$** at all three locations.

17. **Slingshot ($m = 0.012\text{ kg}, v = 35\text{ m/s}, s = 0.05\text{ m}$):**
    - $a = \frac{v^2}{2s} = \frac{35^2}{2(0.05)} = \frac{1225}{0.10} = 12,250\text{ m/s}^2$.
    - $F = ma = 0.012 \times 12,250 = \mathbf{147\text{ N}}$.

18. **Ice Block on $45^\circ$ Incline ($t_f = 2t_0$):**
    - For equal slide distance $s = \frac{1}{2}at^2$: $\frac{a_f}{a_0} = \left(\frac{t_0}{t_f}\right)^2 = \frac{1}{4}$.
    - $a_0 = g\sin 45^\circ$ and $a_f = g(\sin 45^\circ - \mu_k\cos 45^\circ)$.
    - Since $\sin 45^\circ = \cos 45^\circ$: $1 - \mu_k = \frac{1}{4} \implies \mu_k = \frac{3}{4} = \mathbf{0.75}$.

19. **2D Vector Acceleration ($m = 0.20\text{ kg}, \mathbf{F} = 38\mathbf{i} - 62\mathbf{j}\text{ N}$):**
    - $\mathbf{a} = \frac{\mathbf{F}}{m} = \frac{38\mathbf{i} - 62\mathbf{j}}{0.20} = \mathbf{(190\mathbf{i} - 310\mathbf{j})\text{ m/s}^2}$.
    - Magnitude: $|\mathbf{a}| = \sqrt{190^2 + (-310)^2} = \sqrt{132,200} \approx \mathbf{363.6\text{ m/s}^2}$ (at $58.5^\circ$ below $+x$ axis).

20. **Two Forces $F_1, F_2$ on $m = 3.0\text{ kg}$:**
    - Both east: $F_1 + F_2 = 3.0 \times 5.0 = 15.0\text{ N}$.
    - $F_2$ west: $F_1 - F_2 = 3.0 \times 1.0 = 3.0\text{ N}$.
    - Add equations: $2F_1 = 18.0 \implies \mathbf{F_1 = 9.0\text{ N}}$, and $\mathbf{F_2 = 15.0 - 9.0 = 6.0\text{ N}}$.`,
  },
];

export function getCourseAssignmentsForCode(code: string): CourseAssignmentSheet[] {
  const norm = code.trim().toUpperCase().replace(/^MATHS\s+/, 'MTH ');
  return COURSE_ASSIGNMENT_BANK.filter(
    (item) =>
      item.courseCode.toUpperCase() === norm ||
      (item.relatedCourseCodes ?? []).some((rc) => rc.toUpperCase() === norm)
  );
}
