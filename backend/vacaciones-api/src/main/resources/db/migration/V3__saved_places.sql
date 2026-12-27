CREATE TABLE saved_place (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id BIGINT NOT NULL,
    activity_id BIGINT UNIQUE,
    name VARCHAR(120) NOT NULL,
    location VARCHAR(200) NOT NULL,
    category VARCHAR(30) NOT NULL,
    notes VARCHAR(255) NOT NULL,
    FOREIGN KEY (trip_id) REFERENCES trip(id) ON DELETE CASCADE,
    FOREIGN KEY (activity_id) REFERENCES activity(id) ON DELETE SET NULL
);
