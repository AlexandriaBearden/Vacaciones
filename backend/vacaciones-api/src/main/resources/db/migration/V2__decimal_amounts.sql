-- Stop before changing any table if conversion would discard fractional cents.
CREATE TEMPORARY TABLE amount_guard (valid_amount INT NOT NULL CHECK (valid_amount = 1));
INSERT INTO amount_guard
SELECT 0 FROM (
    SELECT estimated_budget AS amount FROM trip
    UNION ALL SELECT actual_cost FROM trip
    UNION ALL SELECT cost FROM booking
) amounts
WHERE amount < 0 OR amount >= 10000000000000 OR amount <> ROUND(amount, 2)
LIMIT 1;
DROP TEMPORARY TABLE amount_guard;

ALTER TABLE trip
    MODIFY estimated_budget DECIMAL(15,2),
    MODIFY actual_cost DECIMAL(15,2),
    ADD CHECK (estimated_budget >= 0),
    ADD CHECK (actual_cost >= 0);
ALTER TABLE booking MODIFY cost DECIMAL(15,2), ADD CHECK (cost >= 0);
