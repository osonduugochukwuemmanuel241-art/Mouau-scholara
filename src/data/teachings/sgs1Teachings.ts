import type { ModuleSeed } from './types';

export const SGS1_TEACHINGS: Record<string, ModuleSeed> = {
  'GST 111::0': {
    summary:
      'English grammar builds from individual word classes (parts of speech) through phrases and clauses to simple, compound, complex, and compound-complex sentences used in formal university writing.',
    learningObjectives: [
      'Classify all eight parts of speech accurately according to syntactic function in context.',
      'Distinguish independent (main) clauses from dependent (subordinate) noun, adjectival, and adverbial clauses.',
      'Construct and punctuate simple, compound, complex, and compound-complex sentences without comma splices or fragments.',
      'Eliminate dangling modifiers and run-on errors in academic essays and lab reports.',
    ],
    coreTeaching: String.raw`### 1. The Eight Parts of Speech (Functional Grammar)
A word's part of speech is determined by its **syntactic role in a sentence**, not merely by its dictionary form:
- **Open (Lexical) Classes:** Nouns (name entities/concepts), Verbs (express action or state of being; finite vs. non-finite), Adjectives (modify nouns), Adverbs (modify verbs, adjectives, or whole clauses).
- **Closed (Function) Classes:** Pronouns (replace noun phrases), Prepositions (show spatial/temporal/logical relation, e.g., *in, under, despite*), Conjunctions (coordinating *FANBOYS*, subordinating *although, because, since*, correlative *neither...nor*), Interjections.

### 2. Phrases vs. Clauses
- **Phrase:** A group of related words **without** both a subject and a finite verb (e.g., *on the Umudike campus*, *conducting the soil assay*).
- **Independent (Main) Clause:** Contains subject + finite verb and expresses a complete thought (*The soil sample dried overnight.*).
- **Dependent (Subordinate) Clause:** Contains subject + finite verb introduced by a subordinator or relative pronoun, functioning as:
  1. **Noun Clause:** Acts as subject or object (*What the trial revealed* surprised everyone).
  2. **Adjectival (Relative) Clause:** Modifies a noun (*The variety **which resists mosaic virus** yielded 28 t/ha*).
  3. **Adverbial Clause:** Shows time, cause, condition, or concession (*Although rainfall arrived late, germination succeeded*).

### 3. Structural Sentence Classification
| Sentence Type | Clause Formula | Coordinator / Marker | Academic Example |
| :--- | :--- | :--- | :--- |
| **Simple** | 1 Independent | None | *Cassava thrives on well-drained sandy loam.* |
| **Compound** | 2+ Independent | Comma + FANBOYS or ';' | *Soil pH dropped, so the agronomist applied lime.* |
| **Complex** | 1 Indep. + 1+ Dep. | *because, although, which* | *Because rainfall peaked early, farmers planted maize.* |
| **Compound-Complex** | 2+ Indep. + 1+ Dep. | Both combined | *When testing ended, data were logged, and the team published.* |`,
    keyFormulasOrRules: [
      'FANBOYS Coordinating Conjunctions: For, And, Nor, But, Or, Yet, So (precede with a comma when joining two full clauses)',
      'Never join two independent clauses with only a comma (Comma Splice) — use a semicolon, period, or comma + FANBOYS',
      'A non-finite verb phrase (-ing participle or to-infinitive) alone cannot form a complete sentence (Sentence Fragment error)',
      'Functional Sentence Types by Purpose: Declarative (statement), Interrogative (question), Imperative (command), Exclamatory',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Deconstructing Clauses & Fixing a Comma Splice',
        problem: String.raw`Identify the clause error in: *"The bioreactor reached optimal temperature, the microbial yield doubled immediately."* Rewrite it as (a) compound, and (b) complex.`,
        solution: String.raw`**Diagnosis:** Two independent clauses are joined by only a comma (**comma splice**).
- **(a) Compound fix:** *"The bioreactor reached optimal temperature, **and** the microbial yield doubled immediately."* (or use ';').
- **(b) Complex fix:** *"**Once** the bioreactor reached optimal temperature, the microbial yield doubled immediately."*`,
      },
      {
        title: 'Example 2 · Quantitative Sentence-Length Rhythm Model',
        problem: String.raw`In readability stylistics, a writer alternates concise and long sentences cyclically according to $L(k) = 16 + 8\sin\left(\frac{\pi k}{2}\right)$ words for $k = 0,1,2,3$. Compute $L(k)$ at each index.`,
        solution: String.raw`- $k = 0$: $16 + 8\sin(0) = 16$ words (balanced complex sentence).
- $k = 1$: $16 + 8\sin(\pi/2) = 24$ words (compound-complex elaboration).
- $k = 2$: $16 + 8\sin(\pi) = 16$ words.
- $k = 3$: $16 + 8\sin(3\pi/2) = 8$ words (punchy simple sentence).`,
      },
    ],
    examPitfalls: [
      'Confusing conjunctive adverbs ("however", "therefore", "moreover") with coordinating conjunctions — words like "however" require a semicolon (; however,) before them when joining two clauses.',
      'Treating a long participial phrase ("Having harvested all tubers before sunset.") as a full sentence.',
      'Misidentifying words like "fast" without checking syntactic role in the exact sentence.',
    ],
    practiceQuestions: [
      {
        question: 'Classify the sentence: "Although the rain delayed fieldwork, the students completed their plots, and the supervisor recorded the readings."',
        answer: '**Compound-Complex sentence**: one dependent adverbial clause (*Although the rain delayed fieldwork*) plus two independent clauses joined by *, and*.',
      },
      {
        question: 'Identify the grammatical name and function of: "**That the lab sample was contaminated** delayed the graduation report."',
        answer: 'Grammatical Name: **Noun clause**. Function: **Subject of the verb "delayed"**.',
      },
      {
        question: 'Correct the dangling modifier: "Walking across the Umudike farm, the cassava ridges looked green."',
        answer: '*"Walking across the Umudike farm, **the students observed that** the cassava ridges looked green."* (Supply the human subject after the opening phrase).',
      },
    ],
    nigerianContext:
      'MOUAU GST 111 CBT exams heavily test grammatical names and functions of clauses as well as punctuation of compound and complex sentences.',
  },

  'GST 111::1': {
    summary:
      'Grammatical concord requires the finite verb to match the true head noun of the subject in number and person, ignoring intervening prepositional or parenthetical modifiers.',
    learningObjectives: [
      'Identify the syntactic headword of complex noun phrases containing prepositional modifiers.',
      'Apply singular concord rules to indefinite pronouns, abstract/uncountable nouns, and single-unit measurements.',
      'Apply the Proximity Rule accurately for correlative pairs (either...or, neither...nor, not only...but also).',
      'Distinguish notional concord in collective nouns, "a number of" vs. "the number of", and subjunctive constructions.',
    ],
    coreTeaching: String.raw`### 1. Core Principles of Subject-Verb Agreement
In formal academic English, the finite verb must agree in **number** and **person** with the **head noun** of the subject phrase:
- **Intervening Modifiers ("Distractors"):** Phrases introduced by *with, together with, along with, as well as, in addition to, accompanied by* do **not** create a plural subject:
  - *The Vice-Chancellor, accompanied by the Deans, **is** addressing freshers.*

### 2. Indefinite Pronouns & Quantifiers
- **Always Singular:** *each, every, everyone, everybody, someone, anyone, nobody, neither, either, one, much, little*.
- **Always Plural:** *several, few, both, many*.
- **Context-Dependent (SANAM):** *Some, Any, None, All, Most* take singular verbs with uncountable nouns (*All of the water **was** filtered*) and plural verbs with countable plural nouns (*All of the flasks **were** sterilized*).

### 3. Correlative Proximity, Collective Nouns & Tricky Pairs
| Structure | Rule | Correct Example |
| :--- | :--- | :--- |
| **Either A or B / Neither A nor B** | Verb agrees with **B (nearest subject)** | *Neither the technician nor the students **were** absent.* |
| **A number of + Plural N** | Meaning "many" -> **Plural verb** | *A number of textbooks **are** missing.* |
| **The number of + Plural N** | Meaning "count" -> **Singular verb** | *The number of admissions **has** risen.* |
| **Collective Noun (Senate, Jury)** | Acting as one unit -> **Singular**; divided -> **Plural** | *The Senate **has** approved the calendar.* |
| **Plural-form Singular Subjects** | *Mathematics, physics, news, measles, economics* | *Physics **is** compulsory for CEET.* |`,
    keyFormulasOrRules: [
      'Rule of Intervening Phrases: Strip away "with / as well as / together with" phrases mentally to locate the true head noun',
      'Proximity Rule: With "either...or" / "neither...nor", match the verb to the noun directly before the verb',
      'Fixed Quantities: Sums of money, time periods, weights, and volumes acting as one block take a singular verb',
      '"One of the + plural noun + who/that" takes a plural verb inside the relative clause',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Diagnosing Multiple Concord Traps',
        problem: String.raw`Correct the errors in: (a) *"A crate of laboratory glassware were delivered."* (b) *"Each of the engineers submit their own report."* (c) *"The number of applicants have increased."*`,
        solution: String.raw`- **(a)** Headword is singular *"crate"*: *"A crate of laboratory glassware **was** delivered."*
- **(b)** *"Each"* is singular: *"Each of the engineers **submits his or her** own report."*
- **(c)** *"The number of"* refers to a single numerical count: *"The number of applicants **has** increased."*`,
      },
      {
        title: 'Example 2 · Proximity & Waveform Instrumentation Concord',
        problem: String.raw`Choose the correct verbs:
1. *"Neither the oscilloscope nor the two sine-wave generators (is / are) calibrated."*
2. *"Two hundred millilitres of $0.5\text{ M}$ reagent (was / were) heated to $60^\circ\text{C}$."*`,
        solution: String.raw`1. Closest noun to the verb is plural *"generators"* -> **are** calibrated.
2. Single measured liquid volume treated as one experimental batch -> **was** heated.`,
      },
    ],
    examPitfalls: [
      'Matching the verb to the noun inside an "of"-phrase ("The quality of the mangoes *are* good" -> WRONG; use **is**).',
      'Using plural verbs with "more than one" (takes a singular verb: "More than one student **was** late").',
      'Misapplying proximity when "as well as" is used—only "or/nor" uses proximity!',
    ],
    practiceQuestions: [
      {
        question: 'Choose the right verb: "The HOD, as well as two senior technologists, (attends / attend) the senate meeting every Tuesday."',
        answer: '**attends**, because the singular subject "The HOD" governs the verb.',
      },
      {
        question: 'Choose the right verb: "Every lecturer and every student (is / are) expected to wear a lab coat."',
        answer: '**is**, because "every...and every..." always takes a singular verb.',
      },
      {
        question: 'Choose the right verb: "Ten million Naira (was / were) allocated to upgrade the soil lab."',
        answer: '**was**, because a monetary sum viewed as a single allocation takes a singular verb.',
      },
    ],
    nigerianContext:
      'Concord is the single highest-frequency grammar topic in MOUAU GST 111 exams and Nigerian civil service aptitude tests.',
  },

  'GST 111::2': {
    summary:
      'An academic paragraph develops a single controlling idea through a sharp topic sentence, logical unity, smooth cohesive transitions, and adequate supporting evidence.',
    learningObjectives: [
      'Craft clear topic sentences stating both the paragraph subject and its controlling claim.',
      'Maintain paragraph unity by eliminating tangential or off-topic sentences.',
      'Achieve coherence using transitional markers, pronoun reference, lexical repetition, and parallel structure.',
      'Develop paragraphs fully using illustration, comparison/contrast, cause-and-effect, and definition patterns.',
    ],
    coreTeaching: String.raw`### 1. Anatomy of an Academic Paragraph
Every well-built university paragraph develops **one** core idea:
1. **Topic Sentence:** Opens the paragraph; states the **topic** + **controlling idea**.
2. **Supporting Sentences:** Supply concrete facts, statistical data, definitions, citations, or worked examples proving the topic sentence.
3. **Concluding / Linking Sentence:** Synthesizes the point and bridges cleanly to the next paragraph.

### 2. Unity vs. Coherence
- **Unity:** Every single sentence directly supports the controlling idea in the topic sentence. Any off-topic sentence breaks unity.
- **Coherence:** Ideas flow seamlessly from sentence to sentence via:
  - **Transitional Devices:** *Addition* ('furthermore, moreover'), *Contrast* ('however, conversely'), *Cause/Effect* ('consequently, therefore'), *Illustration* ('for instance').
  - **Pronoun & Determiner Chains:** Referring cleanly back to antecedents (*this enzyme*, *these findings*).
  - **Logical Ordering:** Chronological, Spatial, or Climactic (least to most important).

### 3. Methods of Paragraph Development
| Development Pattern | Typical Signal Words | Best Academic Use |
| :--- | :--- | :--- |
| **Cause & Effect** | *consequently, due to, results in* | Explaining mechanisms, erosion, inflation |
| **Comparison / Contrast** | *similarly, whereas, in contrast* | Comparing theories, crop varieties, algorithms |
| **Classification / Division** | *categorized into, comprises* | Taxonomy, system parts, budget items |
| **Illustration** | *for example, namely, specifically* | Grounding abstract claims with data |`,
    keyFormulasOrRules: [
      'One Paragraph = One Controlling Idea (Unity Principle)',
      'PIEE Structure: Point (Topic Sentence) -> Illustration (Evidence) -> Explanation (Analysis) -> Evaluation/Link',
      'Avoid naked pronoun openers like "This shows..." without a clarifying noun ("This yield gap shows...")',
      'Coherence bridges ideas using logic transitions, repeated keywords, and consistent tense/voice',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Auditing Unity & Inserting Transitions',
        problem: String.raw`Identify the sentence that breaks unity:
(1) Solar dryers cut post-harvest maize losses in Abia State. (2) Open-air drying exposes grains to rain and aflatoxin fungi. (3) Solar cabinet dryers raise temperature above $50^\circ\text{C}$. (4) **MOUAU was established in 1992 as an agricultural university.** (5) Consequently, farmers preserve seed viability longer.`,
        solution: String.raw`Sentence **(4)** breaks paragraph unity because MOUAU's founding year is unrelated to solar drying efficiency. Deleting sentence (4) restores strict unity and makes sentence (5)'s *"Consequently"* follow logically from sentence (3).`,
      },
      {
        title: 'Example 2 · Matching Transitions to Periodic Data Direction',
        problem: String.raw`Suppose a report tracks quarterly drought index as $S(t) = 50 + 25\sin\left(\frac{\pi t}{2}\right)$ for $t = 0,1,2,3$. How should transition markers reflect changes from $t=1$ to $t=3$?`,
        solution: String.raw`- $t = 1$: $S(1) = 75$ (peak severity) -> introduce evidence with *"Specifically,..."*.
- $t = 2$: $S(2) = 50$ -> signal shift with *"Subsequently,..."*.
- $t = 3$: $S(3) = 25$ (trough) -> mark contrast with *"Conversely, by the third quarter..."*.`,
      },
    ],
    examPitfalls: [
      'Writing a bare fact as a topic sentence ("Nigeria gained independence in 1960.") rather than a developable claim.',
      'Overusing transitions mechanically ("Moreover... Furthermore...") where no real logical addition exists.',
      'Dumping a 250-word wall of text covering three unrelated arguments without paragraph breaks.',
    ],
    practiceQuestions: [
      {
        question: 'Distinguish between "paragraph unity" and "paragraph coherence" in one crisp sentence each.',
        answer: '**Unity** means every sentence develops the single controlling idea of the topic sentence; **coherence** means sentences connect smoothly via transitions, pronouns, and logical order.',
      },
      {
        question: 'Upgrade this weak topic sentence into an analytical claim: "Soil erosion is in South-East Nigeria."',
        answer: '*"Gully soil erosion in South-East Nigeria severely degrades arable farmland through intense tropical rainfall runoff, deforestation, and poor drainage."*',
      },
      {
        question: 'Which transition best fits: "Fertilizer increased cob size; [GAP], excessive nitrogen delayed crop maturity."',
        answer: '**however** (or **nevertheless**), because the second clause introduces a contrasting negative side effect.',
      },
    ],
    nigerianContext:
      'Essential for writing high-scoring GST essays, SIWES technical reports, and final-year undergraduate project reviews at MOUAU.',
  },

  'GST 111::3': {
    summary:
      'Active academic listening, structured note-taking (Cornell, Outline, Mapping), and SQ3R reading comprehension turn fast university lectures and dense textbooks into retrievable exam knowledge.',
    learningObjectives: [
      'Distinguish passive hearing from active critical listening in large lecture theatres.',
      'Apply the Cornell Note-Taking System, Outline Method, and Mind Mapping to different course types.',
      'Execute the SQ3R study reading strategy for heavy textbooks and research papers.',
      'Use skimming, scanning, and context clues to boost reading speed without losing comprehension.',
    ],
    coreTeaching: String.raw`### 1. Academic Listening vs. Hearing
Listening in a 300-seat hall requires active cognitive filtering:
- **Pre-Listening Preparation:** Preview module titles and key terms before class.
- **Cue Recognition:** Listen for lecturer signal phrases (*"There are three causes..."*, *"Note carefully..."*).
- **Barriers:** Semantic jargon overload, fatigue, and attempting verbatim word-for-word dictation.

### 2. Three High-Yield Note-Taking Systems
| Method | Page Layout | Best Suited For | Core Advantage |
| :--- | :--- | :--- | :--- |
| **Cornell System** | Cue column (30%) + Notes (70%) + Summary | Almost all lectures | Built-in active recall cue column |
| **Outline Method** | Indented hierarchy ('I -> A -> 1') | Structured humanities, biology | Shows topic-subtopic hierarchy fast |
| **Concept / Mind Map** | Central node branching radially | Systems, metabolic pathways | Reveals non-linear links at a glance |

### 3. Reading Comprehension & Speed Strategies
- **Skimming:** Reading headings, topic sentences, and summaries rapidly to grasp the **main gist**.
- **Scanning:** Sweeping text swiftly to locate a **specific fact** (a date, formula, or value).
- **Intensive Reading (SQ3R):** **S**urvey -> **Q**uestion -> **R**ead -> **R**ecite (recall closed-book) -> **R**eview.`,
    keyFormulasOrRules: [
      'SQ3R Reading Cycle: Survey -> Question -> Read -> Recite -> Review',
      'Cornell Ratio: 30% Cue Questions on left, 70% Structured Notes on right, 4-line Summary at bottom',
      'Active Reading eliminates Subvocalization and Regression (re-reading lines needlessly)',
      'Lecturer board emphasis and repetition signal high-probability CBT/exam items',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Converting Lecture Speech into Cornell Notes',
        problem: String.raw`A lecturer states: *"Valid experimental induction needs three conditions: sufficient observations, varied environments, and zero counter-examples."* Format this in Cornell style.`,
        solution: String.raw`- **Cue Column (Left):** *What 3 conditions validate induction?*
- **Notes Column (Right):** 1. Sufficient observations; 2. Varied environments; 3. Zero counter-examples.
- **Bottom Summary:** *Induction requires broad, varied evidence free of falsifying cases.*`,
      },
      {
        title: 'Example 2 · Matching Dense Reading to Circadian Focus Cycles',
        problem: String.raw`Suppose reading alertness follows $A(t) = 75 + 20\sin\left(\frac{\pi(t - 7)}{6}\right)$ percent between $7\text{ am}$ and $1\text{ pm}$. At what hour is comprehension focus highest?`,
        solution: String.raw`Maximum occurs when $\sin\left(\frac{\pi(t-7)}{6}\right) = 1 \implies \frac{\pi(t-7)}{6} = \frac{\pi}{2} \implies t = 10\text{ am}$ ($A = 95\%$). Schedule heavy SQ3R chapters at $10\text{ am}$ and quick Cornell cue reviews in lower-focus slots.`,
      },
    ],
    examPitfalls: [
      'Confusing **skimming** (main gist) with **scanning** (locating one specific number or keyword).',
      'Writing verbatim dictation instead of abbreviated keywords and structured summaries.',
      'Highlighting passively without performing the closed-book "Recite" self-test step of SQ3R.',
    ],
    practiceQuestions: [
      {
        question: 'When hunting for a single crop yield statistic inside a 40-page FAO PDF, are you skimming or scanning?',
        answer: '**Scanning**, because you are searching rapidly for one specific factual datum.',
      },
      {
        question: 'What is the purpose of the left-hand column in the Cornell Note-Taking System?',
        answer: 'It stores **cue keywords and self-test questions** for active recall revision.',
      },
      {
        question: 'List the 5 steps of SQ3R in exact order.',
        answer: '**Survey, Question, Read, Recite, Review**.',
      },
    ],
    nigerianContext:
      'Helps MOUAU 100-level students keep pace with dense lecture schedules across large halls before CBT mid-semesters.',
  },

  'GST 112::0': {
    summary:
      'Pre-colonial Nigerian societies evolved diverse governance models ranging from the decentralized Igbo village democracy and Yoruba constitutional monarchy to the centralized Hausa-Fulani Emirate.',
    learningObjectives: [
      'Contrast decentralized governance in pre-colonial Igboland with centralized states in Oyo and Hausa-Fulani Emirates.',
      'Explain how checks and balances prevented tyranny in the Oyo Empire (Alaafin, Oyomesi, Ogboni).',
      'Describe the administrative, judicial, and fiscal structure of the Sokoto Caliphate and Emirate system.',
      'Identify the socio-political roles of age-grades, title societies (Ozo), and Umuada in traditional Igbo society.',
    ],
    coreTeaching: String.raw`### 1. The Igbo Decentralized (Segmentary) System
Pre-colonial Igbo society rejected absolute monarchs in most polities in favor of **direct village democracy**:
- **Political Units:** *Umunna* (patrilineage) -> *Ogbe* (village) -> *Obodo* (town).
- **Oha-na-Eze (Village Assembly):** Open assembly requiring **consensus**, not simple majority rule.
- **Council of Elders (*Ndichie / Ofo* holders):** Custodians of ancestral morality (*Omenala*).
- **Executive & Regulatory Arms:** **Age-Grades (*Otu Ebiri*)** enforced fines, cleared roads, and defended the town; **Ozo Title Holders** arbitrated disputes; **Umuada** (married daughters) exercised powerful peacemaking authority.

### 2. The Yoruba Constitutional Monarchy (Oyo Empire Model)
- **The Alaafin:** Sacred executive king (*Ekeji Orisa*).
- **The Oyomesi (7 Chiefs led by the Bashorun):** Legislative check; could reject a tyrannical Alaafin by presenting an empty calabash (deposition).
- **The Ogboni Society:** Judicial and spiritual mediator between Alaafin and Oyomesi.
- **Are-Ona-Kakanfo:** Military cavalry general stationed outside the capital.

### 3. The Hausa-Fulani Centralized Emirate System (Post-1804 Jihad)
Under Usman dan Fodio's Sokoto Caliphate, Emirates operated **theocratic centralization** under Sharia:
- **Officials:** *Emir*, *Waziri* (Prime Minister), *Galadima*, *Madawaki* (cavalry), *Dogari* (police), *Ma'aji* (treasurer collecting *Zakat*, *Jangali* cattle tax, *Kharaj*), and *Alkali* (Sharia judge).

### 4. Comparative Matrix
| System | Structure | Primary Check on Power | Tax Base | Judicial Body |
| :--- | :--- | :--- | :--- | :--- |
| **Igbo** | Decentralized / Direct | Consensus, Umuada, Ozo | Communal levies | Elders + Age-grades |
| **Yoruba (Oyo)** | Constitutional Monarchy | Oyomesi + Ogboni | Tribute, tolls | Alaafin-in-Council / Ogboni |
| **Hausa-Fulani** | Centralized Theocracy | Caliphate & Sharia | Zakat, Jangali, Kharaj | Alkali Courts & Emir |`,
    keyFormulasOrRules: [
      'Igbo Democracy = Consensus at Oha-na-Eze + Age-Grade enforcement + Umuada moral check',
      'Oyo Balance = Alaafin (Executive) checked by Oyomesi (Council) and Ogboni (Judicial/Spiritual)',
      'Sokoto Caliphate = Dual HQ (Sokoto & Gwandu) supervising Emirates via Sharia (Alkali)',
      'British Indirect Rule thrived in the North, worked partially in the West, and failed in the East (1929 Aba Women’s War)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Explaining Why Indirect Rule Sparked Resistance in Igboland',
        problem: String.raw`Account for why Warrant Chiefs sparked the 1929 Aba Women's War in Eastern Nigeria whereas Indirect Rule worked smoothly in Northern Emirates.`,
        solution: String.raw`1. **Northern Fit:** Sokoto Emirates already had centralized Emirs, *Alkali* courts, and standing taxes (*Jangali/Kharaj*).
2. **Igbo Mismatch:** Igbo politics had no autocratic kings or direct taxes; power was shared across *Oha*, *Ozo*, age-grades, and *Umuada*.
3. **Trigger:** Appointing artificial Warrant Chiefs violated consensus norms, and rumours of taxing women sparked massive mobilization across Aba, Oloko, and Umuahia.`,
      },
      {
        title: 'Example 2 · Seasonal Caravan Toll Cycles in Pre-Colonial Emirates',
        problem: String.raw`Suppose dry-season trade tolls collected by a treasurer (*Ma'aji*) varied seasonally as $T(m) = 400 + 150\sin\left(\frac{\pi m}{6}\right)$ cowrie units. Contrast peak ($m=3$) vs. trough ($m=9$).`,
        solution: String.raw`- Peak ($m=3$): $400 + 150\sin(\pi/2) = 550$ units (dry-season trade peak).
- Trough ($m=9$): $400 + 150\sin(3\pi/2) = 250$ units (rainy-season flooding).
Organized treasury officials budgeted palace reserves across these predictable cycles.`,
      },
    ],
    examPitfalls: [
      'Calling pre-colonial Igbo society "lawless"—it was **stateless/acephalous yet highly ordered** through age-grades, *Ofo*, *Ozo*, and *Umuada*.',
      'Mixing up the *Bashorun* (head of Oyomesi) with the *Are-Ona-Kakanfo* (military commander).',
      'Confusing *Jangali* (cattle tax) with *Zakat* (obligatory religious alms).',
    ],
    practiceQuestions: [
      {
        question: 'Which pre-colonial Oyo institution could compel a despotic Alaafin to "open the calabash"?',
        answer: 'The **Oyomesi** (led by the **Bashorun**), subject to ritual confirmation by the **Ogboni**.',
      },
      {
        question: 'Name two roles played by Age-Grades (Otu Ebiri) in traditional Igbo governance.',
        answer: '(1) Enforcing village laws and fines; (2) Performing public works (clearing paths/markets) and communal defense.',
      },
      {
        question: 'Who served as the chief Sharia legal judge in the pre-colonial Hausa-Fulani Emirate?',
        answer: 'The **Alkali**.',
      },
    ],
    nigerianContext:
      'Umudike sits near Umuahia and Oloko (historic site of the 1929 Women’s War), connecting indigenous governance directly to local heritage.',
  },

  'GST 112::1': {
    summary:
      'Nigeria’s cultural heritage spans world-renowned terracotta, bronze, and weaving traditions alongside enduring kinship, festival, linguistic, and chieftaincy institutions.',
    learningObjectives: [
      'Trace the chronological significance of Nok, Igbo-Ukwu, Ife, and Benin artistic civilizations.',
      'Explain the social functions of traditional festivals, masquerades, and rites of passage.',
      'Distinguish material culture (architecture, textiles, metallurgy) from non-material culture (proverbs, music, norms).',
      'Identify signature regional crafts including Abia’s Akwete hand-woven cloth.',
    ],
    coreTeaching: String.raw`### 1. Material vs. Non-Material Culture
- **Material Culture:** Tangible creations — Benin bronzes, Nok terracottas, **Akwete woven cloth (Abia State)**, Kano leatherwork, compound architecture.
- **Non-Material Culture:** Oral literature, proverbs, 500+ languages (Niger-Congo, Afro-Asiatic, Nilo-Saharan), kinship (*extended family*), and cosmology.

### 2. Landmark Nigerian Heritage Civilizations
| Civilization | Era | Signature Medium | Key Cultural Significance |
| :--- | :--- | :--- | :--- |
| **Nok** (Middle Belt) | c. 500 BC – 200 AD | Terracotta heads & iron smelting | Earliest Sub-Saharan figurative sculpture & ironworking |
| **Igbo-Ukwu** (Anambra) | c. 9th Century AD | Lost-wax leaded bronze vessels | Advanced metallurgy & priest-king (*Eze Nri*) ritual trade |
| **Ife** (Osun) | c. 12th – 15th Century | Naturalistic brass/terracotta heads | Sacred artistry tied to *Ooni* kingship |
| **Benin** (Edo) | c. 14th – 19th Century | Royal guild brass plaques & ivory | Historical court archives looted in 1897 |

### 3. Textiles & Agricultural Festivals
- **Textiles:** *Akwete* cloth (Ndoki, Abia State), *Aso-Oke* (Yoruba), *Adire* indigo tie-dye, *Akwa Ocha* (Anioma).
- **Festivals:** *Iri Ji* (New Yam Festival) celebrates harvest, community peace, and calendar renewal.`,
    keyFormulasOrRules: [
      'Nok = Oldest Nigerian terracotta + early iron metallurgy (c. 500 BC)',
      'Igbo-Ukwu = 9th-century lost-wax bronze artistry excavated by Thurstan Shaw (1959–1964)',
      'Cultural Relativism evaluates traditions in context rather than ethnocentrism',
      'Akwete weaving is an iconic cultural industry of Ukwa East, Abia State',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Contrasting Ife and Benin Bronze Traditions',
        problem: String.raw`Contrast the artistic style and function of **Ife** brass heads with **Benin** bronze plaques.`,
        solution: String.raw`1. **Style:** Ife works exhibit serene anatomical naturalism with vertical facial striations; Benin court art uses stylized royal regalia and hierarchical scaling (largest figure = Oba).
2. **Function:** Ife sculptures served sacred funerary and *Ooni* coronation rituals; Benin plaques adorned palace pillars as visual chronicles of history and Portuguese trade.`,
      },
      {
        title: 'Example 2 · Acoustic Pitch Modulation of Talking Drums',
        problem: String.raw`A Yoruba *Dundun* talking drum modulates tonal pitch roughly as $f(t) = 220 + 60\sin(4\pi t)\text{ Hz}$. Find its base, peak, and minimum pitch.`,
        solution: String.raw`- Base pitch ($\sin=0$): $220\text{ Hz}$.
- Peak pitch ($\sin=+1$): $280\text{ Hz}$ (high tone *mí*).
- Minimum pitch ($\sin=-1$): $160\text{ Hz}$ (low tone *dò*).`,
      },
    ],
    examPitfalls: [
      'Mixing up chronology: **Nok** is earliest (500 BC), then **Igbo-Ukwu** (9th c.), then **Ife** and **Benin**.',
      'Misattributing *Akwete* weaving to Kano or Lagos — it originates in **Abia State**.',
      'Assuming culture is static rather than dynamically adapting.',
    ],
    practiceQuestions: [
      {
        question: 'Which archaeologist excavated the 9th-century Igbo-Ukwu bronze artifacts?',
        answer: '**Professor Thurstan Shaw** (1959–1964).',
      },
      {
        question: 'In which Nigerian state is Akwete hand-woven cloth produced?',
        answer: '**Abia State** (Ukwa East LGA).',
      },
      {
        question: 'What 1897 event dispersed thousands of Benin bronzes into European museums?',
        answer: 'The **British Punitive Expedition of 1897** against Benin City.',
      },
    ],
    nigerianContext:
      'Preserving crafts like Abia’s Akwete weaving and New Yam festivals strengthens cultural tourism and identity.',
  },

  'GST 112::2': {
    summary:
      'Nigeria evolved from separate British protectorates through the 1914 Amalgamation and colonial constitutions (Clifford to Lyttelton) into an independent federal republic in 1963.',
    learningObjectives: [
      'Explain the administrative and fiscal motives behind the 1914 Amalgamation.',
      'Trace core provisions of Clifford (1922), Richards (1946), Macpherson (1951), and Lyttelton (1954) constitutions.',
      'Compare Independence (1960) with Republican status (1963) and later presidential constitutions (1979 & 1999).',
      'Assess how regionalism shaped Nigerian federalism and revenue allocation.',
    ],
    coreTeaching: String.raw`### 1. Colonial Consolidation & 1914 Amalgamation
- **1861:** Annexation of Lagos Colony.
- **1900 / 1906:** Northern & Southern Protectorates formed; Lagos merged with South in 1906.
- **January 1, 1914:** **Lord Frederick Lugard** amalgamated North and South primarily for **fiscal convenience** (Southern customs surpluses covering Northern deficits) and unified railway control.

### 2. Constitutional Milestones
| Constitution | Year | Key Innovation / Milestone |
| :--- | :--- | :--- |
| **Clifford** | 1922 | Introduced **Elective Principle** (3 Lagos seats, 1 Calabar); sparked NNDP |
| **Richards** | 1946 | Created **three Regions** (North, West, East) & integrated North into central legislature |
| **Macpherson** | 1951 | Broad grassroots consultation (Ibadan Conference); introduced Nigerian ministers |
| **Lyttelton** | 1954 | Established **true Federalism**, regional Premiers, and Federal Supreme Court |
| **Independence** | 1960 | Sovereign Oct 1; Queen Elizabeth II remained Head of State |
| **Republican** | 1963 | Abolished British Privy Council; Azikiwe became Ceremonial President |

### 3. Parliamentary to Presidential Shift
- **1960/1963:** Westminster Parliamentary (President + Prime Minister).
- **1979 & 1999:** Executive Presidential Federalism (separation of powers, 36 states + FCT).`,
    keyFormulasOrRules: [
      '1914 Amalgamation = Fiscal/railway unification under Lord Lugard (Jan 1, 1914)',
      '1922 Clifford = First Elective Principle (Lagos 3, Calabar 1); Herbert Macaulay formed NNDP',
      '1954 Lyttelton = Birth of true Nigerian Federalism (Exclusive, Concurrent, Residual lists)',
      '1960 = Independence; 1963 = Republican Sovereignty (ending Privy Council appeals)',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Richards (1946) vs. Lyttelton (1954) Federalism',
        problem: String.raw`Explain the critical constitutional difference between the **1946 Richards** and **1954 Lyttelton** constitutions.`,
        solution: String.raw`1. **Richards (1946)** created three regional councils (*North, West, East*) without independent law-making autonomy—remaining unitary.
2. **Lyttelton (1954)** legally split sovereign legislative powers into **Exclusive and Concurrent Lists**, created Regional Premiers, and made Nigeria a **true federation**.`,
      },
      {
        title: 'Example 2 · Electorate Representation Ratio in 1922 vs. Modern Turnout',
        problem: String.raw`In 1922, only 4 of 46 Legislative Council seats were elected. Compute the elected share and compare with a voter turnout oscillation $V(t) = 60 + 15\sin(\pi t)$ percent.`,
        solution: String.raw`- 1922 elected share: $\frac{4}{46} \times 100\% \approx 8.70\%$ (91.3% unelected officials/nominees).
- Modern turnout model ranges between $45\%$ ($t=1.5$) and $75\%$ ($t=0.5$), showing expanded democratic suffrage.`,
      },
    ],
    examPitfalls: [
      'Crediting the Elective Principle to Richards (1946) instead of **Clifford (1922)**.',
      'Forgetting Nigeria remained under the British monarch until **October 1, 1963 (Republican Constitution)**.',
      'Confusing **1951 Macpherson** (quasi-federal) with **1954 Lyttelton** (full federalism).',
    ],
    practiceQuestions: [
      {
        question: 'Which constitution first introduced the Elective Principle, and which two cities received seats?',
        answer: '**1922 Clifford Constitution** (**3 seats for Lagos**, **1 for Calabar**).',
      },
      {
        question: 'Why did the 1963 Republican Constitution abolish appeals to the British Privy Council?',
        answer: 'To secure complete **judicial sovereignty**, making Nigeria’s Supreme Court the final court of appeal.',
      },
      {
        question: 'State the two primary motives behind the 1914 Amalgamation.',
        answer: '(1) Fiscal balancing (Southern customs offsetting Northern deficits) and (2) Unified railway/transport governance.',
      },
    ],
    nigerianContext:
      'Clarifies ongoing national debates on fiscal federalism, state creation, and resource control.',
  },

  'GST 112::3': {
    summary:
      'Nigerian citizenship carries constitutional duties alongside rights, anchored in national ethics (Discipline, Integrity, Dignity of Labour, Social Justice, Religious Tolerance, Self-Reliance, Patriotism).',
    learningObjectives: [
      'Distinguish the three constitutional modes of acquiring Nigerian citizenship (Birth, Registration, Naturalization).',
      'Recite and apply Nigeria’s 7 National Ethics under Section 23 of the 1999 Constitution.',
      'Balance fundamental human rights (Chapter IV) with civic duties, tax compliance, and anti-corruption.',
      'Evaluate roles of NYSC, NOA, EFCC, ICPC, and Code of Conduct Bureau.',
    ],
    coreTeaching: String.raw`### 1. Acquisition of Nigerian Citizenship (Chapter III)
1. **By Birth (Sec. 25):** Born in Nigeria with Nigerian parent/grandparent from an indigenous community, or born abroad to a Nigerian parent.
2. **By Registration (Sec. 26):** Foreign spouses of Nigerians or persons born abroad with Nigerian grandparents, after Oath of Allegiance.
3. **By Naturalization (Sec. 27):** Foreign nationals residing legally in Nigeria for an aggregate of **15 years**, of good character, integrated locally, and capable of contributing positively.

### 2. National Ethics & Civic Duties
**Section 23 (National Ethics):** *Discipline, Integrity, Dignity of Labour, Social Justice, Religious Tolerance, Self-Reliance, and Patriotism.*
**Section 24 (Duties):** Respect the Constitution & symbols, pay honest taxes, protect public property, reject cultism/exam malpractice, and support lawful order.

### 3. Moral & Anti-Corruption Institutions
| Agency | Core Mandate | Civic Impact |
| :--- | :--- | :--- |
| **NYSC (1973)** | Graduate national integration service | Cross-cultural unity & rural outreach |
| **ICPC / EFCC** | Investigate & prosecute corruption | Financial accountability |
| **NOA** | Value re-orientation | Civic education & tolerance |
| **Code of Conduct Bureau** | Public officer asset declaration | Conflict-of-interest checks |`,
    keyFormulasOrRules: [
      'Citizenship Routes: Birth (Sec. 25), Registration (Sec. 26), Naturalization (Sec. 27 — 15 years residency)',
      'Dual Citizenship: Allowed for citizens by birth; restricted for naturalized citizens',
      'Rights entail reciprocal Duties: Freedom never licenses libel, vandalism, or violence',
      '7 National Ethics: Discipline, Integrity, Dignity of Labour, Social Justice, Religious Tolerance, Self-Reliance, Patriotism',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Citizenship Eligibility Assessment',
        problem: String.raw`Determine eligibility for: (a) A baby born in London to Nigerian parents from Umuahia. (b) A Ghanaian engineer resident legally in Lagos for 16 years.`,
        solution: String.raw`- **(a)** **Citizenship by Birth** (Sec. 25(1)(c)).
- **(b)** **Citizenship by Naturalization** (Sec. 27), meeting the 15-year threshold upon Presidential grant and Oath of Allegiance.`,
      },
      {
        title: 'Example 2 · Civic Tax Compliance Cycle',
        problem: String.raw`Suppose voluntary compliance varies across cycles as $C(t) = 65 + 15\sin\left(\frac{\pi t}{2}\right)$ percent. Contrast $t=1$ vs. $t=3$.`,
        solution: String.raw`At $t=1$, trust/compliance peaks at $80\%$; at $t=3$ without visible accountability it drops to $50\%$. Transparent public spending and anti-corruption raise baseline compliance.`,
      },
    ],
    examPitfalls: [
      'Confusing Naturalization residency (**15 years**) with 5 or 10 years.',
      'Assuming Nigerian citizens by birth lose citizenship if they hold a second passport.',
      'Listing fundamental rights when asked specifically for **Section 24 Civic Duties**.',
    ],
    practiceQuestions: [
      {
        question: 'How many aggregate years must an applicant live in Nigeria for Naturalization under Section 27?',
        answer: '**15 years**.',
      },
      {
        question: 'List any four of the seven National Ethics in Section 23.',
        answer: 'Any four of: **Discipline, Integrity, Dignity of Labour, Social Justice, Religious Tolerance, Self-Reliance, Patriotism**.',
      },
      {
        question: 'Why was NYSC established in 1973?',
        answer: 'To foster **national unity, reconciliation, and reconstruction** by posting graduates across different regions.',
      },
    ],
    nigerianContext:
      'MOUAU graduates participate directly in NYSC upon completing their degree, making civic ethics immediately practical.',
  },

  'GST 116::0': {
    summary:
      'University libraries organize holdings systematically by subject using hierarchical classification schemes—chiefly Dewey Decimal Classification (DDC) and Library of Congress (LC).',
    learningObjectives: [
      'Explain the purpose of library classification and call numbers.',
      'Identify all 10 main classes of Dewey Decimal Classification (DDC).',
      'Identify major Library of Congress (LC) class letters used by MOUAU Library.',
      'Sort full shelf call numbers accurately digit-by-digit after decimal points.',
    ],
    coreTeaching: String.raw`### 1. Why Libraries Classify Information
A classification scheme gives every item a **Call Number** encoding its **subject** and **shelf address** so related books sit together.

### 2. Dewey Decimal Classification (DDC) — Pure Numeric (000–999)
Created by **Melvil Dewey (1876)**:
- **000** Computer science & general works | **100** Philosophy | **200** Religion | **300** Social sciences | **400** Language
- **500** Pure Science (510 Math, 530 Physics, 540 Chem, 570 Bio)
- **600** Applied Technology (610 Medicine, 620 Engineering, **630 Agriculture**)
- **700** Arts | **800** Literature | **900** History & Geography

### 3. Library of Congress (LC) — Alphanumeric (Used at MOUAU)
Uses **21 letters** (omits **I, O, W, X, Y**):
| LC Class | Subject Area | MOUAU Colleges |
| :--- | :--- | :--- |
| **H** | Social Sciences (Economics, Business) | COLMAS, CAERSE |
| **L** | Education | COED |
| **Q** | Pure Sciences (**QA** CS/Math, **QC** Physics, **QD** Chem) | COLPAS, COLNAS |
| **S** | **Agriculture** (**SB** Crop, **SF** Animal/Vet, **SD** Forestry) | CCSS, CASAP, CVM, CNREM |
| **T** | **Engineering & Technology** (**TA** Civil, **TK** Elec) | CEET, CAFST |`,
    keyFormulasOrRules: [
      'DDC = Pure Numeric (000–999); LC = Alphanumeric (Letters + Numbers + Cutter mark)',
      'Unused LC Letters: I, O, W, X, Y',
      'Numbers after a decimal point in call numbers sort **digit-by-digit** (`.15` comes BEFORE `.9`)',
      'Call Number = Class Mark + Topic Number + .Cutter Author Number + Year',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Shelving LC Call Numbers in Exact Shelf Order',
        problem: String.raw`Order these call numbers left-to-right: 'QA 76.73 .P98', 'QA 76.9 .D3', 'QA 76.15 .A4', 'S 591 .B73'.`,
        solution: String.raw`Compare decimal digits ('0.15 < 0.73 < 0.90'):
1. 'QA 76.15 .A4'
2. 'QA 76.73 .P98'
3. 'QA 76.9 .D3'
4. 'S 591 .B73' (**S** follows **Q** alphabetically).`,
      },
      {
        title: 'Example 2 · Decimal Subdivision Depth & Lookup',
        problem: String.raw`If query specificity varies across levels as $D(k) = 5 + 3\sin\left(\frac{\pi k}{2}\right)$ digits, find maximum Dewey specificity at $k = 1$.`,
        solution: String.raw`$D(1) = 5 + 3\sin(\pi/2) = 8$ digits (e.g., '633.18231'), narrowing shelf scope cleanly to rice physiology.`,
      },
    ],
    examPitfalls: [
      'Sorting `.9` before `.15` — remember `.15 < .90`!',
      'Forgetting the five unused LC letters (**I, O, W, X, Y**).',
      'Confusing Class **Q** (Pure Sciences) with Class **S** (Agriculture) or **T** (Engineering).',
    ],
    practiceQuestions: [
      {
        question: 'Which five English letters are NOT used as main classes in LC?',
        answer: '**I, O, W, X, and Y**.',
      },
      {
        question: 'Under which LC class/subclass are Veterinary & Animal Science books shelved at MOUAU?',
        answer: '**Class S** (specifically **SF**).',
      },
      {
        question: 'What DDC main class covers Agriculture and Engineering?',
        answer: '**600–699** (Technology & Applied Sciences; 620 Engineering, 630 Agriculture).',
      },
    ],
    nigerianContext:
      'MOUAU’s Main Library shelves holdings via the Library of Congress scheme—mastering Q, S, and T saves hours during project work.',
  },

  'GST 116::1': {
    summary:
      'Academic research distinguishes primary, secondary, and tertiary information sources and queries OPACs, peer-reviewed serials, and digital repositories using Boolean operators.',
    learningObjectives: [
      'Classify primary, secondary, and tertiary sources with concrete research examples.',
      'Explain the scholarly value of serials (journals) vs. monographs and reference tools.',
      'Execute Author, Title, Subject, and Boolean queries on an OPAC.',
      'Navigate open-access databases (AGORA, AJOL, HINARI, DOAJ) and institutional repositories.',
    ],
    coreTeaching: String.raw`### 1. Categories of Information Sources
- **Primary Sources:** Original raw evidence — lab notebooks, field surveys, patents, theses, original experimental journal papers.
- **Secondary Sources:** Interpret or synthesize primary sources — textbooks, literature reviews, biographies.
- **Tertiary Sources:** Compile and index primary/secondary works — encyclopedias, dictionaries, bibliographies, library catalogues.

### 2. Serials, OPAC & Digital Repositories
- **Serials:** Periodic publications (*Journals, Magazines, Proceedings*) identified by 8-digit **ISSN** (books use 13-digit **ISBN**).
- **OPAC (Online Public Access Catalogue):** Digital index showing exact holdings, call numbers, and **real-time loan availability**.
- **Key Research Databases:** **AGORA** (FAO Agriculture), **AJOL** (African Journals OnLine), **TEEAL**, **DOAJ**.

### 3. Reference Comparison
| Source Type | Purpose | Borrowing Status | Example |
| :--- | :--- | :--- | :--- |
| **Journal Article** | Latest peer-reviewed findings | Serials / Online | *Nigerian Agricultural Journal* |
| **Encyclopedia** | Broad overview | Reference ('REF', in-library only) | *Encyclopedia of Soil Science* |
| **Yearbook / Almanac** | Annual statistics | Reference | *FAO Statistical Yearbook* |`,
    keyFormulasOrRules: [
      'Primary = Original evidence; Secondary = Textbook/review; Tertiary = Index/encyclopedia/OPAC',
      'ISBN = 13-digit book ID; ISSN = 8-digit serial/journal ID',
      'Boolean Operators: AND (narrows), OR (broadens synonyms), NOT (excludes)',
      'REF items stay inside the library for consultation only',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Constructing a Precision Boolean OPAC Query',
        problem: String.raw`Find studies on cassava yield using biochar OR poultry manure in Nigeria, excluding yam.`,
        solution: String.raw`'cassava AND yield AND (biochar OR "poultry manure") AND Nigeria NOT yam'`,
      },
      {
        title: 'Example 2 · Search Precision vs. Recall Evaluation',
        problem: String.raw`An OPAC returns $40$ hits, $30$ relevant, out of $50$ relevant items total. Compute Precision and Recall and compare a threshold curve $R(k) = 70 + 10\sin(\pi k/2)$.`,
        solution: String.raw`- **Precision** $= 30/40 = 75\%$.
- **Recall** $= 30/50 = 60\%$.
At $k=1$, $R(1) = 80\%$ precision when exact phrase quotes are added.`,
      },
    ],
    examPitfalls: [
      'Calling a standard **textbook** a primary source — textbooks are **secondary** sources.',
      'Confusing **ISBN** (books) with **ISSN** (serials/journals).',
      'Forgetting that `OR` **expands** search results while `AND` **narrows** them.',
    ],
    practiceQuestions: [
      {
        question: 'Classify: (a) Lab experiment notebook, (b) Undergraduate textbook, (c) Subject bibliography.',
        answer: '(a) **Primary**, (b) **Secondary**, (c) **Tertiary**.',
      },
      {
        question: 'What does OPAC stand for?',
        answer: '**Online Public Access Catalogue**.',
      },
      {
        question: 'Which UN Research4Life portal specializes in agriculture?',
        answer: '**AGORA** (alongside **TEEAL**).',
      },
    ],
    nigerianContext:
      'MOUAU researchers rely on AGORA, AJOL, and NRCRI Umudike serials for final-year literature reviews.',
  },

  'GST 116::2': {
    summary:
      'Academic integrity requires crediting borrowed ideas, data, and quotations using standardized citation styles (APA 7th, MLA, IEEE) and ethical paraphrasing to prevent plagiarism.',
    learningObjectives: [
      'Format in-text citations and reference list entries accurately in APA 7th Edition.',
      'Contrast APA, MLA, and IEEE citation styles.',
      'Distinguish ethical paraphrasing from verbatim plagiarism, patchwriting, and self-plagiarism.',
      'Interpret scholarly abbreviations (et al., ibid., op. cit., DOI).',
    ],
    coreTeaching: String.raw`### 1. Plagiarism & Integrity
- **Verbatim Plagiarism:** Copying words without quotation marks and citation.
- **Patchwriting:** Swapping isolated words while retaining original sentence structure.
- **Self-Plagiarism:** Re-submitting prior graded work without permission.

### 2. APA 7th Edition Rules (Standard across MOUAU)
- **1 Author:** '(Okafor, 2024)' | **2 Authors:** '(Okafor & Bello, 2024)'
- **3+ Authors:** Use 'et al.' **from the first citation**! '(Nwosu et al., 2023)'.
- **Journal Format:** 'Author, A. A. (Year). Article title in sentence case. *Journal Title in Title Case*, *Vol*(Issue), pages. https://doi.org/xxx'
- **Book Format:** 'Author, A. A. (Year). *Book title in sentence case* (2nd ed.). Publisher.' *(No publisher city in APA 7th!)*

### 3. Style Matrix
| Style | Disciplines | In-Text | Section Title | Ordering |
| :--- | :--- | :--- | :--- | :--- |
| **APA 7th** | Agri, Sciences, Mgmt, Ed | '(Author, Year)' | **References** | Alphabetical by surname |
| **MLA 9th** | Humanities, English | '(Author Page)' | **Works Cited** | Alphabetical by surname |
| **IEEE** | Engineering, CS | '[1]', '[2]' | **References** | Order of first citation |`,
    keyFormulasOrRules: [
      'APA 7th: "&" inside parentheses `(Obi & Musa, 2024)`; "and" in narrative prose',
      'APA 7th dropped publisher city from book references',
      'Direct quote of 40+ words -> indented **block quote** without quotation marks',
      'Ibid. = same work cited immediately above; et al. = "and others"',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Formatting an APA 7th Journal Reference',
        problem: String.raw`Format: Chukwuma Nwosu, Amina Bello, Tunde Adeyemi (2024), "Biochar effects on Umudike Ultisols", African Journal of Soil Science, Vol 18(2), pp. 112-125, DOI 10.5555/ajss.2024.`,
        solution: String.raw`Nwosu, C., Bello, A., & Adeyemi, T. (2024). Biochar effects on Umudike Ultisols. *African Journal of Soil Science*, *18*(2), 112–125. https://doi.org/10.5555/ajss.2024
In-text: **(Nwosu et al., 2024)**.`,
      },
      {
        title: 'Example 2 · Similarity Check Audit Across Chapters',
        problem: String.raw`A similarity scan across chapters $c=0,1,2,3$ gives $P(c) = 12 + 8\sin\left(\frac{\pi c}{2}\right)$ percent. Which chapter breaches a $15\%$ limit?`,
        solution: String.raw`At $c = 1$ (Literature Review), $P(1) = 20\% > 15\%$. Paraphrase ideas freshly from understanding and cite properly using Zotero/Mendeley.`,
      },
    ],
    examPitfalls: [
      'Using Title Case for article/book titles in APA (APA uses **sentence case** for titles and Title Case for journal names).',
      'Listing 3+ authors in full on first mention in APA 7th (use `et al.` immediately!).',
      'Sorting IEEE references A–Z instead of `[1], [2], [3]` appearance order.',
    ],
    practiceQuestions: [
      {
        question: 'Format the first APA 7th in-text citation for four authors (Obi, Musa, Eze, Danjuma, 2025).',
        answer: '**(Obi et al., 2025)**.',
      },
      {
        question: 'How does IEEE order its reference list differently from APA?',
        answer: 'IEEE numbers references **`[1], [2], [3]` in the order they appear in text**; APA sorts **alphabetically**.',
      },
      {
        question: 'Why is patchwriting still plagiarism?',
        answer: 'Swapping isolated synonyms while keeping the source’s exact syntax appropriates the author’s expression.',
      },
    ],
    nigerianContext:
      'MOUAU thesis regulations enforce APA 7th (or IEEE for CEET) and originality screening prior to defense.',
  },

  'GST 116::3': {
    summary:
      'Evidence-based study habits (active recall, spaced repetition, Pomodoro blocks) paired with academic ICT tools and cyber hygiene maximize university retention and research safety.',
    learningObjectives: [
      'Contrast passive re-reading with active recall and spaced repetition schedules.',
      'Apply Pomodoro focus blocks and interleaving to exam timetables.',
      'Use scholarly search operators, reference managers, and spreadsheets effectively.',
      'Practice 2FA, strong password hygiene, and 3-2-1 project backups.',
    ],
    coreTeaching: String.raw`### 1. Science-Backed Study Habits
- **Active Recall:** Testing yourself closed-book (flashcards, blank-sheet recall, CBT drills) produces $2\text{–}3\times$ stronger retention than highlighting.
- **Spaced Repetition:** Reviewing on Day 1 -> Day 3 -> Day 7 -> Day 21 beats the **Ebbinghaus Forgetting Curve**.
- **Pomodoro Technique:** 25 min focused study + 5 min rest.

### 2. Academic ICT Stack & Digital Hygiene
| Tool | Examples | Core Function |
| :--- | :--- | :--- |
| **Discovery** | Google Scholar, DOAJ | Peer-reviewed PDF discovery ('filetype:pdf', 'after:2020') |
| **Reference Mgr** | Zotero, Mendeley | One-click APA 7th / IEEE bibliographies |
| **3-2-1 Backup** | Laptop + Drive + Cloud | Protects final-year thesis from hardware failure/theft |`,
    keyFormulasOrRules: [
      'Ebbinghaus Retention decays exponentially ($R = e^{-t/S}$) without spaced review',
      '3-2-1 Backup Rule: 3 copies, 2 different media, 1 off-site cloud backup',
      'Active Recall > Passive Re-reading; Spaced Practice > All-Night Cramming',
      'Google Scholar Operators: `site:edu.ng`, `filetype:pdf`, `"exact phrase"`, `after:2020`',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Designing a 4-Hour Revision Block',
        problem: String.raw`Schedule 4 hours to revise MTH 211 and BCH 211 without burnout.`,
        solution: String.raw`Hour 1: Closed-book MTH ODE problems (2 Pomodoros) -> Hour 2: Blank-sheet BCH pathways -> Hour 3: Interleaved CBT quiz -> Hour 4: Convert missed items into Day-3 flashcards.`,
      },
      {
        title: 'Example 2 · Cognitive Focus Timing via Sine Alertness Curve',
        problem: String.raw`If sustained attention over 60 continuous minutes follows $E(t) = 60 + 35\sin\left(\frac{\pi t}{30}\right)$ percent, compare $t=15$ vs. $t=45\text{ min}$.`,
        solution: String.raw`$E(15) = 95\%$ (peak focus) vs. $E(45) = 25\%$ (fatigue crash). Stopping at minute 25 for a 5-min break prevents the slump.`,
      },
    ],
    examPitfalls: [
      'Mistaking textbook recognition for true closed-book recall.',
      'Keeping final-year thesis solely on one USB drive.',
      'Citing random blogs instead of peer-reviewed `filetype:pdf` sources.',
    ],
    practiceQuestions: [
      {
        question: 'Why does spaced repetition beat all-night cramming?',
        answer: 'Sleep and spaced intervals consolidate long-term memory, flattening the **Ebbinghaus forgetting curve**.',
      },
      {
        question: 'Write a Google Scholar query for PDFs after 2021 on cassava starch.',
        answer: '`"cassava starch" filetype:pdf after:2021`',
      },
      {
        question: 'Explain the 3-2-1 backup rule.',
        answer: '**3 copies**, across **2 different storage media**, with **1 copy off-site (cloud)**.',
      },
    ],
    nigerianContext:
      'Protects MOUAU students from flash-drive data loss before project defense and sharpens CBT exam readiness.',
  },

  'GST 121::0': {
    summary:
      'Official university and workplace correspondence demands precise conventions—distinguishing two-address formal letters from internal memoranda, agendas, and meeting minutes.',
    learningObjectives: [
      'Format formal letters with correct addresses, date, salutation, heading, body, signature, and close.',
      'Structure an internal memorandum (TO, FROM, DATE, SUBJECT) cleanly.',
      'Differentiate formal, semi-formal, and informal registers.',
      'Draft concise meeting agendas and action-oriented minutes.',
    ],
    coreTeaching: String.raw`### 1. Formal vs. Informal Letters
| Feature | Formal Letter | Semi-Formal | Informal |
| :--- | :--- | :--- | :--- |
| **Addresses** | **Two** (Sender top-right; Receiver left) | One | One |
| **Salutation** | *Dear Sir,* / *Dear Madam,* | *Dear Dr. Eze,* | *Dear Chidi,* |
| **Heading** | **Mandatory** below salutation | None | None |
| **Close** | *Yours faithfully,* + Signature + Name | *Yours sincerely,* | *Best regards,* |

### 2. Internal Memorandum (Memo)
Used strictly inside an institution (**no inside addresses, no "Dear Sir", no "Yours faithfully"**):
- **TO:** The Head of Department, Computer Science
- **FROM:** 300-Level Class Representative
- **DATE:** 12 October, 2026
- **SUBJECT:** REQUEST FOR LAB RESCHEDULING

### 3. Meeting Minutes Sequence
Attendance -> Adoption of Previous Minutes -> Matters Arising -> Business of the Day -> AOB -> Adjournment -> Chairperson & Secretary Sign-off.`,
    keyFormulasOrRules: [
      '"Dear Sir/Madam," ALWAYS pairs with "Yours faithfully," (never "Yours sincerely,")',
      'Addressing by surname ("Dear Dr. Okafor,") pairs with "Yours sincerely,"',
      'Always sign above your printed full name in formal letters',
      'Internal Memos use TO / FROM / DATE / SUBJECT only',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Auditing a Student Formal Letter',
        problem: String.raw`Spot 4 errors: Only 1 address, *"Dear Sir,"*, no heading, closed with *"Yours sincerely, Chinedu"* (no signature).`,
        solution: String.raw`1. Add Receiver's Address on left; 2. Add formal Subject Heading below salutation; 3. Change close to **"Yours faithfully,"**; 4. Add handwritten signature + full name.`,
      },
      {
        title: 'Example 2 · Administrative Memo Cycle Load',
        problem: String.raw`Registry memos fluctuate weekly as $M(w) = 90 + 30\sin\left(\frac{\pi w}{4}\right)$ ($0 \le w \le 8$). Find peak load at $w = 2$.`,
        solution: String.raw`$M(2) = 90 + 30\sin(\pi/2) = 120$ memos/week (mid-semester peak). Standardized memo headers cut approval turnaround.`,
      },
    ],
    examPitfalls: [
      'Pairing `"Dear Sir,"` with `"Yours sincerely,"` — automatic mark penalty.',
      'Using contractions (`don\'t`, `can\'t`) in formal correspondence.',
      'Omitting the writer’s handwritten signature.',
    ],
    practiceQuestions: [
      {
        question: 'How many addresses appear on a formal letter, and where?',
        answer: '**Two**: Sender’s at top-right, Receiver’s on the left below the date.',
      },
      {
        question: 'Which closing pairs with "Dear Prof. Nwachukwu,"?',
        answer: '**Yours sincerely,**.',
      },
      {
        question: 'How does a memo differ structurally from a formal letter?',
        answer: 'It omits inside addresses, salutations, and *Yours faithfully*, using **TO / FROM / DATE / SUBJECT** instead.',
      },
    ],
    nigerianContext:
      'Prepares MOUAU students for SIWES placement letters, faculty appeals, NYSC correspondence, and job applications.',
  },

  'GST 121::1': {
    summary:
      'Technical and scientific reports follow IMRAD architecture—Title Page, Abstract, Introduction, Methodology, Results, Discussion, Conclusion, and References—written in objective past-tense prose.',
    learningObjectives: [
      'Sequence front matter, IMRAD body sections, and back matter of formal engineering/lab reports.',
      'Write an informative 150–250 word Abstract covering purpose, method, key results, and conclusion.',
      'Maintain objective impersonal prose and proper table/figure caption placement.',
      'Separate objective Results from interpretive Discussion.',
    ],
    coreTeaching: String.raw`### 1. Standard Technical Report Structure
1. **Front Matter:** Title Page -> Declaration -> Acknowledgements -> Table of Contents -> **Abstract**.
2. **IMRAD Body:** Introduction -> Literature Review -> **Materials & Methods** (past tense, replicable) -> **Results** (data/tables/figures only) -> **Discussion** (interpretation, error analysis) -> Conclusion & Recommendations.
3. **Back Matter:** References (APA/IEEE) -> Appendices (raw logs/code).

### 2. Abstract vs. Introduction
| Feature | Abstract | Introduction |
| :--- | :--- | :--- |
| **Scope** | Mini-summary of **entire** report (including results!) | Background & objectives **before** results |
| **Length** | 150–250 words | Multi-paragraph / Chapter 1 |

### 3. Formatting Conventions
- **Table captions ABOVE tables**; **Figure captions BELOW figures**.
- Always state exact SI units ('320 K', '14.2 MPa').`,
    keyFormulasOrRules: [
      'IMRAD = Introduction -> Methods -> Results -> And Discussion',
      'Abstract = Purpose + Method + Key Numeric Findings + Conclusion',
      'Table captions sit ABOVE; Figure captions sit BELOW',
      'Methodology uses objective **past tense** ("Samples were dried at 105°C...")',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Fixing Tone & Section Errors in a Lab Report',
        problem: String.raw`In **Results**, a student writes: *"I weighed 50 g of flour because Dr. Obi instructed us, and yield was probably high due to rain."* Identify 3 flaws.`,
        solution: String.raw`1. Procedure belongs in **Methodology**, not Results. 2. Replace subjective *"I weighed"* with passive *"50.0 g was weighed"*. 3. Speculation belongs in **Discussion**, supported by data.`,
      },
      {
        title: 'Example 2 · Reporting Sinusoidal Sensor Calibration in Results',
        problem: String.raw`A tilt sensor follows $V(\theta) = 5.0\sin\theta\text{ V}$ over $[0^\circ, 90^\circ]$. Write clean **Results** and **Discussion** sentences.`,
        solution: String.raw`- **Results:** *"Voltage rose from $0.00\text{ V}$ at $0^\circ$ to $2.50\text{ V}$ at $30^\circ$ and $5.00\text{ V}$ at $90^\circ$ ($V = 5.0\sin\theta$)."*
- **Discussion:** *"Close agreement with ideal sine response confirms minimal sensor hysteresis."*`,
      },
    ],
    examPitfalls: [
      'Writing an Abstract that hides the findings/conclusion.',
      'Dumping raw calculations inside Discussion instead of Appendices.',
      'Omitting SI units from table headers.',
    ],
    practiceQuestions: [
      {
        question: 'Where do Table captions and Figure captions go respectively?',
        answer: '**Table captions ABOVE; Figure captions BELOW**.',
      },
      {
        question: 'What tense/voice is standard in Methodology?',
        answer: '**Simple past tense, objective/passive voice**.',
      },
      {
        question: 'List the four elements of a complete Abstract.',
        answer: 'Purpose, Methodology, Key Quantitative Results, and Conclusion.',
      },
    ],
    nigerianContext:
      'Governs SIWES technical reports, lab practical write-ups, and final-year undergraduate theses at MOUAU.',
  },

  'GST 121::2': {
    summary:
      'Academic and creative essays differ by purpose—expository essays explain objectively, argumentative essays persuade using evidence and counter-rebuttal, and narrative essays dramatize experience chronologically.',
    learningObjectives: [
      'Distinguish expository, argumentative, descriptive, and narrative essays.',
      'Construct a debatable thesis statement supported by logical warrants.',
      'Refute opposing views fairly with a counter-argument and rebuttal paragraph.',
      'Apply Freytag’s narrative arc and sensory detail in creative writing.',
    ],
    coreTeaching: String.raw`### 1. Four Major Essay Modes
| Mode | Purpose | Thesis / Focus | Tone |
| :--- | :--- | :--- | :--- |
| **Expository** | Inform, explain, classify | Explanatory central idea | Objective, neutral |
| **Argumentative** | Persuade on a **debatable** issue | Clear claim + reasons | Formal, logical, evidence-led |
| **Narrative** | Recount an event with insight | Theme / conflict | Vivid, chronological/flashback |
| **Descriptive** | Paint sensory portrait | Dominant impression | Spatial, figurative |

### 2. Argumentative Structure
1. Introduction (Hook + **Debatable Thesis**) -> 2. Supporting Body Paragraphs -> 3. **Counter-Argument & Rebuttal** (*"Critics contend... However, empirical data demonstrate..."*) -> 4. Conclusion.

### 3. Narrative Arc
Exposition -> Inciting Incident -> Rising Action -> **Climax** -> Falling Action -> Resolution.`,
    keyFormulasOrRules: [
      'Expository = Explain ("How it works"); Argumentative = Debate ("Should we do X?")',
      'Strong Argumentative Essays MUST address and refute at least one counter-argument',
      'Avoid logical fallacies in persuasive prose',
      'Narrative relies on active verbs and sensory detail ("Show, don’t just tell")',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Converting a Topic into Expository vs. Argumentative Theses',
        problem: String.raw`Convert *"Mechanized Farming in Nigeria"* into both thesis types.`,
        solution: String.raw`- **Expository:** *"Tractor mechanization raises maize yields via timely tillage, uniform seeding, and reduced harvest loss."*
- **Argumentative:** *"States should subsidize shared tractor-hiring hubs rather than individual imports because cooperative hubs lower unit costs and sustain spare-part maintenance."*`,
      },
      {
        title: 'Example 2 · Narrative Tension Arc Modeled with Sine Pulse',
        problem: String.raw`Plot tension $I(t) = 30 + 60\sin\left(\frac{\pi t}{5}\right)$ over acts $t = 0\dots 4$. Where does climax occur?`,
        solution: String.raw`At $t = 2.5$, $\sin(\pi/2) = 1 \implies I(2.5) = 90$ (dramatic **Climax**), falling smoothly toward resolution at $t = 4$.`,
      },
    ],
    examPitfalls: [
      'Summarizing both sides equally without taking a clear thesis stance in an argumentative essay.',
      'Ignoring counter-arguments altogether.',
      'Opening a narrative with dull routine instead of the inciting conflict.',
    ],
    practiceQuestions: [
      {
        question: 'Why must an argumentative essay include a counter-argument paragraph?',
        answer: 'Refuting the strongest objection establishes **credibility** and proves your thesis withstands scrutiny.',
      },
      {
        question: 'Which essay type recounts survival during a sudden lab outage?',
        answer: '**Narrative essay**.',
      },
      {
        question: 'Contrast a thesis statement with a body paragraph topic sentence.',
        answer: 'The **thesis** governs the entire essay; a **topic sentence** states the single claim of one body paragraph.',
      },
    ],
    nigerianContext:
      'Supports GST essays, departmental seminars, and national policy essay competitions.',
  },

  'GST 121::3': {
    summary:
      'Confident oral presentations pair disciplined visual aids and vocal signposting with mastery of English phonetics (44 phonemes: 24 consonants, 12 pure vowels, 8 diphthongs) and stress-shift rules.',
    learningObjectives: [
      'Deliver structured project defenses using the 6x6 slide rule and verbal signposting.',
      'Classify the 12 English monophthongs, 8 diphthongs, and 24 consonants by articulation.',
      'Contrast key phoneme pairs often merged in Nigerian English (`/iː/` vs `/ɪ/`, `/θ/` vs `/t/`).',
      'Apply noun/verb two-syllable stress rules and suffix stress placement (`-ic, -tion, -ity`).',
    ],
    coreTeaching: String.raw`### 1. Oral Presentation Discipline
- **Structure:** Hook + Roadmap -> Signposted Body (6x6 Slide Rule: max 6 bullets, 6 words each) -> Synthesis & Q&A.
- **Delivery:** 70% eye contact, clear voice projection, purposeful pauses.

### 2. English Phonetics (44 RP Phonemes)
- **24 Consonants:** Voiced ('/b, d, g, v, z, ð/') vs. Voiceless ('/p, t, k, f, s, θ/'). Watch dental fricatives '/θ/' (*think*) vs. '/ð/' (*this*).
- **12 Monophthongs (Pure Vowels):** Long vs. short contrasts: '/iː/' (*seat*) vs. '/ɪ/' (*sit*); '/uː/' (*fool*) vs. '/ʊ/' (*full*); '/ɜː/' (*bird, work*) vs. '/ʌ/' (*cut*); unstressed schwa '/ə/' (*about, doctor*).
- **8 Diphthongs:** '/eɪ/' (*make*), '/aɪ/' (*time*), '/ɔɪ/' (*boy*), '/əʊ/' (*go*), '/aʊ/' (*house*), '/ɪə/' (*here*), '/eə/' (*care*), '/ʊə/' (*tour*).

### 3. Stress Shift Rules
- **Noun vs. Verb:** Noun = 1st syllable (''CONduct', ''PROject', ''REcord'); Verb = 2nd syllable ('con'DUCT', 'pro'JECT', 're'CORD').
- **Pre-Suffix Stress ('-tion, -ic, -ity'):** Stress falls on the syllable **immediately before** the suffix (*edu'CAtion*, *eco'NOmic*).`,
    keyFormulasOrRules: [
      '44 Phonemes = 24 Consonants + 12 Pure Vowels + 8 Diphthongs',
      'Schwa /ə/ is the most common unstressed vowel in English',
      '2-Syllable Noun/Verb: NOun = 1st syllable; VErb = 2nd syllable',
      '6x6 Rule: Never read full paragraphs off projector slides',
    ],
    workedExamples: [
      {
        title: 'Example 1 · Minimal Pairs & Stress Shift Drill',
        problem: String.raw`Contrast vowels in *seat* vs. *sit*, *work* vs. *walk*, and mark stress in *photograph, photography, photographic*.`,
        solution: String.raw`*seat* '/iː/' vs. *sit* '/ɪ/'; *work* '/ɜː/' vs. *walk* '/ɔː/'. Stress: **'PHO**-to-graph -> pho-**'TO**-gra-phy -> pho-to-**'GRA**-phic.`,
      },
      {
        title: 'Example 2 · Acoustic Sinusoidal Speech Intonation Contour',
        problem: String.raw`An emphatic pitch contour follows $F_0(t) = 130 + 50\sin(\pi t)\text{ Hz}$ over $t \in [0,1]\text{ s}$. Find baseline ($t=0$) and stress peak ($t=0.5$).`,
        solution: String.raw`Baseline $F_0(0) = 130\text{ Hz}$; peak stressed syllable $F_0(0.5) = 180\text{ Hz}$; falling close $F_0(1) = 130\text{ Hz}$.`,
      },
    ],
    examPitfalls: [
      'Merging `/iː/` and `/ɪ/` (*leave/live*) or `/θ/` and `/t/` (*three/tree*).',
      'Forgetting stress shift right before `-ic` and `-tion`.',
      'Reading slides verbatim with your back to the examiners.',
    ],
    practiceQuestions: [
      {
        question: 'Mark primary stress in the noun vs. verb form of "record".',
        answer: 'Noun: **\'RE**-cord; Verb: re-**\'CORD**.',
      },
      {
        question: 'Odd vowel out: (a) *bird*, (b) *burn*, (c) *born*, (d) *word*.',
        answer: '**(c) born** (`/ɔː/`); the rest use `/ɜː/`.',
      },
      {
        question: 'Give the IPA symbols for initial consonants in "think" and "that".',
        answer: '*think*: **/θ/**; *that*: **/ð/**.',
      },
    ],
    nigerianContext:
      'Sharpens clarity for MOUAU final-year seminar defenses and oral English assessments.',
  },
};
