USE AIFreelance;

CREATE FUNCTION dbo.fn_project_total_paid (@project_id INT)
RETURNS DECIMAL(12,2)
AS
BEGIN
    DECLARE @total DECIMAL(12,2);

    SELECT @total = ISNULL(SUM(py.amount), 0)
    FROM payment py
    JOIN project_assignment a ON a.assignment_id = py.assignment_id
    WHERE a.project_id = @project_id
      AND py.status = 'COMPLETED';

    RETURN @total;
END;

SELECT title, budget_max,
       dbo.fn_project_total_paid(project_id) AS paid_so_far
FROM project
ORDER BY project_id;

CREATE VIEW vw_project_payment_summary AS
SELECT p.project_id,
       p.title,
       c.org_name        AS client,
       f.full_name       AS freelancer,
       a.agreed_amount,
       dbo.fn_project_total_paid(p.project_id) AS total_paid,
       a.agreed_amount - dbo.fn_project_total_paid(p.project_id) AS outstanding,
       p.status
FROM project p
JOIN client c                    ON c.client_id = p.client_id
LEFT JOIN project_assignment a   ON a.project_id = p.project_id
LEFT JOIN freelancer f           ON f.freelancer_id = a.freelancer_id;

SELECT * FROM vw_project_payment_summary
ORDER BY project_id;

CREATE VIEW vw_freelancer_summary AS
SELECT f.freelancer_id,
       f.full_name,
       f.country,
       (SELECT COUNT(*)
        FROM freelancer_skill fs
        WHERE fs.freelancer_id = f.freelancer_id) AS skill_count,
       (SELECT COUNT(*)
        FROM project_assignment a
        WHERE a.freelancer_id = f.freelancer_id
          AND a.status = 'COMPLETED') AS projects_completed,
       ISNULL((SELECT SUM(py.amount)
               FROM payment py
               JOIN project_assignment a ON a.assignment_id = py.assignment_id
               WHERE a.freelancer_id = f.freelancer_id
                 AND py.status = 'COMPLETED'), 0) AS total_earned,
       dbo.fn_freelancer_avg_rating(f.freelancer_id) AS avg_rating
FROM freelancer f;
SELECT * FROM vw_freelancer_summary
ORDER BY total_earned DESC;

CREATE PROCEDURE dbo.sp_recommend_freelancers
    @project_id INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 10
           f.freelancer_id,
           f.full_name,
           f.hourly_rate,
           dbo.fn_freelancer_avg_rating(f.freelancer_id) AS avg_rating,
           COUNT(ps.skill_id) AS matched_skills
    FROM freelancer f
    JOIN freelancer_skill fs ON fs.freelancer_id = f.freelancer_id
    JOIN project_skill ps    ON ps.skill_id = fs.skill_id
                            AND ps.project_id = @project_id
    WHERE f.account_status = 'ACTIVE'
    GROUP BY f.freelancer_id, f.full_name, f.hourly_rate
    ORDER BY matched_skills DESC, avg_rating DESC;
END;
CREATE PROCEDURE dbo.sp_revenue_report
    @from_date DATE,
    @to_date   DATE
AS
BEGIN
    SET NOCOUNT ON;

    SELECT FORMAT(payment_date, 'yyyy-MM') AS pay_month,
           COUNT(*)          AS payment_count,
           SUM(amount)       AS gross_payments,
           SUM(platform_fee) AS platform_revenue
    FROM payment
    WHERE status = 'COMPLETED'
      AND payment_date >= @from_date
      AND payment_date <  DATEADD(DAY, 1, @to_date)
    GROUP BY FORMAT(payment_date, 'yyyy-MM')
    ORDER BY pay_month;
END;
EXEC dbo.sp_revenue_report @from_date = '2025-01-01', @to_date = '2025-12-31';

CREATE TRIGGER trg_payment_limit
ON payment
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM project_assignment a
        WHERE a.assignment_id IN (SELECT assignment_id FROM inserted)
          AND (SELECT SUM(py.amount)
               FROM payment py
               WHERE py.assignment_id = a.assignment_id
                 AND py.status IN ('PENDING','COMPLETED')) > a.agreed_amount
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50001, 'Total payments would exceed the agreed amount.', 1;
    END
END;

INSERT INTO payment (assignment_id, amount, payment_method, payment_type, status)
SELECT assignment_id, 100, 'CARD', 'MILESTONE', 'COMPLETED'
FROM project_assignment
WHERE project_id = 1;

SELECT COUNT(*) AS payment_rows FROM payment;

SELECT COUNT(*) AS payment_rows FROM payment;

CREATE TRIGGER trg_review_update_rating
ON review
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    -- a client reviewed a freelancer: update the freelancer's average
    UPDATE f
    SET avg_rating = dbo.fn_freelancer_avg_rating(f.freelancer_id)
    FROM freelancer f
    WHERE f.freelancer_id IN (SELECT freelancer_id FROM inserted
                              WHERE reviewer_type = 'CLIENT');

    -- a freelancer reviewed a client: update the client's average
    UPDATE c
    SET avg_rating = (SELECT ISNULL(AVG(CAST(r.rating AS DECIMAL(3,2))), 0)
                      FROM review r
                      WHERE r.client_id = c.client_id
                        AND r.reviewer_type = 'FREELANCER')
    FROM client c
    WHERE c.client_id IN (SELECT client_id FROM inserted
                          WHERE reviewer_type = 'FREELANCER');
END;

UPDATE freelancer
SET avg_rating = dbo.fn_freelancer_avg_rating(freelancer_id);

UPDATE client
SET avg_rating = (SELECT ISNULL(AVG(CAST(r.rating AS DECIMAL(3,2))), 0)
                  FROM review r
                  WHERE r.client_id = client.client_id
                    AND r.reviewer_type = 'FREELANCER');

SELECT full_name, avg_rating FROM freelancer ORDER BY freelancer_id;

BEGIN TRANSACTION;

INSERT INTO review (project_id, client_id, freelancer_id, reviewer_type, rating, comment)
SELECT p.project_id, p.client_id, a.freelancer_id, 'CLIENT', 5, 'Rehearsal review'
FROM project p
JOIN project_assignment a ON a.project_id = p.project_id
WHERE p.project_id = 4;

SELECT full_name, avg_rating AS during_rehearsal
FROM freelancer WHERE full_name = 'Tom Nguyen';

ROLLBACK TRANSACTION;

SELECT full_name, avg_rating AS after_rollback
FROM freelancer WHERE full_name = 'Tom Nguyen';

CREATE TRIGGER trg_assignment_sync_project
ON project_assignment
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM deleted)
    BEGIN
        -- a brand new assignment
        UPDATE p
        SET status = 'ASSIGNED'
        FROM project p
        JOIN inserted i ON i.project_id = p.project_id
        WHERE p.status = 'OPEN';
    END
    ELSE
    BEGIN
        -- an existing assignment was changed
        UPDATE p
        SET status = 'COMPLETED',
            completed_date = CAST(GETDATE() AS DATE)
        FROM project p
        JOIN inserted i ON i.project_id = p.project_id
        JOIN deleted d  ON d.assignment_id = i.assignment_id
        WHERE i.status = 'COMPLETED' AND d.status <> 'COMPLETED';

        UPDATE p
        SET status = 'CANCELLED'
        FROM project p
        JOIN inserted i ON i.project_id = p.project_id
        JOIN deleted d  ON d.assignment_id = i.assignment_id
        WHERE i.status = 'TERMINATED' AND d.status <> 'TERMINATED';

        UPDATE p
        SET status = 'IN_PROGRESS'
        FROM project p
        JOIN inserted i ON i.project_id = p.project_id
        WHERE i.progress_pct > 0
          AND i.status = 'ACTIVE'
          AND p.status = 'ASSIGNED';
    END
END;

BEGIN TRANSACTION;

INSERT INTO project_assignment (project_id, proposal_id, freelancer_id, agreed_amount, start_date)
SELECT project_id, proposal_id, freelancer_id, bid_amount, CAST(GETDATE() AS DATE)
FROM proposal
WHERE project_id = 11 AND freelancer_id = 6;

SELECT title, status AS during_rehearsal
FROM project WHERE project_id = 11;

ROLLBACK TRANSACTION;

SELECT title, status AS after_rollback
FROM project WHERE project_id = 11;




SELECT
  (SELECT COUNT(*) FROM sys.tables)                      AS tables_count,
  (SELECT COUNT(*) FROM sys.views)                       AS views_count,
  (SELECT COUNT(*) FROM sys.procedures)                  AS procedures_count,
  (SELECT COUNT(*) FROM sys.objects WHERE type = 'FN')   AS functions_count,
  (SELECT COUNT(*) FROM sys.triggers)                    AS triggers_count;
