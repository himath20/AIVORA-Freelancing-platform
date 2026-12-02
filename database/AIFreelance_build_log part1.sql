SELECT @@VERSION;
CREATE DATABASE AIFreelance;
USE AIFreelance

CREATE TABLE ai_category (
    category_id   INT IDENTITY(1,1) PRIMARY KEY,
    category_name VARCHAR(80) NOT NULL UNIQUE,
    description   VARCHAR(255) NULL
);

INSERT INTO ai_category (category_name, description) VALUES
('Machine Learning', 'Algorithms that learn from data'),
('Deep Learning', 'Neural network based models'),
('Natural Language Processing', 'Text and language understanding'),
('Computer Vision', 'Image and video analysis'),
('Generative AI', 'Models that create text, images and more'),
('Data Analytics', 'Insights and dashboards from data');

SELECT * FROM ai_category;

CREATE TABLE skill (
    skill_id    INT IDENTITY(1,1) PRIMARY KEY,
    category_id INT NOT NULL,
    skill_name  VARCHAR(80) NOT NULL UNIQUE,
    FOREIGN KEY (category_id) REFERENCES ai_category(category_id)
);

INSERT INTO skill (category_id, skill_name) VALUES
(1, 'Scikit-learn'),
(1, 'XGBoost'),
(2, 'PyTorch'),
(2, 'TensorFlow'),
(3, 'BERT Fine-tuning'),
(3, 'spaCy'),
(4, 'OpenCV'),
(4, 'YOLO'),
(5, 'Prompt Engineering'),
(5, 'LLM Fine-tuning'),
(6, 'Power BI'),
(6, 'Tableau');

SELECT DB_NAME() AS current_database;
SELECT name FROM sys.databases WHERE name LIKE '%freelanc%';
SELECT COUNT(*) AS categories FROM ai_category;
SELECT COUNT(*) AS skills FROM skill;



CREATE TABLE ai_service (
    service_id   INT IDENTITY(1,1) PRIMARY KEY,
    category_id  INT NOT NULL,
    service_name VARCHAR(100) NOT NULL UNIQUE,
    description  VARCHAR(255) NULL,
    FOREIGN KEY (category_id) REFERENCES ai_category(category_id)
);



INSERT INTO ai_service (category_id, service_name, description) VALUES
(1, 'Predictive Modelling', 'Build models that predict outcomes'),
(1, 'Customer Churn Analysis', 'Find customers likely to leave'),
(2, 'Image Classification Model', 'Train neural networks to label images'),
(3, 'Chatbot Development', 'Build conversational assistants'),
(3, 'Sentiment Analysis', 'Detect opinions in text'),
(4, 'Object Detection System', 'Find and locate objects in images or video'),
(4, 'Face Recognition System', 'Identify faces in images'),
(5, 'LLM Integration', 'Connect language models to business apps'),
(5, 'AI Content Generation', 'Generate text or images automatically'),
(6, 'Predictive Analytics Dashboard', 'Interactive dashboards with forecasts');



SELECT s.service_name, c.category_name
FROM ai_service s
JOIN ai_category c ON c.category_id = s.category_id;



CREATE TABLE freelancer (
    freelancer_id  INT IDENTITY(1,1) PRIMARY KEY,
    full_name      VARCHAR(100) NOT NULL,
    email          VARCHAR(120) NOT NULL UNIQUE,
    phone          VARCHAR(20) NULL,
    country        VARCHAR(60) NULL,
    bio            VARCHAR(500) NULL,
    hourly_rate    DECIMAL(8,2) NULL CHECK (hourly_rate >= 0),
    avg_rating     DECIMAL(3,2) NOT NULL DEFAULT 0,
    account_status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE'
                   CHECK (account_status IN ('ACTIVE','SUSPENDED','CLOSED')),
    joined_date    DATE NOT NULL DEFAULT GETDATE()
);



INSERT INTO freelancer (full_name, email, phone, country, bio, hourly_rate, joined_date) VALUES
('Kasun Silva',     'kasun.silva@mail.com',    '0771234501', 'Sri Lanka', 'Computer vision engineer', 35.00, '2025-01-10'),
('Anna Weber',      'anna.weber@mail.com',     '0491234502', 'Germany',   'NLP and chatbot specialist', 60.00, '2025-01-15'),
('Priya Nair',      'priya.nair@mail.com',     '0981234503', 'India',     'Machine learning consultant', 40.00, '2025-02-01'),
('Liam Carter',     'liam.carter@mail.com',    '0441234504', 'UK',        'Generative AI developer', 75.00, '2025-02-12'),
('Nimali Perera',   'nimali.perera@mail.com',  '0771234505', 'Sri Lanka', 'Data analyst, Power BI expert', 30.00, '2025-03-03'),
('Carlos Mendez',   'carlos.mendez@mail.com',  '0341234506', 'Spain',     'Deep learning researcher', 65.00, '2025-03-20'),
('Aisha Khan',      'aisha.khan@mail.com',     '0921234507', 'Pakistan',  'ML engineer, XGBoost and Scikit-learn', 38.00, '2025-04-05'),
('Tom Nguyen',      'tom.nguyen@mail.com',     '0841234508', 'Vietnam',   'Object detection with YOLO', 33.00, '2025-04-18'),
('Sofia Rossi',     'sofia.rossi@mail.com',    '0391234509', 'Italy',     'LLM integration and prompt engineering', 70.00, '2025-05-02'),
('Daniel Okafor',   'daniel.okafor@mail.com',  '2341234510', 'Nigeria',   'Predictive analytics and dashboards', 36.00, '2025-05-25');



SELECT freelancer_id, full_name, country, hourly_rate, account_status
FROM freelancer;



CREATE TABLE client (
    client_id      INT IDENTITY(1,1) PRIMARY KEY,
    org_name       VARCHAR(120) NOT NULL,
    contact_person VARCHAR(100) NOT NULL,
    email          VARCHAR(120) NOT NULL UNIQUE,
    phone          VARCHAR(20) NULL,
    country        VARCHAR(60) NULL,
    client_type    VARCHAR(12) NOT NULL DEFAULT 'COMPANY'
                   CHECK (client_type IN ('INDIVIDUAL','STARTUP','COMPANY','NGO','GOVERNMENT')),
    avg_rating     DECIMAL(3,2) NOT NULL DEFAULT 0,
    account_status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE'
                   CHECK (account_status IN ('ACTIVE','SUSPENDED','CLOSED')),
    joined_date    DATE NOT NULL DEFAULT GETDATE()
);



INSERT INTO client (org_name, contact_person, email, phone, country, client_type, joined_date) VALUES
('RetailCo',            'Mark Lee',       'mark@retailco.com',      '0441110001', 'UK',        'COMPANY',    '2025-01-05'),
('HealthBridge',        'Dr. Emma Stone', 'emma@healthbridge.org',  '0151110002', 'USA',       'NGO',        '2025-01-20'),
('SmartFarm Startup',   'Ravi Kumar',     'ravi@smartfarm.io',      '0911110003', 'India',     'STARTUP',    '2025-02-10'),
('City Transport Board','Nadeesha Fernando','nadeesha@ctb.gov.lk',  '0111110004', 'Sri Lanka', 'GOVERNMENT', '2025-02-28'),
('FinSecure Ltd',       'Olivia Brown',   'olivia@finsecure.com',   '0441110005', 'UK',        'COMPANY',    '2025-03-15'),
('EduLearn Academy',    'Hassan Ali',     'hassan@edulearn.com',    '9711110006', 'UAE',       'COMPANY',    '2025-04-01'),
('Greenleaf Foods',     'Maria Lopez',    'maria@greenleaf.com',    '3411110007', 'Spain',     'COMPANY',    '2025-04-22'),
('Pixel Studio',        'Jonas Berg',     'jonas@pixelstudio.se',   '4611110008', 'Sweden',    'STARTUP',    '2025-05-10'),
('Sarah Johnson',       'Sarah Johnson',  'sarah.j@mail.com',       '0151110009', 'Canada',    'INDIVIDUAL', '2025-05-30'),
('LogiTrack Pvt Ltd',   'Amal Jayasuriya','amal@logitrack.lk',      '0711110010', 'Sri Lanka', 'COMPANY',    '2025-06-12');

SELECT client_type, COUNT(*) AS how_many
FROM client
GROUP BY client_type;



CREATE TABLE admin_staff (
    admin_id   INT IDENTITY(1,1) PRIMARY KEY,
    full_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(120) NOT NULL UNIQUE,
    role       VARCHAR(10) NOT NULL DEFAULT 'ADMIN'
               CHECK (role IN ('ADMIN','MANAGER')),
    created_at DATETIME NOT NULL DEFAULT GETDATE()
);



INSERT INTO admin_staff (full_name, email, role) VALUES
('Nimal Perera',    'nimal.perera@platform.com',   'ADMIN'),
('Sara Khan',       'sara.khan@platform.com',      'MANAGER'),
('Dilshan Silva',   'dilshan.silva@platform.com',  'ADMIN'),
('Hannah Clarke',   'hannah.clarke@platform.com',  'ADMIN'),
('Ruwan Jayawardena','ruwan.j@platform.com',       'MANAGER'),
('Mei Lin',         'mei.lin@platform.com',        'ADMIN'),
('Omar Haddad',     'omar.haddad@platform.com',    'ADMIN'),
('Tharushi Bandara','tharushi.b@platform.com',     'MANAGER'),
('Peter Novak',     'peter.novak@platform.com',    'ADMIN'),
('Fatima Zahra',    'fatima.zahra@platform.com',   'ADMIN');



CREATE TABLE freelancer_skill (
    freelancer_id    INT NOT NULL,
    skill_id         INT NOT NULL,
    proficiency      VARCHAR(12) NOT NULL DEFAULT 'INTERMEDIATE'
                     CHECK (proficiency IN ('BEGINNER','INTERMEDIATE','EXPERT')),
    years_experience TINYINT NOT NULL DEFAULT 0,
    PRIMARY KEY (freelancer_id, skill_id),
    FOREIGN KEY (freelancer_id) REFERENCES freelancer(freelancer_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skill(skill_id)
);



INSERT INTO freelancer_skill (freelancer_id, skill_id, proficiency, years_experience) VALUES
(1, 7,  'EXPERT',       4),
(1, 3,  'INTERMEDIATE', 2),
(1, 8,  'INTERMEDIATE', 2),
(2, 5,  'EXPERT',       5),
(2, 6,  'EXPERT',       4),
(2, 9,  'INTERMEDIATE', 2),
(3, 1,  'EXPERT',       6),
(3, 2,  'INTERMEDIATE', 3),
(4, 9,  'EXPERT',       3),
(4, 10, 'EXPERT',       2),
(5, 11, 'EXPERT',       5),
(5, 12, 'INTERMEDIATE', 3),
(6, 3,  'EXPERT',       6),
(6, 4,  'EXPERT',       5),
(7, 1,  'EXPERT',       4),
(7, 2,  'EXPERT',       4),
(8, 8,  'EXPERT',       3),
(8, 7,  'INTERMEDIATE', 2),
(9, 10, 'EXPERT',       3),
(9, 9,  'EXPERT',       3),
(10, 11,'INTERMEDIATE', 3),
(10, 12,'EXPERT',       4);

SELECT f.full_name, s.skill_name, fs.proficiency
FROM freelancer_skill fs
JOIN freelancer f ON f.freelancer_id = fs.freelancer_id
JOIN skill s      ON s.skill_id = fs.skill_id
ORDER BY f.full_name;

CREATE TABLE freelancer_service (
    freelancer_id INT NOT NULL,
    service_id    INT NOT NULL,
    base_price    DECIMAL(10,2) NOT NULL CHECK (base_price >= 0),
    delivery_days SMALLINT NOT NULL,
    PRIMARY KEY (freelancer_id, service_id),
    FOREIGN KEY (freelancer_id) REFERENCES freelancer(freelancer_id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES ai_service(service_id)
);



INSERT INTO freelancer_service (freelancer_id, service_id, base_price, delivery_days) VALUES
(1, 6,  1500.00, 20),
(1, 7,  1800.00, 25),
(2, 4,  1200.00, 14),
(2, 5,   800.00, 10),
(3, 1,  1000.00, 15),
(3, 2,   900.00, 12),
(4, 9,  1400.00, 14),
(4, 8,  2000.00, 21),
(5, 10, 1100.00, 12),
(6, 3,  2200.00, 28),
(7, 1,   950.00, 14),
(8, 6,  1300.00, 18),
(9, 8,  2500.00, 21),
(10,10, 1000.00, 10),
(10, 2,   850.00, 10);


SELECT f.full_name, s.service_name, fsv.base_price, fsv.delivery_days
FROM freelancer_service fsv
JOIN freelancer f ON f.freelancer_id = fsv.freelancer_id
JOIN ai_service s ON s.service_id = fsv.service_id
ORDER BY s.service_name, fsv.base_price;

CREATE TABLE project (
    project_id     INT IDENTITY(1,1) PRIMARY KEY,
    client_id      INT NOT NULL,
    service_id     INT NULL,
    title          VARCHAR(150) NOT NULL,
    description    VARCHAR(1000) NOT NULL,
    budget_min     DECIMAL(12,2) NOT NULL CHECK (budget_min >= 0),
    budget_max     DECIMAL(12,2) NOT NULL,
    deadline       DATE NOT NULL,
    status         VARCHAR(12) NOT NULL DEFAULT 'OPEN'
                   CHECK (status IN ('OPEN','ASSIGNED','IN_PROGRESS','COMPLETED','CANCELLED','DISPUTED')),
    posted_date    DATE NOT NULL DEFAULT GETDATE(),
    completed_date DATE NULL,
    CONSTRAINT chk_budget CHECK (budget_max >= budget_min),
    FOREIGN KEY (client_id)  REFERENCES client(client_id),
    FOREIGN KEY (service_id) REFERENCES ai_service(service_id)
);

INSERT INTO project (client_id, service_id, title, description, budget_min, budget_max, deadline, status, posted_date, completed_date) VALUES
(1, 6,  'Shelf Stock Detection',      'Detect empty shelves from store CCTV footage',          1000, 2500, '2025-04-30', 'COMPLETED',   '2025-02-01', '2025-04-20'),
(2, 5,  'Patient Feedback Sentiment', 'Analyse patient survey comments for sentiment',          600, 1200, '2025-05-15', 'COMPLETED',   '2025-03-01', '2025-05-10'),
(3, 1,  'Crop Yield Prediction',      'Predict crop yield from weather and soil data',         900, 1800, '2025-06-01', 'COMPLETED',   '2025-03-10', '2025-05-28'),
(4, 6,  'Bus Passenger Counting',     'Count passengers entering buses using camera video',   1200, 2800, '2025-09-30', 'IN_PROGRESS', '2025-07-01', NULL),
(5, 2,  'Customer Churn Model',       'Find customers likely to cancel subscriptions',         800, 1600, '2025-09-15', 'IN_PROGRESS', '2025-07-10', NULL),
(6, 4,  'Student Support Chatbot',    'Chatbot that answers common student questions',        1000, 2000, '2025-10-20', 'ASSIGNED',    '2025-08-15', NULL),
(7, 9,  'Product Description Writer', 'Generate product descriptions for a food catalogue',    700, 1500, '2025-07-30', 'COMPLETED',   '2025-05-20', '2025-07-25'),
(8, 8,  'Game Support LLM Assistant', 'Connect a language model to the game help centre',     1500, 3000, '2025-08-31', 'COMPLETED',   '2025-06-01', '2025-08-22'),
(9, 4,  'Personal Finance Chatbot',   'Chatbot to answer budgeting questions',                 500, 1000, '2025-08-15', 'DISPUTED',    '2025-06-15', NULL),
(10,10, 'Delivery Forecast Dashboard','Dashboard forecasting delivery volumes per route',      800, 1500, '2025-08-10', 'COMPLETED',   '2025-06-20', '2025-08-05'),
(1, 3,  'Product Image Classifier',   'Classify product photos into categories',              1500, 3000, '2025-12-31', 'OPEN',        '2025-11-01', NULL),
(5, 8,  'Fraud Alert Assistant',      'LLM assistant that explains fraud alerts to staff',    2000, 4000, '2026-01-31', 'OPEN',        '2025-11-05', NULL);


SELECT status, COUNT(*) AS how_many
FROM project
GROUP BY status;

CREATE TABLE project_skill (
    project_id   INT NOT NULL,
    skill_id     INT NOT NULL,
    is_mandatory BIT NOT NULL DEFAULT 1,
    PRIMARY KEY (project_id, skill_id),
    FOREIGN KEY (project_id) REFERENCES project(project_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id)   REFERENCES skill(skill_id)
);



INSERT INTO project_skill (project_id, skill_id, is_mandatory) VALUES
(1, 7, 1),  (1, 8, 1),
(2, 5, 1),  (2, 6, 0),
(3, 1, 1),  (3, 2, 1),
(4, 8, 1),  (4, 7, 1),
(5, 1, 1),  (5, 2, 0),
(6, 5, 1),  (6, 9, 0),
(7, 9, 1),  (7, 10, 0),
(8, 10, 1), (8, 9, 1),
(9, 5, 1),  (9, 6, 0),
(10, 11, 1),(10, 12, 0),
(11, 3, 1), (11, 4, 0), (11, 7, 1),
(12, 10, 1),(12, 9, 1);


SELECT p.title, s.skill_name, ps.is_mandatory
FROM project_skill ps
JOIN project p ON p.project_id = ps.project_id
JOIN skill s   ON s.skill_id = ps.skill_id
WHERE p.title = 'Product Image Classifier';

CREATE TABLE project_requirement (
    requirement_id INT IDENTITY(1,1) PRIMARY KEY,
    project_id     INT NOT NULL,
    req_type       VARCHAR(12) NOT NULL
                   CHECK (req_type IN ('FUNCTIONAL','DELIVERABLE','DATA','PERFORMANCE','OTHER')),
    details        VARCHAR(500) NOT NULL,
    FOREIGN KEY (project_id) REFERENCES project(project_id) ON DELETE CASCADE
);



INSERT INTO project_requirement (project_id, req_type, details) VALUES
(1,  'DELIVERABLE', 'Trained detection model and REST API'),
(1,  'PERFORMANCE', 'Detection accuracy (mAP) of at least 0.85'),
(2,  'DELIVERABLE', 'Sentiment report with charts'),
(2,  'DATA',        'Use the 5,000 survey comments supplied by the client'),
(3,  'FUNCTIONAL',  'Predict yield per hectare for the next season'),
(3,  'PERFORMANCE', 'Prediction error below 10 percent'),
(4,  'FUNCTIONAL',  'Count passengers entering and leaving each bus'),
(4,  'DELIVERABLE', 'Deployable model with setup guide'),
(5,  'DATA',        'Use 24 months of customer history'),
(5,  'DELIVERABLE', 'Churn score for every customer in a CSV file'),
(6,  'FUNCTIONAL',  'Answer questions about courses, fees and timetables'),
(6,  'OTHER',       'Must support English and Arabic'),
(7,  'FUNCTIONAL',  'Generate descriptions of up to 80 words'),
(7,  'DELIVERABLE', 'Batch tool for 500 products at a time'),
(8,  'FUNCTIONAL',  'Answer player support questions from the help centre'),
(8,  'PERFORMANCE', 'Response time under 3 seconds'),
(9,  'FUNCTIONAL',  'Explain monthly budgeting in simple language'),
(9,  'OTHER',       'Must include a safety disclaimer'),
(10, 'DELIVERABLE', 'Interactive dashboard with route filters'),
(10, 'PERFORMANCE', 'Forecast accuracy of at least 90 percent'),
(11, 'DELIVERABLE', 'Trained classifier for 20 product categories'),
(11, 'PERFORMANCE', 'Accuracy of at least 92 percent'),
(12, 'FUNCTIONAL',  'Explain each fraud alert in plain language'),
(12, 'OTHER',       'No customer data may leave the client servers');

SELECT p.title, COUNT(*) AS requirement_count
FROM project_requirement r
JOIN project p ON p.project_id = r.project_id
GROUP BY p.title
ORDER BY p.title;

CREATE TABLE proposal (
    proposal_id    INT IDENTITY(1,1) PRIMARY KEY,
    project_id     INT NOT NULL,
    freelancer_id  INT NOT NULL,
    cover_letter   VARCHAR(1000) NOT NULL,
    bid_amount     DECIMAL(12,2) NOT NULL CHECK (bid_amount > 0),
    estimated_days SMALLINT NOT NULL,
    status         VARCHAR(12) NOT NULL DEFAULT 'SUBMITTED'
                   CHECK (status IN ('SUBMITTED','SHORTLISTED','ACCEPTED','REJECTED','WITHDRAWN')),
    submitted_at   DATETIME NOT NULL DEFAULT GETDATE(),
    UNIQUE (project_id, freelancer_id),
    FOREIGN KEY (project_id)   REFERENCES project(project_id),
    FOREIGN KEY (freelancer_id) REFERENCES freelancer(freelancer_id)
);



INSERT INTO proposal (project_id, freelancer_id, cover_letter, bid_amount, estimated_days, status, submitted_at) VALUES
(1,  1,  'I built retail detection systems before.',  2000, 30, 'ACCEPTED',    '2025-02-03'),
(1,  8,  'I can deliver a YOLO shelf detector.',      2200, 28, 'REJECTED',    '2025-02-04'),
(2,  2,  'Sentiment analysis is my specialty.',       1000, 20, 'ACCEPTED',    '2025-03-02'),
(2,  4,  'I can score comments with an LLM.',         1100, 18, 'WITHDRAWN',   '2025-03-03'),
(3,  3,  'I have predicted crop yields before.',      1500, 35, 'ACCEPTED',    '2025-03-12'),
(3,  7,  'XGBoost suits tabular crop data.',          1600, 30, 'REJECTED',    '2025-03-13'),
(4,  8,  'YOLO is ideal for counting people.',        2300, 40, 'ACCEPTED',    '2025-07-03'),
(4,  1,  'I can train a custom counter.',             2600, 45, 'REJECTED',    '2025-07-04'),
(5,  7,  'Churn modelling is my core work.',          1300, 25, 'ACCEPTED',    '2025-07-12'),
(5,  3,  'I will compare several models.',            1400, 28, 'REJECTED',    '2025-07-13'),
(6,  2,  'I build multilingual chatbots.',            1600, 45, 'ACCEPTED',    '2025-08-17'),
(6,  4,  'I can build an LLM chatbot.',               1800, 40, 'REJECTED',    '2025-08-18'),
(7,  4,  'Generative models suit product copy.',      1100, 25, 'ACCEPTED',    '2025-05-22'),
(7,  9,  'I can set up prompts and a batch tool.',    1200, 25, 'REJECTED',    '2025-05-23'),
(8,  9,  'I connect LLMs to support systems.',        2600, 50, 'ACCEPTED',    '2025-06-03'),
(8,  4,  'I can integrate an LLM in your centre.',    2800, 45, 'REJECTED',    '2025-06-04'),
(9,  2,  'Simple, safe chatbots are my strength.',     800, 30, 'ACCEPTED',    '2025-06-17'),
(10, 10, 'I have built many forecast dashboards.',    1200, 25, 'ACCEPTED',    '2025-06-22'),
(10, 5,  'Power BI dashboards are my strength.',      1250, 28, 'REJECTED',    '2025-06-23'),
(11, 6,  'Image classification is my research.',      2500, 35, 'SUBMITTED',   '2025-11-03'),
(11, 1,  'I can build the classifier and an API.',    2700, 30, 'SUBMITTED',   '2025-11-04'),
(12, 9,  'I design safe alert assistants.',           3500, 40, 'SUBMITTED',   '2025-11-06'),
(12, 4,  'I can build this with a private LLM.',      3200, 35, 'SHORTLISTED', '2025-11-07');


SELECT status, COUNT(*) AS how_many
FROM proposal
GROUP BY status
ORDER BY how_many DESC;

CREATE TABLE project_assignment (
    assignment_id INT IDENTITY(1,1) PRIMARY KEY,
    project_id    INT NOT NULL UNIQUE,
    proposal_id   INT NOT NULL UNIQUE,
    freelancer_id INT NOT NULL,
    agreed_amount DECIMAL(12,2) NOT NULL CHECK (agreed_amount > 0),
    start_date    DATE NOT NULL,
    end_date      DATE NULL,
    progress_pct  TINYINT NOT NULL DEFAULT 0 CHECK (progress_pct <= 100),
    status        VARCHAR(10) NOT NULL DEFAULT 'ACTIVE'
                  CHECK (status IN ('ACTIVE','COMPLETED','TERMINATED')),
    FOREIGN KEY (project_id)    REFERENCES project(project_id),
    FOREIGN KEY (proposal_id)   REFERENCES proposal(proposal_id),
    FOREIGN KEY (freelancer_id) REFERENCES freelancer(freelancer_id)
);


INSERT INTO project_assignment
    (project_id, proposal_id, freelancer_id, agreed_amount, start_date, end_date, progress_pct, status)
SELECT
    pr.project_id,
    pr.proposal_id,
    pr.freelancer_id,
    pr.bid_amount,
    CAST(pr.submitted_at AS DATE),
    COALESCE(p.completed_date, p.deadline),
    CASE p.status WHEN 'COMPLETED' THEN 100
                  WHEN 'IN_PROGRESS' THEN 55
                  WHEN 'DISPUTED' THEN 30
                  ELSE 0 END,
    CASE p.status WHEN 'COMPLETED' THEN 'COMPLETED' ELSE 'ACTIVE' END
FROM proposal pr
JOIN project p ON p.project_id = pr.project_id
WHERE pr.status = 'ACCEPTED';

SELECT p.title, f.full_name, a.agreed_amount, a.progress_pct, a.status
FROM project_assignment a
JOIN project p    ON p.project_id = a.project_id
JOIN freelancer f ON f.freelancer_id = a.freelancer_id
ORDER BY p.project_id;

CREATE TABLE payment (
    payment_id     INT IDENTITY(1,1) PRIMARY KEY,
    assignment_id  INT NOT NULL,
    amount         DECIMAL(12,2) NOT NULL CHECK (amount > 0),
    platform_fee   DECIMAL(12,2) NOT NULL DEFAULT 0,
    payment_method VARCHAR(13) NOT NULL
                   CHECK (payment_method IN ('CARD','BANK_TRANSFER','PAYPAL','WALLET')),
    payment_type   VARCHAR(9) NOT NULL DEFAULT 'MILESTONE'
                   CHECK (payment_type IN ('ADVANCE','MILESTONE','FINAL')),
    status         VARCHAR(9) NOT NULL DEFAULT 'PENDING'
                   CHECK (status IN ('PENDING','COMPLETED','FAILED','REFUNDED')),
    payment_date   DATETIME NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (assignment_id) REFERENCES project_assignment(assignment_id)
);


INSERT INTO payment (assignment_id, amount, platform_fee, payment_method, payment_type, status, payment_date)
SELECT a.assignment_id, v.amount, v.amount * 0.10, v.method, v.ptype, v.pstatus, v.pdate
FROM (VALUES
 (1,  500.00, 'CARD',          'ADVANCE',   'COMPLETED', '2025-02-05'),
 (1, 1500.00, 'CARD',          'FINAL',     'COMPLETED', '2025-04-20'),
 (2,  300.00, 'PAYPAL',        'ADVANCE',   'COMPLETED', '2025-03-04'),
 (2,  700.00, 'PAYPAL',        'FINAL',     'COMPLETED', '2025-05-10'),
 (3,  500.00, 'BANK_TRANSFER', 'ADVANCE',   'COMPLETED', '2025-03-14'),
 (3,  500.00, 'BANK_TRANSFER', 'MILESTONE', 'COMPLETED', '2025-04-20'),
 (3,  500.00, 'BANK_TRANSFER', 'FINAL',     'COMPLETED', '2025-05-28'),
 (4,  700.00, 'CARD',          'ADVANCE',   'COMPLETED', '2025-07-05'),
 (4,  800.00, 'CARD',          'MILESTONE', 'COMPLETED', '2025-08-15'),
 (5,  400.00, 'WALLET',        'ADVANCE',   'COMPLETED', '2025-07-14'),
 (5,  400.00, 'WALLET',        'MILESTONE', 'PENDING',   '2025-08-30'),
 (6,  400.00, 'CARD',          'ADVANCE',   'COMPLETED', '2025-08-19'),
 (7,  300.00, 'PAYPAL',        'ADVANCE',   'COMPLETED', '2025-05-24'),
 (7,  800.00, 'PAYPAL',        'FINAL',     'COMPLETED', '2025-07-25'),
 (8,  800.00, 'BANK_TRANSFER', 'ADVANCE',   'COMPLETED', '2025-06-05'),
 (8,  900.00, 'BANK_TRANSFER', 'MILESTONE', 'COMPLETED', '2025-07-15'),
 (8,  900.00, 'BANK_TRANSFER', 'FINAL',     'COMPLETED', '2025-08-22'),
 (9,  250.00, 'CARD',          'ADVANCE',   'COMPLETED', '2025-06-19'),
 (9,  250.00, 'CARD',          'MILESTONE', 'FAILED',    '2025-07-20'),
 (10, 400.00, 'WALLET',        'ADVANCE',   'COMPLETED', '2025-06-24'),
 (10, 800.00, 'WALLET',        'FINAL',     'COMPLETED', '2025-08-05')
) AS v(project_id, amount, method, ptype, pstatus, pdate)
JOIN project_assignment a ON a.project_id = v.project_id;

SELECT p.title, SUM(py.amount) AS total_paid
FROM payment py
JOIN project_assignment a ON a.assignment_id = py.assignment_id
JOIN project p            ON p.project_id = a.project_id
WHERE py.status = 'COMPLETED'
GROUP BY p.title
ORDER BY total_paid DESC;

CREATE TABLE review (
    review_id     INT IDENTITY(1,1) PRIMARY KEY,
    project_id    INT NOT NULL,
    client_id     INT NOT NULL,
    freelancer_id INT NOT NULL,
    reviewer_type VARCHAR(10) NOT NULL CHECK (reviewer_type IN ('CLIENT','FREELANCER')),
    rating        TINYINT NOT NULL,
    comment       VARCHAR(500) NULL,
    review_date   DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5),
    UNIQUE (project_id, reviewer_type),
    FOREIGN KEY (project_id)    REFERENCES project(project_id),
    FOREIGN KEY (client_id)     REFERENCES client(client_id),
    FOREIGN KEY (freelancer_id) REFERENCES freelancer(freelancer_id)
);

INSERT INTO review (project_id, client_id, freelancer_id, reviewer_type, rating, comment, review_date)
SELECT p.project_id, p.client_id, a.freelancer_id, v.rtype, v.rating, v.cmt, v.rdate
FROM (VALUES
 (1,  'CLIENT',     5, 'Excellent work and accurate detection',  '2025-04-22'),
 (1,  'FREELANCER', 4, 'Clear requirements and quick replies',   '2025-04-23'),
 (2,  'CLIENT',     4, 'Good report, delivered on time',         '2025-05-12'),
 (2,  'FREELANCER', 5, 'Very friendly and well organised client','2025-05-13'),
 (3,  'CLIENT',     5, 'Accurate predictions, great communication','2025-05-30'),
 (3,  'FREELANCER', 4, 'Data was ready and feedback was fast',   '2025-05-31'),
 (7,  'CLIENT',     4, 'Good descriptions, needed small edits',  '2025-07-27'),
 (7,  'FREELANCER', 4, 'Smooth project from start to end',       '2025-07-28'),
 (8,  'CLIENT',     5, 'Fast and reliable assistant',            '2025-08-24'),
 (8,  'FREELANCER', 5, 'Professional client and prompt payments','2025-08-25'),
 (10, 'CLIENT',     3, 'Dashboard worked but was a little late', '2025-08-07'),
 (10, 'FREELANCER', 4, 'Requirements changed once, otherwise fine','2025-08-08')
) AS v(project_id, rtype, rating, cmt, rdate)
JOIN project p            ON p.project_id = v.project_id
JOIN project_assignment a ON a.project_id = p.project_id;

SELECT p.title, r.reviewer_type, r.rating
FROM review r
JOIN project p ON p.project_id = r.project_id
WHERE r.reviewer_type = 'CLIENT'
ORDER BY p.project_id;

CREATE TABLE complaint (
    complaint_id INT IDENTITY(1,1) PRIMARY KEY,
    project_id   INT NOT NULL,
    raised_by    VARCHAR(10) NOT NULL CHECK (raised_by IN ('CLIENT','FREELANCER')),
    description  VARCHAR(1000) NOT NULL,
    status       VARCHAR(12) NOT NULL DEFAULT 'OPEN'
                 CHECK (status IN ('OPEN','UNDER_REVIEW','RESOLVED','REJECTED')),
    handled_by   INT NULL,
    resolution   VARCHAR(1000) NULL,
    created_at   DATETIME NOT NULL DEFAULT GETDATE(),
    resolved_at  DATETIME NULL,
    FOREIGN KEY (project_id) REFERENCES project(project_id),
    FOREIGN KEY (handled_by) REFERENCES admin_staff(admin_id)
);



INSERT INTO complaint (project_id, raised_by, description, status, handled_by, resolution, created_at, resolved_at) VALUES
(9,  'CLIENT',     'Chatbot gave wrong budgeting advice',           'UNDER_REVIEW', 1,    NULL,                                              '2025-07-25', NULL),
(9,  'FREELANCER', 'Client changed requirements after delivery',    'OPEN',         NULL, NULL,                                              '2025-07-26', NULL),
(4,  'CLIENT',     'Progress updates are infrequent',               'OPEN',         NULL, NULL,                                              '2025-08-20', NULL),
(1,  'FREELANCER', 'Final payment was delayed by two days',         'RESOLVED',     3,    'Payment released and client reminded',            '2025-04-21', '2025-04-23'),
(2,  'CLIENT',     'Report was missing two charts',                 'RESOLVED',     4,    'Freelancer added the missing charts',             '2025-05-11', '2025-05-14'),
(3,  'FREELANCER', 'Client asked for extra features without extra pay', 'REJECTED', 1,    'Extra features were within the agreed scope',     '2025-05-20', '2025-05-24'),
(5,  'FREELANCER', 'Milestone payment is still pending',            'UNDER_REVIEW', 6,    NULL,                                              '2025-09-01', NULL),
(7,  'CLIENT',     'Descriptions needed many edits',                'RESOLVED',     7,    'Freelancer revised all descriptions',             '2025-07-26', '2025-07-29'),
(8,  'CLIENT',     'Response time slower than agreed',              'REJECTED',     9,    'Measured response time met the 3 second target',  '2025-08-23', '2025-08-26'),
(10, 'CLIENT',     'Dashboard was delivered after the deadline',    'RESOLVED',     10,   'Freelancer gave a 5 percent discount',            '2025-08-06', '2025-08-09');

SELECT status, COUNT(*) AS how_many
FROM complaint
GROUP BY status;

CREATE FUNCTION dbo.fn_freelancer_avg_rating (@freelancer_id INT)
RETURNS DECIMAL(3,2)
AS
BEGIN
    DECLARE @result DECIMAL(3,2);

    SELECT @result = ISNULL(AVG(CAST(rating AS DECIMAL(3,2))), 0)
    FROM review
    WHERE freelancer_id = @freelancer_id
      AND reviewer_type = 'CLIENT';

    RETURN @result;
END;


SELECT full_name,
       dbo.fn_freelancer_avg_rating(freelancer_id) AS avg_rating
FROM freelancer;
