-- RankForge Engineering Study Materials Seed
-- Target schema: engineering_branches, engineering_subjects, study_materials
-- Safe to re-run: branch/subject slugs are unique; materials are checked by subject + title.
-- This seeds the 7 material cards currently exposed by the Engineering library.
-- Note: the current API endpoint still serves a hard-coded array; a separate API change is
-- required before these database rows appear in the UI.

BEGIN;

-- Branches
INSERT INTO engineering_branches (name, slug, description)
VALUES
  ('Computer Science & IT', 'computer-science-it', 'Computer science, software, systems, and information technology.'),
  ('Electronics & Communication', 'electronics-communication', 'Electronics, digital systems, signals, and communication engineering.'),
  ('Electrical Engineering', 'electrical-engineering', 'Electrical circuits, machines, power, and energy systems.'),
  ('Mechanical Engineering', 'mechanical-engineering', 'Thermal sciences, mechanics, manufacturing, and machine design.'),
  ('Civil Engineering', 'civil-engineering', 'Structures, materials, geotechnics, water, and infrastructure.'),
  ('AI & Data Science', 'ai-data-science', 'Artificial intelligence, data analysis, probability, and statistical learning.')
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name, description = EXCLUDED.description;

-- Subjects (slug is unique; DO NOTHING keeps this seed idempotent)
INSERT INTO engineering_subjects (branch_id, name, slug, description)
SELECT b.id, v.name, v.slug, v.description
FROM (VALUES
  ('computer-science-it', 'Data Structures', 'cse-data-structures', 'Core data structures, operations, complexity, and selection trade-offs.'),
  ('computer-science-it', 'Operating Systems', 'cse-operating-systems', 'Processes, CPU scheduling, synchronization, deadlocks, and memory.'),
  ('electronics-communication', 'Digital Electronics', 'ece-digital-electronics', 'Boolean algebra, logic gates, combinational and sequential circuits.'),
  ('electrical-engineering', 'Circuit Theory', 'ee-circuit-theory', 'Circuit laws, nodal and mesh analysis, and network theorems.'),
  ('mechanical-engineering', 'Thermodynamics', 'me-thermodynamics', 'Properties, energy, first law, control volumes, and cycles.'),
  ('civil-engineering', 'Strength of Materials', 'ce-strength-of-materials', 'Stress, strain, axial loading, torsion, shear force, and bending.'),
  ('ai-data-science', 'Statistics', 'aids-statistics', 'Descriptive statistics, distributions, sampling, and inference.')
) AS v(branch_slug, name, slug, description)
JOIN engineering_branches b ON b.slug = v.branch_slug
ON CONFLICT (slug) DO NOTHING;

-- Materials
WITH material_seed(branch_slug, subject_slug, title, material_type, summary, content) AS (
  VALUES

  ('computer-science-it', 'cse-data-structures',
   'Choosing the Right Data Structure', 'Notes',
   'A practical guide to arrays, hash maps, stacks, queues, and their time-space trade-offs.',
   $note$
# Choosing the Right Data Structure

## 1. What is a data structure?
A data structure organizes data so that operations such as lookup, insertion, deletion, and traversal can be performed efficiently. Choose a structure based on the operations that dominate the workload, not just on familiarity.

## 2. Arrays and dynamic arrays
- Store elements in indexed order and usually provide O(1) access by index.
- Searching an unsorted array takes O(n); inserting or deleting in the middle usually shifts elements and costs O(n).
- Best when order and indexed access matter, such as marks lists, matrices, and sequential records.

## 3. Linked lists
- Nodes store data and links to neighbouring nodes.
- Finding an element is O(n); insertion/deletion is O(1) only when the target node or its predecessor is already known.
- Use when local insertions/deletions are frequent and random indexing is not required.

## 4. Stacks and queues
- Stack: Last In, First Out (LIFO). Main operations: push and pop. Examples: function calls, undo, expression parsing.
- Queue: First In, First Out (FIFO). Main operations: enqueue and dequeue. Examples: task scheduling and breadth-first search.
- A deque supports insertion/removal at both ends.

## 5. Hash maps and sets
- A hash map stores key-value pairs; a set stores unique values.
- Average lookup/insert/delete is O(1), but worst-case behavior can be O(n), depending on collisions and implementation.
- Use a map for frequency counting, caching, and fast key lookup; use a set for membership and duplicate detection.
- Keys must have stable equality/hash behavior.

## 6. Trees and heaps
- A balanced search tree commonly supports lookup/insert/delete in O(log n).
- A binary heap supports peek-min/peek-max in O(1), insertion and removal of the top element in O(log n).
- Use trees for ordered data/range queries; heaps for priority queues and repeatedly selecting the smallest/largest item.

## 7. Graphs
- Represent with adjacency lists for sparse graphs (space O(V+E)) or adjacency matrices for dense/small graphs (space O(V^2)).
- BFS explores by layers and finds shortest paths in unweighted graphs; DFS explores depth-first and is useful for connectivity and cycle detection.

## 8. Complexity quick reference
- Array index: O(1); linear search: O(n)
- Stack push/pop: O(1)
- Queue enqueue/dequeue: O(1) with a suitable implementation
- Hash-map lookup: average O(1)
- Balanced BST operations: O(log n)
- Heap insertion/removal: O(log n)
- BFS/DFS with adjacency lists: O(V+E)

## 9. Worked example
To count word frequencies, create an empty map. For each word, increase its count by one. This takes O(n) expected time for n words and O(k) space for k distinct words.

## 10. Exam checklist
Define the structure, state its operations, give time/space complexity, and justify one real use case. Always distinguish average-case from worst-case complexity.
$note$),

  ('computer-science-it', 'cse-operating-systems',
   'CPU Scheduling, Deadlocks and Memory', 'Notes',
   'Exam-oriented notes on scheduling criteria, deadlock conditions, and memory management.',
   $note$
# Operating Systems: Scheduling, Deadlocks and Memory

## 1. Process and thread
A process is a program in execution with its own address space and resources. A thread is an execution path within a process; threads may share process memory and resources.

## 2. CPU scheduling
Goals can include high CPU utilization and throughput, low turnaround/waiting/response time, and fairness.
- FCFS: runs in arrival order; simple but may suffer convoy effect.
- SJF: chooses the shortest next CPU burst; minimizes average waiting time when burst lengths are known, but may starve long jobs.
- SRTF: preemptive SJF; a newly arrived shorter remaining job may pre-empt the current job.
- Priority: runs highest-priority process; aging can reduce starvation.
- Round Robin: each ready process receives a time quantum; small quantum improves responsiveness but increases context-switch overhead.

Definitions: Turnaround time = completion time - arrival time. Waiting time = turnaround time - CPU burst time (for the simple single-burst model). Response time = first CPU start time - arrival time.

## 3. Deadlocks
A deadlock is a state where a group of processes waits indefinitely for resources held by one another. Four necessary Coffman conditions:
1. Mutual exclusion: a resource is non-shareable.
2. Hold and wait: a process holds resources while requesting more.
3. No pre-emption: resources cannot be forcibly taken away.
4. Circular wait: a cycle exists in the wait-for/resource allocation graph.

Prevention breaks at least one necessary condition. Avoidance checks whether granting a request keeps the system in a safe state (Banker's algorithm is a classic example). Detection allows deadlock to occur and then searches for it; recovery may terminate processes or reclaim resources.

## 4. Memory management
- Paging divides virtual memory into fixed-size pages and physical memory into frames.
- A page table maps page numbers to frame numbers; a TLB caches recent translations.
- Virtual memory lets a process use an address space larger than available RAM by keeping some pages on secondary storage.
- A page fault occurs when a referenced page is not currently resident and must be handled by the OS.
- FIFO, LRU, and Optimal are common page-replacement policies. Optimal is a theoretical benchmark because it requires future knowledge.

## 5. Synchronization
A race condition occurs when output depends on uncontrolled timing. A critical section accesses shared state. Mutexes and semaphores help coordinate access; incorrect lock ordering can cause deadlock.

## 6. Exam checklist
For scheduling numericals, draw the Gantt chart, calculate completion time, then turnaround and waiting time. For deadlocks, state all four conditions and distinguish prevention, avoidance, detection, and recovery.
$note$),

  ('electronics-communication', 'ece-digital-electronics',
   'Boolean Logic and Digital Electronics Essentials', 'Formula sheet',
   'Boolean identities, logic gates, canonical forms, K-maps, and flip-flop basics.',
   $note$
# Digital Electronics: Boolean Logic Essentials

## 1. Basic gates
- AND: Y = A·B; output 1 only when both inputs are 1.
- OR: Y = A+B; output 1 when at least one input is 1.
- NOT: Y = A̅; inverts the input.
- NAND and NOR are universal gates: either one can implement any Boolean function.
- XOR: Y = A⊕B; output 1 when inputs differ.
- XNOR: output 1 when inputs are equal.

## 2. Boolean laws
- Identity: A+0=A; A·1=A
- Null: A+1=1; A·0=0
- Idempotent: A+A=A; A·A=A
- Complement: A+A̅=1; A·A̅=0
- Involution: (A̅)̅=A
- Commutative: A+B=B+A; AB=BA
- Associative: A+(B+C)=(A+B)+C; A(BC)=(AB)C
- Distributive: A(B+C)=AB+AC; A+BC=(A+B)(A+C)
- De Morgan: (AB)̅=A̅+B̅; (A+B)̅=A̅B̅

## 3. SOP and POS
Sum of Products (SOP) is an OR of AND terms; Product of Sums (POS) is an AND of OR terms. Canonical SOP uses minterms where output is 1; canonical POS uses maxterms where output is 0.

## 4. Karnaugh maps
A K-map groups adjacent 1s for SOP or adjacent 0s for POS. Group sizes must be powers of two (1, 2, 4, 8, ...). Groups may wrap around edges; diagonal cells are not adjacent. Use the largest valid groups to simplify expressions. Don't-care entries may be used when they help simplify.

## 5. Combinational circuits
- Half adder: Sum = A⊕B; Carry = AB.
- Full adder: Sum = A⊕B⊕Cin; Carry = AB + ACin + BCin.
- Multiplexer selects one of several inputs using select lines.
- Decoder maps an n-bit input to up to 2^n output lines.
- Encoder performs the reverse mapping under its input assumptions.

## 6. Sequential circuits
A latch is level-sensitive; a flip-flop is edge-triggered. Common types: SR, JK, D, and T. A register stores a multi-bit word; a counter advances through a sequence of states.

## 7. Quick method
Build a truth table, derive the Boolean expression, simplify using identities/K-map, then implement using gates. Check the result for all input combinations.

## 8. Exam checklist
Memorize gate truth tables and De Morgan's laws. Practice K-map grouping, adders, multiplexers, and flip-flop characteristic tables.
$note$),

  ('electrical-engineering', 'ee-circuit-theory',
   'Circuit Theory: KCL, KVL and Network Theorems', 'Worked examples',
   'A structured guide to circuit laws, nodal/mesh analysis, and Thevenin/Norton equivalents.',
   $note$
# Circuit Theory: Steady-State Analysis

## 1. Fundamental quantities
Current I is charge flow per unit time; voltage V is energy per unit charge; resistance R opposes current. For an ohmic resistor, V=IR. Power can be written as P=VI=I²R=V²/R.

## 2. Kirchhoff's laws
- KCL: the algebraic sum of currents at a node is zero; current entering equals current leaving.
- KVL: the algebraic sum of voltage rises and drops around a closed loop is zero.
Use a consistent sign convention throughout the calculation.

## 3. Nodal analysis
1. Choose a reference (ground) node.
2. Assign voltages to remaining nodes.
3. Write KCL at each non-reference node.
4. Express each branch current using voltage difference divided by resistance.
5. Solve the simultaneous equations and calculate requested currents/power.
A voltage source between two non-reference nodes can require a supernode.

## 4. Mesh analysis
1. Assign a mesh current to each independent mesh.
2. Apply KVL around each mesh.
3. For a shared resistor, its drop is R(I1-I2) in the direction of mesh 1.
4. Solve the equations.
A current source shared by two meshes may require a supermesh.

## 5. Source transformations
A voltage source Vs in series with R is equivalent at its terminals to a current source Is=Vs/R in parallel with the same R, and vice versa.

## 6. Thevenin and Norton theorems
- Thevenin: a linear two-terminal network becomes Vth in series with Rth.
- Norton: the same network becomes In in parallel with Rn.
- Rth=Rn for the same terminal pair, and Vth=In·Rth.
- Find Vth as open-circuit terminal voltage. Find Rth looking into the network with independent voltage sources shorted and independent current sources opened; dependent sources remain active and may require a test source.

## 7. Worked mini-example
A 12 V ideal source connected to a 6 Ω resistor gives I=V/R=12/6=2 A and resistor power P=VI=24 W.

## 8. Exam checklist
Label polarities and current directions first. A negative solved value means the actual direction is opposite your assumption. Verify KCL, KVL, and units at the end.
$note$),

  ('mechanical-engineering', 'me-thermodynamics',
   'Thermodynamics: First Law and Energy Balance', 'Notes',
   'Core thermodynamic definitions, first-law equations, and closed-system/control-volume reasoning.',
   $note$
# Thermodynamics: First-Law Checkpoints

## 1. Basic terms
A system is the matter or region selected for analysis; surroundings are everything outside it; the boundary separates them. A closed system exchanges energy but not mass. A control volume may exchange both mass and energy.

Properties are intensive (independent of mass, e.g. pressure and temperature) or extensive (scale with system size, e.g. mass and total volume). State is described by properties; a process changes state.

## 2. First law for a closed system
Energy conservation: change in total system energy = heat added - work done by the system. With kinetic/potential changes neglected, ΔU = Q - W under this sign convention.
Always state the convention used; some textbooks define work/heat signs differently.

## 3. Steady-flow energy equation
For a steady-flow control volume, the general energy balance includes heat transfer, shaft work, enthalpy flow, and kinetic/potential energy changes. For one inlet and one outlet, a common form per unit mass is:
q - w_s = (h₂-h₁) + (V₂²-V₁²)/2 + g(z₂-z₁).
Use consistent units; kinetic and potential terms may be negligible only when justified.

## 4. Common devices
- Turbine: fluid energy produces shaft work.
- Compressor/pump: shaft work increases fluid pressure/energy.
- Nozzle: enthalpy is converted mainly to kinetic energy.
- Boiler/heater: adds heat.
- Throttle valve: commonly modeled as h₁≈h₂ for steady adiabatic throttling with negligible kinetic/potential changes.

## 5. Heat, work, and internal energy
Heat and work are boundary energy transfers, not properties stored in a system. Internal energy U is a property. For an ideal gas, internal energy depends on temperature alone under the usual model.

## 6. Efficiency and cycles
Thermal efficiency = net work output / heat supplied. A refrigerator coefficient of performance is heat removed from the cold space divided by work input. A heat-pump COP is heat delivered to the hot space divided by work input.

## 7. Mini-example
A closed system receives 500 kJ heat and does 180 kJ work. Under ΔU=Q-W, ΔU=500-180=320 kJ.

## 8. Exam checklist
Draw the system boundary, write the energy balance before substituting numbers, list assumptions, and convert units consistently.
$note$),

  ('civil-engineering', 'ce-strength-of-materials',
   'Strength of Materials: Stress, Strain and Bending', 'Formula sheet',
   'Definitions and core equations for axial loading, elastic response, torsion, shear, and bending.',
   $note$
# Strength of Materials: Stress and Strain Map

## 1. Normal stress and strain
For uniform axial loading, normal stress σ=P/A. Normal strain ε=ΔL/L. In the linear elastic region, Hooke's law gives σ=Eε, where E is Young's modulus.

## 2. Poisson's ratio
Poisson's ratio ν = - lateral strain / longitudinal strain. For a slender member in uniaxial elastic loading, lateral contraction accompanies longitudinal extension.

## 3. Axial deformation
For a prismatic bar with constant axial force and area, ΔL=PL/(AE). For stepped members, calculate each segment's deformation and sum signed changes. Use consistent units.

## 4. Shear and torsion
Average direct shear stress is τ=V/A in a simple uniform model. For a circular shaft in elastic torsion, τ=Tr/J, and angle of twist θ=TL/(GJ) for constant properties. J is the polar second moment of area; G is shear modulus.

## 5. Beam bending
The elastic flexure formula is σ=My/I, where M is bending moment, y is distance from the neutral axis, and I is the second moment of area. Maximum magnitude occurs at the farthest fibre for a homogeneous elastic beam under the assumptions of the formula.

## 6. Shear-force and bending-moment diagrams
Apply equilibrium to find support reactions. Move along the beam and track shear V and moment M. With common sign conventions, dM/dx=V and dV/dx=-w for distributed load w; signs depend on the convention. A concentrated force causes a jump in shear; a concentrated couple causes a jump in moment.

## 7. Factor of safety
Factor of safety is a design margin between a chosen strength limit and working stress/load, using a consistent definition. Actual design criteria depend on material behavior, load uncertainty, and applicable codes.

## 8. Mini-example
A 10 kN axial load acts on a bar of area 200 mm². Average stress = 10,000 N / 200 mm² = 50 N/mm² = 50 MPa.

## 9. Exam checklist
State assumptions, draw a free-body diagram, solve reactions, keep units consistent, and distinguish normal stress, shear stress, strain, and deformation.
$note$),

  ('ai-data-science', 'aids-statistics',
   'Statistics for Data Analysis', 'Notes',
   'Descriptive statistics, probability distributions, sampling, confidence intervals, and hypothesis testing.',
   $note$
# Statistics for Data Analysis

## 1. Descriptive statistics
- Mean: sum of observations divided by count; sensitive to outliers.
- Median: middle sorted observation; more robust to extreme values.
- Mode: most frequent value.
- Range = maximum - minimum.
- Variance measures squared spread around the mean; standard deviation is its square root.
For a population use denominator N; for the common unbiased sample variance use n-1.

## 2. Probability basics
For events A and B, P(A∪B)=P(A)+P(B)-P(A∩B). Conditional probability P(A|B)=P(A∩B)/P(B), when P(B)>0. If independent, P(A∩B)=P(A)P(B).

## 3. Common distributions
- Bernoulli: one binary trial.
- Binomial: number of successes in n independent Bernoulli trials with fixed success probability.
- Poisson: count of events in a fixed interval under its assumptions.
- Normal: symmetric bell-shaped continuous distribution characterized by mean and standard deviation.
- Uniform: equal density over its interval.

## 4. Sampling and the central limit idea
A sample is used to infer population characteristics. Sampling bias cannot be repaired merely by collecting more biased observations. Under suitable conditions, the sampling distribution of the mean becomes approximately normal as sample size grows.

## 5. Confidence intervals and tests
A confidence interval is produced by a procedure that has a stated long-run coverage rate under its assumptions. In a frequentist 95% confidence procedure, 95% refers to the long-run success rate of the method, not a 95% probability that a fixed parameter moves around.
Hypothesis testing starts with a null hypothesis H0 and alternative H1. A p-value is the probability, assuming H0 and the model, of results at least as extreme as observed. It is not the probability that H0 is true.
Statistical significance does not automatically imply practical importance or causality.

## 6. Correlation and causation
Correlation measures association. Causal claims require stronger design or assumptions, such as randomized experiments or careful causal identification. Confounding, selection bias, reverse causality, and measurement error can mislead.

## 7. Data-analysis workflow
Clarify the question, validate data types/missingness/duplicates, explore distributions, choose a method, check assumptions, communicate uncertainty, and document limitations.

## 8. Mini-example
Data: 2, 4, 4, 10. Mean = 5; median = 4; range = 8. The mean is higher than the median because the value 10 pulls it upward.

## 9. Exam checklist
Define the statistic, show the formula, explain assumptions, calculate carefully, and interpret the result in the original context.
$note$)
)
INSERT INTO study_materials (subject_id, title, material_type, summary, content)
SELECT s.id, m.title, m.material_type, m.summary, m.content
FROM material_seed m
JOIN engineering_branches b ON b.slug = m.branch_slug
JOIN engineering_subjects s ON s.slug = m.subject_slug AND s.branch_id = b.id
WHERE NOT EXISTS (
  SELECT 1
  FROM study_materials existing
  WHERE existing.subject_id = s.id AND existing.title = m.title
);

COMMIT;

-- Verify the inserted notes:
SELECT b.name AS branch, s.name AS subject, sm.title, sm.material_type,
       length(sm.content) AS content_characters
FROM study_materials sm
JOIN engineering_subjects s ON s.id = sm.subject_id
LEFT JOIN engineering_branches b ON b.id = s.branch_id
WHERE sm.title IN (
  'Choosing the Right Data Structure',
  'CPU Scheduling, Deadlocks and Memory',
  'Boolean Logic and Digital Electronics Essentials',
  'Circuit Theory: KCL, KVL and Network Theorems',
  'Thermodynamics: First Law and Energy Balance',
  'Strength of Materials: Stress, Strain and Bending',
  'Statistics for Data Analysis'
)
ORDER BY b.name, s.name, sm.title;
