BEGIN;

WITH lessons(subject_slug, title, summary, content) AS (
  VALUES

  ('aids-python-data-science',
   'Python Fundamentals for Data Science',
   'Variables, data types, control flow, functions and collections.',
   'PYTHON FUNDAMENTALS

1. Variables and data types
Python variables store references to values. Common types include int, float, str, bool and NoneType. Use type(value) to inspect a value.

2. Collections
Lists are ordered and mutable; tuples are ordered and immutable; sets store unique elements; dictionaries store key-value pairs.

3. Control flow
Use if/elif/else for decisions and for/while loops for repetition. Functions created with def make code reusable.

4. Data science example
values = [10, 20, 30]
average = sum(values) / len(values)
print(average)

5. Good practices
Use descriptive names, small functions, meaningful error messages and virtual environments. Learn NumPy and pandas after these fundamentals.

REVISION
Explain the difference between a list and tuple. What does a function return? Why should variable names be descriptive?'),

  ('aids-python-data-science',
   'NumPy and Pandas Essentials',
   'Arrays, vectorization, DataFrames, cleaning and basic analysis.',
   'NUMPY AND PANDAS

1. NumPy
NumPy provides efficient multidimensional arrays and numerical operations. Array operations often avoid explicit Python loops.

import numpy as np
a = np.array([2, 4, 6])
print(a.mean())

2. Pandas
A Series is one-dimensional labelled data. A DataFrame is a two-dimensional table with labelled rows and columns.

import pandas as pd
df = pd.DataFrame({"marks": [70, 80, 90]})
print(df["marks"].mean())

3. Cleaning data
Inspect shape, columns, data types and missing values. Use isna() to detect missing data and dropna() or fillna() only when appropriate.

4. Analysis
Use describe(), groupby() and value_counts() to summarize data. Check duplicates and invalid values before drawing conclusions.

REVISION
When is a DataFrame useful? What is vectorization? Why should missing values be investigated before removal?'),

  ('aids-linear-algebra',
   'Vectors and Matrices',
   'Vector operations, matrix multiplication, transpose and determinants.',
   'LINEAR ALGEBRA: VECTORS AND MATRICES

1. Vectors
A vector is an ordered collection of components. For a = (a1,a2) and b = (b1,b2), their dot product is a·b = a1b1 + a2b2.

2. Matrices
A matrix is a rectangular arrangement of numbers. Its dimensions are rows × columns. Matrix addition requires equal dimensions.

3. Matrix multiplication
If A is m×n and B is n×p, then AB is m×p. In general, AB is not equal to BA.

4. Transpose and determinant
Transpose interchanges rows and columns. A square matrix may have a determinant; a nonzero determinant indicates invertibility.

5. Engineering applications
Matrices represent simultaneous equations, coordinate transformations, circuit models and data transformations.

REVISION
State the dimension of the product of a 3×2 and 2×4 matrix. When is a square matrix invertible?'),

  ('aids-linear-algebra',
   'Solving Linear Systems',
   'Gaussian elimination, rank, inverse methods and engineering applications.',
   'SOLVING LINEAR SYSTEMS

1. Standard form
A system of linear equations can be written as Ax = b, where A contains coefficients, x contains unknowns and b contains constants.

2. Gaussian elimination
Use row operations to convert the augmented matrix [A|b] into echelon form. Then use back substitution to calculate unknowns.

3. Row operations
Interchange rows, multiply a row by a nonzero constant, or add a multiple of one row to another row.

4. Solution cases
A consistent system has at least one solution. It may have a unique solution or infinitely many solutions. An inconsistent system has no solution.

5. Applications
Linear systems appear in electrical networks, structural analysis, balancing chemical equations and regression calculations.

REVISION
What is an augmented matrix? Which row operations preserve the solution set?'),

  ('aids-machine-learning',
   'Machine Learning Fundamentals',
   'Supervised learning, unsupervised learning, features and model evaluation.',
   'MACHINE LEARNING FUNDAMENTALS

1. Definition
Machine learning uses data to fit models that identify patterns and make predictions or decisions.

2. Learning types
Supervised learning uses labelled examples. Regression predicts numerical values; classification predicts categories. Unsupervised learning discovers structure in unlabelled data, such as clusters.

3. Workflow
Define the problem, collect data, inspect and clean it, split the data, train a model, evaluate it and document limitations.

4. Data leakage
Information from the test set must not influence model training or preprocessing. Split data before fitting preprocessing steps.

5. Evaluation
Classification may use accuracy, precision, recall and F1 score. Regression may use MAE or RMSE. Select metrics based on the problem.

REVISION
How does regression differ from classification? Why is a separate test set needed?'),

  ('aids-machine-learning',
   'Overfitting and Model Evaluation',
   'Training, validation, test sets, bias, variance and generalization.',
   'MODEL EVALUATION

1. Generalization
A useful model performs well on unseen data, not merely on the examples used for training.

2. Overfitting
An overfit model learns noise or accidental patterns. It may achieve very low training error but high test error.

3. Underfitting
An underfit model cannot capture the important structure in the data and performs poorly even on training examples.

4. Data splitting
Training data fits the model; validation data helps choose settings; test data estimates final performance. Do not repeatedly tune against the test set.

5. Improvements
Use suitable model complexity, regularization, cross-validation and better representative data. Check class imbalance and leakage.

REVISION
Describe the difference between overfitting and underfitting. What is the role of validation data?'),

  ('aids-data-visualization',
   'Choosing Charts and Visual Encodings',
   'Use bar charts, line charts, scatter plots and histograms appropriately.',
   'DATA VISUALIZATION

1. Purpose
A visualization should answer a defined question. Select a chart according to the data type and the comparison required.

2. Common charts
Bar chart: compare categories. Line chart: show change over ordered time. Scatter plot: examine relationships between two numerical variables. Histogram: examine a numerical distribution.

3. Good design
Label axes, include units, use readable scales and provide a meaningful title. Avoid decorative effects that obscure values.

4. Misleading charts
Truncated axes can exaggerate differences in bar charts. Inconsistent scales and missing context can distort interpretation.

5. Example
A monthly electricity-consumption line chart should show months on the horizontal axis and energy, with units such as kWh, on the vertical axis.

REVISION
Which chart is suitable for monthly trends? How can axis choices mislead readers?'),

  ('aids-data-visualization',
   'Exploratory Data Analysis',
   'Summaries, distributions, missing values, outliers and relationships.',
   'EXPLORATORY DATA ANALYSIS

1. Inspect
Check the number of records, column names, data types, missing values and duplicate rows.

2. Summarize
Use mean, median, range, quartiles and standard deviation to understand numerical columns. The median is less sensitive to extreme values than the mean.

3. Visualize
Use histograms for distributions, box plots for spread and potential outliers, and scatter plots for relationships.

4. Correlation
Correlation measures association, not necessarily causation. A third variable or selection bias may explain an apparent relationship.

5. Report
Document cleaning decisions, assumptions and limitations. Do not silently discard inconvenient records.

REVISION
Why can median be preferable to mean? Does correlation prove causation?'),

  ('cse-programming-c',
   'C Programming Fundamentals',
   'Variables, operators, decisions, loops and input/output.',
   'C PROGRAMMING FUNDAMENTALS

1. Program structure
A C program commonly includes headers and a main function. Execution begins at main.

#include <stdio.h>
int main(void) {
    int a = 5, b = 3;
    printf("%d\\n", a + b);
    return 0;
}

2. Data and operators
Common types include char, int, float and double. Operators perform arithmetic, comparisons and logical operations.

3. Decisions and loops
Use if/else for conditions and for, while or do-while for repetition.

4. Functions
Functions divide programs into reusable units. Function declarations specify return type, name and parameter types.

5. Safety
Initialize variables, use correct format specifiers and validate input. Array indexing starts at zero.

REVISION
What is the purpose of main? What is the difference between = and ==?'),

  ('cse-programming-c',
   'Arrays, Pointers and Functions in C',
   'Memory addresses, array traversal, pointer basics and function arguments.',
   'ARRAYS, POINTERS AND FUNCTIONS

1. Arrays
An array stores elements of the same type contiguously. For int a[5], valid indices are 0 through 4.

2. Pointers
A pointer stores an address. The address-of operator is &, and dereferencing a valid pointer uses *.

int x = 10;
int *p = &x;

3. Functions
C passes arguments by value. A function can modify a caller variable through a pointer when that behaviour is intended.

4. Common errors
Out-of-bounds indexing, dereferencing invalid pointers, using uninitialized pointers and returning addresses of expired local variables cause undefined behaviour.

5. Practice
Write a function that accepts an integer array and its length, then calculates its sum without accessing indices outside the array.

REVISION
What does a pointer store? Why must array bounds be checked?'),

  ('cse-dbms',
   'Relational Database Design and SQL',
   'Tables, keys, constraints, SELECT, filtering and joins.',
   'RELATIONAL DATABASES AND SQL

1. Relational model
Data is organized into tables containing rows and columns. A primary key uniquely identifies a row; a foreign key references a key in another table.

2. Constraints
NOT NULL requires a value, UNIQUE prevents duplicate values under the constraint rules, and CHECK validates a condition.

3. SQL example
SELECT department, COUNT(*)
FROM employees
GROUP BY department;

4. Filtering and joins
WHERE filters rows. JOIN combines related tables using a condition. GROUP BY groups records for aggregate calculations.

5. Good design
Use suitable data types, explicit keys and clear relationships. Avoid storing multiple unrelated values in a single field.

REVISION
What is a foreign key? How does WHERE differ from HAVING?'),

  ('cse-dbms',
   'Normalization and Transactions',
   'Functional dependencies, normal forms, ACID properties and concurrency.',
   'NORMALIZATION AND TRANSACTIONS

1. Normalization
Normalization reduces unwanted duplication and update anomalies. First normal form requires atomic field values in the usual relational model. Higher normal forms address additional dependency problems.

2. Keys and dependencies
A functional dependency X → Y means X determines Y. Candidate keys uniquely identify rows and are minimal for that property.

3. Transactions
A transaction groups database operations into a logical unit. COMMIT makes changes permanent; ROLLBACK cancels uncommitted changes.

4. ACID
Atomicity: all-or-nothing. Consistency: preserve database rules. Isolation: control concurrent interactions. Durability: committed changes persist.

5. Concurrency
Locks and isolation levels help manage simultaneous operations, though stronger isolation may reduce concurrency.

REVISION
What anomaly can duplication cause? Explain the four ACID properties.'),

  ('cse-computer-networks',
   'Network Models and IP Addressing',
   'OSI and TCP/IP models, IP addresses, routers and packet delivery.',
   'NETWORK MODELS AND ADDRESSING

1. Layering
The OSI model has seven conceptual layers: physical, data link, network, transport, session, presentation and application. TCP/IP uses a practical Internet protocol stack.

2. Addressing
An IP address identifies an interface logically. IPv4 uses 32 bits; IPv6 uses 128 bits. A subnet prefix identifies the network portion.

3. Devices
Switches commonly forward frames within a LAN using MAC addresses. Routers forward packets between IP networks.

4. Encapsulation
As data moves down a protocol stack, each layer adds relevant control information. The receiver processes the information in reverse order.

5. Example
A browser request may use HTTP over TCP or QUIC, with IP carrying packets across networks.

REVISION
What does a router do? Why are protocol layers useful?'),

  ('cse-computer-networks',
   'TCP, UDP, DNS and HTTP',
   'Transport protocols, name resolution and web communication.',
   'IMPORTANT INTERNET PROTOCOLS

1. TCP
TCP provides a reliable, ordered byte stream with retransmission and flow control. Applications do not receive TCP message boundaries.

2. UDP
UDP provides datagrams with lower protocol overhead but does not itself guarantee delivery or ordering. Applications choose it when appropriate.

3. DNS
The Domain Name System maps domain names to records such as IP addresses. Results may be cached according to TTL.

4. HTTP and HTTPS
HTTP defines request-response communication for web resources. HTTPS protects HTTP communication using TLS.

5. Troubleshooting
Check DNS resolution, IP reachability, ports, firewall rules and application logs systematically. A successful ping does not prove a web service works.

REVISION
Compare TCP and UDP. What problem does DNS solve?'),

  ('cse-oop',
   'Classes, Objects and Encapsulation',
   'Core object-oriented concepts with a small Python example.',
   'OBJECT-ORIENTED PROGRAMMING

1. Class and object
A class defines a type and its behaviour. An object is an instance of a class with state and behaviour.

2. Encapsulation
Encapsulation groups data with methods and controls how state is accessed. It helps protect invariants and makes implementation easier to change.

3. Example
class Account:
    def __init__(self, balance=0):
        self.balance = balance
    def deposit(self, amount):
        if amount > 0:
            self.balance += amount

4. Abstraction
Abstraction exposes useful operations while hiding unnecessary implementation details.

5. Design
Keep responsibilities focused, validate inputs and avoid exposing mutable internal state unnecessarily.

REVISION
How does a class differ from an object? What does encapsulation achieve?'),

  ('cse-oop',
   'Inheritance, Polymorphism and Composition',
   'Reuse, method overriding, interfaces and object relationships.',
   'OOP DESIGN CONCEPTS

1. Inheritance
A subclass can extend or specialize a parent class. Use inheritance when the relationship represents a genuine subtype.

2. Polymorphism
Different object types can respond to the same operation through their own implementations. Method overriding is one common example.

3. Composition
An object contains or uses other objects to delegate work. Composition often provides flexible reuse without a deep inheritance hierarchy.

4. Interfaces
An interface or abstract base type defines expected operations without requiring callers to depend on a concrete implementation.

5. Design principle
Prefer clear responsibilities, loose coupling and testable components. Do not use inheritance solely to avoid repeating a few lines.

REVISION
When is composition preferable to inheritance? What is method overriding?'),

  ('cse-programming-c',
   'Algorithm Analysis and Big-O',
   'Time complexity, space complexity and common growth rates.',
   'ALGORITHM ANALYSIS

1. Complexity
Time complexity describes how resource use grows with input size n. Space complexity describes memory use.

2. Common growth rates
O(1): constant. O(log n): logarithmic. O(n): linear. O(n log n): common efficient sorting. O(n²): nested full scans.

3. Examples
A single array traversal is O(n). Two nested loops each running n times usually perform O(n²) iterations.

4. Big-O meaning
Big-O describes an asymptotic upper bound, not the exact runtime or a guaranteed number of seconds.

5. Trade-offs
An algorithm may use extra memory to reduce execution time. Consider input constraints and actual workload.

REVISION
What is the complexity of binary search on sorted data? Why is O(n) usually better than O(n²) for large n?'),

  ('cse-dbms',
   'Indexes and Query Performance',
   'Index structures, query plans and practical optimization.',
   'DATABASE INDEXING

1. Purpose
An index helps a database locate records without scanning every row. It costs storage and can slow writes because indexes must be maintained.

2. Index choices
B-tree indexes support many equality and range queries. Composite indexes cover multiple columns, with their usefulness depending on column order and the query.

3. Query analysis
Use the database query-plan tool, such as EXPLAIN, to inspect scans, joins and estimated costs. Actual execution analysis may reveal different behaviour.

4. Good practices
Index frequently queried keys and carefully selected filter or join columns. Avoid creating an index for every column without measuring benefit.

5. Correctness
Indexes improve access paths; they do not replace constraints or good schema design.

REVISION
Why can too many indexes hurt writes? What does a query plan show?'),

  ('ce-building-materials',
   'Construction Materials: Cement, Concrete and Steel',
   'Material properties, concrete ingredients, curing and quality checks.',
   'CONSTRUCTION MATERIALS

1. Cement
Cement is a hydraulic binder that reacts with water. Store it dry and use material meeting the relevant project specification.

2. Concrete
Concrete typically combines cementitious binder, water, fine aggregate and coarse aggregate. Workability, strength and durability depend on proportions, materials and curing.

3. Water-cement ratio
The water-cement ratio strongly affects concrete strength and permeability. More water may improve workability but can reduce hardened performance if excessive.

4. Steel
Reinforcing steel carries tensile forces in reinforced concrete. Bond, anchorage, cover and detailing are essential to performance and durability.

5. Quality control
Use specified sampling, slump or other workability tests, strength specimens and curing procedures under applicable standards.

REVISION
Why is curing important? What is the role of reinforcement in concrete?'),

  ('ce-building-materials',
   'Bricks, Timber, Bitumen and Sustainable Materials',
   'Common construction materials, selection criteria and durability.',
   'OTHER CONSTRUCTION MATERIALS

1. Bricks and blocks
Units are selected for strength, dimensional consistency, absorption, fire performance and intended wall use.

2. Timber
Timber is relatively light and workable but responds to moisture and may be vulnerable to biological attack. Proper seasoning and protection matter.

3. Bitumen
Bitumen is a binder widely used in pavement construction. Its properties and grade should match climate, traffic and specification.

4. Selection
Evaluate strength, durability, availability, cost, maintenance and environmental impacts over the material life cycle.

5. Sustainability
Recycled aggregates and supplementary cementitious materials may reduce environmental impact when technically suitable and correctly specified.

REVISION
Name two factors affecting material selection. Why must moisture protection be considered for timber?'),

  ('ce-surveying',
   'Surveying Fundamentals and Levelling',
   'Surveying purpose, benchmarks, reduced levels and field procedures.',
   'SURVEYING AND LEVELLING

1. Purpose
Surveying determines relative or absolute positions of points for mapping, design and construction setting-out.

2. Levelling
Levelling determines elevation differences. A benchmark is a point with a known reduced level.

3. Height of instrument method
Height of instrument = known reduced level + backsight.
Reduced level of a point = height of instrument − staff reading.

4. Example
If RL of a benchmark is 100.000 m and backsight is 1.250 m, HI = 101.250 m. With a foresight of 2.000 m, the next RL = 99.250 m.

5. Field checks
Record readings carefully, balance sight lengths when practical and close the levelling loop to assess error.

REVISION
What is a benchmark? How is a reduced level calculated from HI?'),

  ('ce-surveying',
   'Traversing, Bearings and Total Stations',
   'Traverse measurements, angle conventions and electronic surveying.',
   'TRAVERSING AND INSTRUMENTS

1. Traverse
A traverse consists of connected survey lines with measured lengths and directions. Closed traverses allow closure checks.

2. Bearings
Bearings express line direction relative to a reference meridian. Confirm whether the project uses whole-circle bearings or quadrant bearings.

3. Error
Measurement errors may arise from instrument setup, centring, reading, atmospheric conditions and incorrect recording. Use appropriate checks and adjustment methods.

4. Total station
A total station combines angle measurement, electronic distance measurement and computation. It can support coordinates and construction setting-out.

5. Good practice
Check calibration, set up over the correct station, backsight a known reference and save field observations with clear identifiers.

REVISION
Why is traverse closure useful? What measurements does a total station provide?'),

  ('ce-structural-analysis',
   'Support Reactions and Equilibrium',
   'Free-body diagrams, force balance and simply supported beams.',
   'STRUCTURAL ANALYSIS: EQUILIBRIUM

1. Free-body diagram
Isolate the structure and show all external forces, moments and support reactions. Choose a consistent sign convention.

2. Equilibrium in 2D
For a statically balanced planar body:
Sum Fx = 0
Sum Fy = 0
Sum moments about a point = 0

3. Simply supported beam
A pin support usually provides horizontal and vertical reactions; a roller usually provides one reaction normal to the supporting surface.

4. Example
For a simply supported beam with a central point load P and symmetric supports, each vertical reaction is P/2, assuming no other loads.

5. Limitations
Equilibrium alone may not determine reactions in statically indeterminate structures; compatibility and deformation relations may also be needed.

REVISION
Why draw a free-body diagram? What three planar equilibrium equations are used?'),

  ('ce-structural-analysis',
   'Shear Force and Bending Moment',
   'Beam loading, shear-force diagrams and bending-moment diagrams.',
   'SHEAR FORCE AND BENDING MOMENT

1. Shear force
Internal shear represents the transverse force transferred across a beam section under the chosen sign convention.

2. Bending moment
Bending moment represents the internal moment at a section. Its sign depends on the convention used in the analysis.

3. Load relationships
For a consistent common convention, the change in shear relates to distributed load, and the change in bending moment relates to shear. Confirm signs before drawing diagrams.

4. Procedure
Calculate support reactions, divide the beam into regions, derive shear and moment expressions, and identify values at supports and load locations.

5. Engineering use
Diagrams help locate critical sections and guide beam sizing, stress checks and deflection analysis.

REVISION
What does a bending-moment diagram represent? Why calculate reactions first?'),

  ('ce-geotechnical-engineering',
   'Soil Classification and Index Properties',
   'Grain size, water content, void ratio and Atterberg limits.',
   'SOIL CLASSIFICATION

1. Soil phases
Soil contains solids and voids. Voids may contain water and air. Phase relationships are central to geotechnical calculations.

2. Water content
Water content w = mass of water / mass of dry soil, commonly expressed as a percentage.

3. Void ratio and porosity
Void ratio e = volume of voids / volume of solids. Porosity n = volume of voids / total volume. They are related by n = e/(1+e).

4. Atterberg limits
Liquid limit and plastic limit help characterize fine-grained soil consistency. Plasticity index PI = LL − PL.

5. Classification
Grain-size distribution and plasticity are used with a recognized classification system. Classification alone does not replace site-specific design testing.

REVISION
Define void ratio. How is plasticity index calculated?'),

  ('ce-geotechnical-engineering',
   'Effective Stress and Soil Compaction',
   'Pore-water pressure, effective stress and field compaction.',
   'EFFECTIVE STRESS AND COMPACTION

1. Effective stress
For saturated soil under the usual conditions, effective stress σ′ = total stress σ − pore-water pressure u.

2. Importance
Soil strength and compressibility are strongly influenced by effective stress. Changes in groundwater pressure can change soil behaviour even when total load stays similar.

3. Compaction
Compaction mechanically densifies soil by reducing air voids. It is commonly used in embankments, road subgrades and earthworks.

4. Moisture content
For a given compactive effort, laboratory compaction testing identifies optimum moisture content and maximum dry density for the tested soil and method.

5. Field control
Compare field dry density with the specified reference value using an approved test method. Follow project requirements for lift thickness and moisture conditioning.

REVISION
What is effective stress? How does compaction differ from consolidation?'),

  ('ee-electrical-machines',
   'Transformers: Principle and Performance',
   'Mutual induction, turns ratio, losses and efficiency.',
   'TRANSFORMERS

1. Principle
A transformer transfers AC electrical energy between windings through changing magnetic flux.

2. Ideal turns ratio
For an ideal transformer, Vp/Vs = Np/Ns. Current ratio is inversely related: Ip/Is = Ns/Np.

3. Losses
Core losses include hysteresis and eddy-current losses. Winding resistance causes copper losses. Practical transformers also have leakage flux and voltage regulation.

4. Efficiency
Efficiency = output power / input power × 100%. Losses reduce output relative to input.

5. Applications
Transformers change voltage levels for transmission, distribution, isolation and electronic power supplies.

REVISION
What determines the ideal voltage ratio? Name two transformer losses.'),

  ('ee-electrical-machines',
   'DC Motors and Induction Motors',
   'Motor principles, torque, speed and common industrial uses.',
   'ELECTRIC MOTORS

1. Energy conversion
An electric motor converts electrical energy into mechanical energy through electromagnetic forces.

2. DC motor
Current-carrying conductors in a magnetic field experience force. Back EMF develops as the armature rotates and affects current and speed.

3. Induction motor
A rotating magnetic field induces rotor currents and torque. The rotor runs below synchronous speed in normal motoring operation.

4. Synchronous speed
For an AC machine, Ns = 120 f / P rpm, where f is supply frequency in hertz and P is the number of poles.

5. Applications
Induction motors are widely used in pumps, fans and industrial drives. Selection depends on torque, speed control, duty, efficiency and supply.

REVISION
What causes induction-motor torque? Calculate synchronous speed for a 4-pole, 50 Hz machine.'),

  ('ee-power-systems',
   'Power Generation and Three-Phase Systems',
   'Generation, transmission, line losses and three-phase power.',
   'POWER SYSTEMS

1. System stages
Electrical power systems include generation, transmission, distribution and loads, supported by protection and control.

2. Three-phase power
For a balanced three-phase system, real power P = √3 VL IL cosφ, where VL and IL are line voltage and line current.

3. Transmission
High voltage reduces current for a given transmitted power, which can reduce I²R line losses, subject to practical design constraints.

4. Power factor
Power factor is the ratio of real power to apparent power. Poor power factor can increase current for a given real-power demand.

5. Reliability
Redundancy, protection coordination, monitoring and maintenance help improve continuity of supply.

REVISION
Why is high-voltage transmission useful? What does power factor describe?'),

  ('ee-power-systems',
   'Faults, Protection and Circuit Breakers',
   'Short circuits, overcurrent protection and safe isolation.',
   'POWER SYSTEM PROTECTION

1. Faults
Short circuits and earth faults can produce high currents and abnormal voltages. Fault levels depend on the network and source impedance.

2. Protection
Relays detect specified abnormal conditions and command circuit breakers to interrupt current.

3. Coordination
Protection devices should isolate the faulty section while keeping healthy sections in service where possible.

4. Circuit breakers
Breakers are rated for relevant voltage, continuous current and interruption duties. A switch or isolator should not be assumed to interrupt fault current unless rated for it.

5. Safety
Electrical system design, testing and maintenance must follow applicable standards and qualified procedures. Never work on energized equipment without proper authorization and controls.

REVISION
What is the role of a protective relay? Why does coordination matter?'),

  ('ee-control-systems',
   'Open-Loop and Closed-Loop Control',
   'Feedback, block diagrams, error signals and system response.',
   'CONTROL SYSTEMS

1. Open-loop control
An open-loop controller acts without measuring the output. It is simple but cannot automatically correct disturbances or output errors.

2. Closed-loop control
Feedback compares the measured output with the reference. The error drives corrective control action.

3. Components
A typical loop contains a reference, summing junction, controller, plant, sensor and feedback path.

4. Performance
Important measures include stability, rise time, settling time, overshoot and steady-state error.

5. Examples
A timed toaster is approximately open-loop. A thermostat using measured temperature is a closed-loop example.

REVISION
How does feedback improve disturbance rejection? Name two response measures.'),

  ('ee-control-systems',
   'PID Controllers and Stability',
   'Proportional, integral and derivative actions and tuning trade-offs.',
   'PID CONTROL

1. Controller
A PID controller combines proportional, integral and derivative actions on the error signal.

2. Proportional action
P action responds to current error. Increasing gain may speed response but can increase overshoot or instability.

3. Integral action
I action accumulates error over time and can reduce steady-state error. Excessive integral action may cause oscillation or windup.

4. Derivative action
D action responds to the rate of change of error and can improve damping, but measurement noise requires care.

5. Stability
A stable system responds without unbounded growth under the relevant conditions. Tuning should be tested safely against constraints and disturbances.

REVISION
What does integral action address? Why can derivative action be sensitive to noise?'),

  ('ee-electrical-measurements',
   'Electrical Measuring Instruments',
   'Accuracy, precision, errors, meters and instrument loading.',
   'ELECTRICAL MEASUREMENTS

1. Accuracy and precision
Accuracy concerns closeness to the true or reference value. Precision concerns repeatability of measurements.

2. Measurement error
Errors may be systematic, random or due to mistakes. Calibration and suitable procedures help identify and reduce error.

3. Instruments
A voltmeter is connected in parallel and ideally has high input resistance. An ammeter is connected in series and ideally has low resistance.

4. Loading
Real instruments alter the circuit slightly. Consider input impedance, range, resolution and uncertainty when selecting an instrument.

5. Digital instruments
Digital meters convert measured signals to numerical readings. Resolution is not the same as accuracy.

REVISION
Why is an ideal voltmeter high resistance? Distinguish accuracy from precision.'),

  ('ee-electrical-measurements',
   'Wheatstone Bridge and Measurement Errors',
   'Bridge balance, resistance measurement and uncertainty reporting.',
   'BRIDGE MEASUREMENTS

1. Wheatstone bridge
A bridge compares resistance ratios. At balance, the detector branch has zero current under ideal conditions.

2. Balance relationship
For a common bridge arrangement with arms R1, R2, R3 and unknown Rx, the balanced condition may be written R1/R2 = R3/Rx. Verify the arm arrangement before applying the formula.

3. Error sources
Lead resistance, contact resistance, temperature changes, poor connections and instrument limitations can affect measurements.

4. Uncertainty
Report results with suitable units and precision. Avoid implying more significant figures than the measurement supports.

5. Good practice
Use a suitable range, stable connections and calibration checks. De-energize circuits before changing wiring unless the procedure explicitly requires otherwise and is performed by qualified personnel.

REVISION
What does bridge balance mean? Why must the arm arrangement be checked?'),

  ('ece-analog-electronics',
   'Diodes and Rectifier Circuits',
   'PN junction behaviour, half-wave and full-wave rectification.',
   'DIODES AND RECTIFIERS

1. PN junction
A diode conducts strongly in forward bias once its current-voltage behaviour permits conduction; reverse bias generally allows only small leakage until breakdown.

2. Rectification
Rectifiers convert AC input into unidirectional pulsating output. Filtering can reduce ripple.

3. Half-wave
A half-wave rectifier uses one half-cycle of the AC waveform, so output ripple is relatively large.

4. Full-wave
A full-wave rectifier uses both half-cycles. Implementations include centre-tapped and bridge circuits, with different diode drops and transformer requirements.

5. Applications
Rectifiers are used in DC supplies, battery chargers and signal detection. Components must be rated for current, voltage, heat and surge conditions.

REVISION
Why does a full-wave rectifier use both half-cycles? What is ripple?'),

  ('ece-analog-electronics',
   'Transistors and Operational Amplifiers',
   'BJT and MOSFET concepts, amplifier operation and op-amp circuits.',
   'TRANSISTORS AND OP-AMPS

1. Transistors
BJTs are controlled by base-emitter conditions and collector current. MOSFETs use an electric field to control channel conduction.

2. Applications
Transistors operate as amplifiers or switches depending on bias and operating region.

3. Operational amplifier
An ideal op-amp model has very high open-loop gain, high input impedance and low output impedance. Real devices have finite limits.

4. Negative feedback
With suitable negative feedback and operation in its linear region, an op-amp circuit can provide predictable gain.

5. Example
For an ideal inverting amplifier, voltage gain Av = −Rf/Rin, assuming appropriate operation and negligible input current.

REVISION
How does a transistor act as a switch? What sets the ideal inverting-amplifier gain?'),

  ('ece-signals-systems',
   'Continuous-Time and Discrete-Time Signals',
   'Signal classification, periodicity, energy and power concepts.',
   'SIGNALS AND SYSTEMS

1. Signal
A signal represents a quantity that varies with an independent variable such as time.

2. Classification
Signals may be continuous-time or discrete-time, periodic or aperiodic, deterministic or random, and even or odd.

3. Periodicity
A continuous-time periodic signal satisfies x(t+T)=x(t) for a positive period T. A discrete-time periodic signal repeats after an integer number of samples.

4. Energy and power
Signal energy is based on integrating or summing squared magnitude. Average power is calculated over time or samples using the appropriate definition.

5. Applications
Signal models describe audio, sensor measurements, communications, biomedical measurements and control-system inputs.

REVISION
What distinguishes continuous-time from discrete-time signals? Define periodicity.'),

  ('ece-signals-systems',
   'Convolution and LTI Systems',
   'Impulse response, linearity, time invariance and convolution.',
   'LTI SYSTEMS AND CONVOLUTION

1. Linearity
A linear system satisfies superposition: scaling and adding inputs scales and adds the corresponding outputs.

2. Time invariance
A time-invariant system responds to a shifted input with the same output shifted by the same amount.

3. Impulse response
For an LTI system, the impulse response characterizes the system and can be used to calculate output for a suitable input.

4. Convolution
For continuous-time signals, y(t) = integral x(τ)h(t−τ)dτ. For discrete-time signals, y[n] = sum over k of x[k]h[n−k].

5. Applications
Convolution is used in filtering, audio processing, communication channels and system analysis.

REVISION
What is an impulse response? What two properties define an LTI system?'),

  ('ece-communication-systems',
   'Amplitude and Frequency Modulation',
   'Carrier signals, modulation purpose, bandwidth and noise trade-offs.',
   'ANALOG MODULATION

1. Purpose
Modulation changes a carrier according to an information signal so it can be transmitted effectively over a channel.

2. AM
Amplitude modulation varies carrier amplitude according to the message signal. Conventional AM sidebands occupy twice the highest message frequency for ideal band-limited baseband signals.

3. FM
Frequency modulation varies instantaneous carrier frequency according to the message. Its bandwidth depends on message bandwidth and frequency deviation.

4. Trade-offs
AM can be simpler to implement but is more sensitive to amplitude noise. FM often offers improved noise performance at the cost of bandwidth and system complexity.

5. Applications
Radio broadcasting and wireless systems use modulation techniques selected for channel, spectrum and receiver constraints.

REVISION
What carrier property changes in AM and FM? Why is modulation useful?'),

  ('ece-communication-systems',
   'Digital Modulation and Communication Blocks',
   'Sampling, quantization, bit transmission and digital modulation schemes.',
   'DIGITAL COMMUNICATION

1. Communication chain
A digital system commonly includes source coding, channel coding, modulation, a channel, demodulation and decoding.

2. Sampling and quantization
Sampling measures a signal at discrete times. Quantization maps sample amplitudes to a finite set of levels.

3. Modulation
ASK varies amplitude, FSK varies frequency and PSK varies phase according to digital symbols. QAM varies amplitude and phase.

4. Noise and errors
Noise and interference can cause bit errors. Performance depends on signal-to-noise ratio, modulation, coding and receiver design.

5. Applications
Digital communication supports mobile networks, Wi-Fi, telemetry, satellite links and optical systems.

REVISION
What is the difference between sampling and quantization? Compare ASK and PSK.'),

  ('ece-microprocessors',
   'Microprocessor Architecture and Instruction Cycle',
   'CPU, registers, ALU, buses, memory and fetch-decode-execute.',
   'MICROPROCESSOR ARCHITECTURE

1. Core components
A processor contains a control unit, arithmetic logic unit and registers. It communicates with memory and peripherals through defined interfaces.

2. Buses
Address signals identify locations or devices; data signals carry values; control signals coordinate operations.

3. Instruction cycle
A processor fetches an instruction, decodes it and executes the required operation. Actual pipelines and timing vary by architecture.

4. Memory
Programs and data are stored in memory. Address space, word size and memory-mapped I/O depend on the processor design.

5. Applications
Microprocessors support computers, embedded controllers, instruments and industrial systems.

REVISION
What does the ALU do? What are the basic stages of an instruction cycle?'),

  ('ece-microprocessors',
   'Microcontrollers and Embedded Systems',
   'Integrated CPU, memory, peripherals, interrupts and basic firmware design.',
   'MICROCONTROLLERS

1. Microcontroller
A microcontroller integrates a CPU, memory and peripherals such as timers, GPIO, serial interfaces and sometimes ADCs.

2. Microprocessor comparison
A general-purpose microprocessor often relies on external components for memory and peripherals, whereas a microcontroller targets integrated control applications.

3. GPIO
General-purpose input/output pins can read digital inputs or drive supported loads. Electrical ratings and pin configuration must be observed.

4. Interrupts and timers
Interrupts let hardware or software events request attention. Timers measure intervals, generate periodic events or support PWM.

5. Firmware
Initialize hardware, validate inputs, handle failures and test timing. Never connect loads beyond pin ratings; use suitable driver circuits.

REVISION
Name three common microcontroller peripherals. Why are interrupts useful?'),

  ('me-engineering-mechanics',
   'Forces, Moments and Free-Body Diagrams',
   'Force resolution, moments, couples and planar equilibrium.',
   'ENGINEERING MECHANICS

1. Force
Force is a vector with magnitude, direction and point of application. Resolve a force into components using the chosen coordinate axes.

2. Moment
The moment of a force about a point equals force multiplied by the perpendicular distance to its line of action, with a sign determined by convention.

3. Couple
A couple consists of equal, opposite parallel forces separated by a distance, producing a pure moment.

4. Equilibrium
For a planar rigid body in equilibrium, sum of horizontal forces, vertical forces and moments must each equal zero.

5. Method
Draw a free-body diagram, identify unknown reactions, choose convenient moment centres and solve the equilibrium equations.

REVISION
What is a moment arm? Why is a free-body diagram essential?'),

  ('me-engineering-mechanics',
   'Friction, Work and Energy',
   'Dry friction, limiting friction, work, kinetic energy and power.',
   'FRICTION AND ENERGY

1. Dry friction
Friction opposes relative motion or the tendency for relative motion. In a simple Coulomb model, limiting friction is proportional to the normal reaction.

2. Friction model
At impending motion, Fmax = μN, where μ is the friction coefficient and N is the normal reaction. Actual static friction may be lower.

3. Work
For a constant force, work is the dot product of force and displacement. A perpendicular force does zero work in this model.

4. Energy
Kinetic energy is 1/2 mv². Gravitational potential energy near Earth is approximately mgh for a small height change.

5. Power
Average power is work divided by elapsed time. Mechanical power for rotational motion can be expressed as torque multiplied by angular velocity.

REVISION
Distinguish static and kinetic friction. State the expression for kinetic energy.'),

  ('me-fluid-mechanics',
   'Fluid Properties and Hydrostatic Pressure',
   'Density, viscosity, pressure variation and buoyancy.',
   'FLUID MECHANICS: BASICS

1. Density
Density ρ = mass / volume. Specific weight is weight per unit volume.

2. Viscosity
Dynamic viscosity measures resistance to shear flow. Kinematic viscosity ν = μ/ρ.

3. Pressure
Pressure is normal force per unit area. For a stationary fluid of constant density, pressure increases with depth.

4. Hydrostatic relation
Gauge pressure at depth h is p = ρgh for a fluid with constant density under uniform gravity.

5. Buoyancy
An immersed body experiences an upward buoyant force equal to the weight of displaced fluid under the standard Archimedes principle.

REVISION
How does pressure vary with depth? Distinguish dynamic and kinematic viscosity.'),

  ('me-fluid-mechanics',
   'Continuity, Bernoulli Equation and Flow',
   'Mass conservation, flow rate and ideal-flow energy relationships.',
   'FLOW FUNDAMENTALS

1. Flow rate
Volumetric flow rate Q = A V for uniform velocity normal to an area. For steady incompressible flow in a single stream, A1V1 = A2V2.

2. Continuity
Continuity expresses mass conservation. Density changes must be considered for compressible flow.

3. Bernoulli equation
For steady incompressible inviscid flow along a streamline with no shaft work or losses, p/(ρg) + V²/(2g) + z is constant.

4. Interpretation
The terms represent pressure head, velocity head and elevation head. The simplified equation is not valid for every real-flow situation.

5. Applications
These ideas support pipe-flow calculations, nozzle analysis and preliminary hydraulic estimates. Real systems may require loss terms and pump or turbine head.

REVISION
What does continuity express? State the main assumptions of the simplified Bernoulli equation.'),

  ('me-manufacturing-processes',
   'Casting and Metal Forming',
   'Moulds, solidification, casting defects and bulk forming.',
   'MANUFACTURING: CASTING AND FORMING

1. Casting
Molten material is poured into a mould and solidifies into the required shape. Pattern design, gating, risers and cooling influence quality.

2. Defects
Porosity, shrinkage cavities, inclusions and misruns may result from material, mould or process conditions. Inspection and process control reduce defects.

3. Forming
Bulk forming changes shape through plastic deformation. Forging, rolling and extrusion are common processes.

4. Comparison
Casting can produce complex shapes; forming can improve grain flow and mechanical properties but requires suitable tooling and material ductility.

5. Applications
Castings are used in housings and complex components; forged parts are common where strength and reliability are important.

REVISION
Why are risers used in casting? Name three bulk-forming processes.'),

  ('me-manufacturing-processes',
   'Machining, Welding and Additive Manufacturing',
   'Material removal, joining processes, 3D printing and process selection.',
   'MANUFACTURING PROCESSES

1. Machining
Turning, milling and drilling remove material to achieve geometry and surface finish. Tool material, cutting speed, feed and depth affect productivity and tool life.

2. Joining
Welding forms a joint through suitable heat and/or pressure, with or without filler. Soldering and brazing use filler metals without melting the base materials in the usual process definition.

3. Additive manufacturing
3D printing builds parts layer by layer from a digital model. Orientation, supports, material and layer settings affect strength and finish.

4. CNC
Computer numerical control automates machine motion using programmed instructions. Programs require simulation, setup verification and safe operation.

5. Selection
Consider tolerances, material, quantity, cost, strength, finish and safety when choosing a process.

REVISION
How does additive manufacturing differ from machining? Distinguish soldering from brazing.'),

  ('me-machine-design',
   'Design Loads, Factor of Safety and Failure',
   'Loads, allowable stress, safety margins and basic failure modes.',
   'MACHINE DESIGN FUNDAMENTALS

1. Loads
Machine components may experience tension, compression, shear, bending, torsion, impact or cyclic loading.

2. Stress
For a simple axially loaded member, average normal stress σ = F/A, assuming uniform load distribution and suitable geometry.

3. Factor of safety
A simplified factor of safety compares a chosen failure strength with the design stress. The correct definition depends on the failure criterion and design code.

4. Failure modes
Components can fail through yielding, fracture, fatigue, buckling, wear or excessive deformation.

5. Design process
Define duty and environment, identify load cases, select material, calculate stresses and deflections, check failure criteria and validate the design.

REVISION
What is factor of safety? Why can cyclic loading be dangerous even below yield stress?'),

  ('me-machine-design',
   'Shafts, Bearings and Power Transmission',
   'Torque, shaft loading, bearings, gears, belts and couplings.',
   'SHAFTS AND POWER TRANSMISSION

1. Shafts
Shafts transmit rotational power and may experience torsion and bending simultaneously.

2. Power and torque
For rotational motion, P = Tω, where P is power, T is torque and ω is angular velocity in radians per second.

3. Bearings
Bearings support relative motion and carry specified radial and/or axial loads. Selection considers load, speed, lubrication, alignment and service life.

4. Transmission
Gears provide defined speed ratios; belts and chains transmit motion between separated shafts with different characteristics and maintenance needs.

5. Couplings
Couplings connect shafts and may accommodate limited misalignment depending on their design. Excessive misalignment can increase vibration and wear.

REVISION
How are power and torque related? Name factors affecting bearing selection.')
)
INSERT INTO study_materials (subject_id, title, material_type, summary, content)
SELECT s.id, l.title, 'notes', l.summary, l.content
FROM lessons l
JOIN engineering_subjects s ON s.slug = l.subject_slug
WHERE NOT EXISTS (
  SELECT 1
  FROM study_materials existing
  WHERE existing.subject_id = s.id
    AND existing.title = l.title
);

COMMIT;
