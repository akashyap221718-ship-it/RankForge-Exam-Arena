BEGIN;

INSERT INTO engineering_subjects (branch_id, name, slug, description)
SELECT b.id, v.name, v.slug, v.description
FROM (
  VALUES
    -- Computer Science & IT
    ('computer-science-it', 'Programming in C', 'cse-programming-c', 'C programming fundamentals, functions, pointers, arrays and memory.'),
    ('computer-science-it', 'Database Management Systems', 'cse-dbms', 'Relational databases, SQL, normalization and transactions.'),
    ('computer-science-it', 'Computer Networks', 'cse-computer-networks', 'Network layers, addressing, routing and transport protocols.'),
    ('computer-science-it', 'Object Oriented Programming', 'cse-oop', 'Classes, objects, inheritance, polymorphism and abstraction.'),

    -- Electronics & Communication
    ('electronics-communication', 'Analog Electronics', 'ece-analog-electronics', 'Diodes, transistors, amplifiers and analog circuits.'),
    ('electronics-communication', 'Signals and Systems', 'ece-signals-systems', 'Continuous and discrete signals, systems and transforms.'),
    ('electronics-communication', 'Communication Systems', 'ece-communication-systems', 'Modulation, transmission, noise and receiver fundamentals.'),
    ('electronics-communication', 'Microprocessors and Microcontrollers', 'ece-microprocessors', 'Processor architecture, instruction sets and embedded systems.'),

    -- Electrical Engineering
    ('electrical-engineering', 'Electrical Machines', 'ee-electrical-machines', 'Transformers, DC machines and AC machines.'),
    ('electrical-engineering', 'Power Systems', 'ee-power-systems', 'Generation, transmission, distribution and protection.'),
    ('electrical-engineering', 'Control Systems', 'ee-control-systems', 'Feedback, transfer functions, stability and controllers.'),
    ('electrical-engineering', 'Electrical Measurements', 'ee-electrical-measurements', 'Measurement instruments, errors and bridges.'),

    -- Mechanical Engineering
    ('mechanical-engineering', 'Engineering Mechanics', 'me-engineering-mechanics', 'Force systems, equilibrium, friction and motion.'),
    ('mechanical-engineering', 'Manufacturing Processes', 'me-manufacturing-processes', 'Casting, forming, machining, joining and additive manufacturing.'),
    ('mechanical-engineering', 'Fluid Mechanics', 'me-fluid-mechanics', 'Fluid properties, pressure, flow and energy equations.'),
    ('mechanical-engineering', 'Machine Design', 'me-machine-design', 'Design principles, stresses, shafts, fasteners and bearings.'),

    -- Civil Engineering
    ('civil-engineering', 'Building Materials and Construction', 'ce-building-materials', 'Cement, concrete, steel, masonry and construction methods.'),
    ('civil-engineering', 'Surveying', 'ce-surveying', 'Levelling, bearings, traversing and surveying instruments.'),
    ('civil-engineering', 'Structural Analysis', 'ce-structural-analysis', 'Reactions, beams, trusses and structural response.'),
    ('civil-engineering', 'Geotechnical Engineering', 'ce-geotechnical-engineering', 'Soil properties, compaction, permeability and foundations.'),

    -- AI & Data Science
    ('ai-data-science', 'Python for Data Science', 'aids-python-data-science', 'Python, NumPy, Pandas and data preparation.'),
    ('ai-data-science', 'Linear Algebra', 'aids-linear-algebra', 'Vectors, matrices, eigenvalues and transformations.'),
    ('ai-data-science', 'Machine Learning Fundamentals', 'aids-machine-learning', 'Supervised learning, unsupervised learning and evaluation.'),
    ('ai-data-science', 'Data Visualization', 'aids-data-visualization', 'Charts, exploratory analysis and communicating insights.')
) AS v(branch_slug, name, slug, description)
JOIN engineering_branches b ON b.slug = v.branch_slug
ON CONFLICT (slug) DO NOTHING;

COMMIT;
