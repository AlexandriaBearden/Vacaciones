CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE, password VARCHAR(255) NOT NULL,
    first_name VARCHAR(255), home_city VARCHAR(255), home_state VARCHAR(255),
    preferred_currency VARCHAR(255), preferred_temperature_unit VARCHAR(255), travel_style VARCHAR(255)
);

CREATE TABLE trip (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT, title VARCHAR(255), destination VARCHAR(255),
    start_date DATE, end_date DATE, status VARCHAR(255),
    estimated_budget DOUBLE, actual_cost DOUBLE, notes VARCHAR(2000),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE activity (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id BIGINT, name VARCHAR(255), activity_date VARCHAR(255),
    location VARCHAR(255), notes VARCHAR(255),
    FOREIGN KEY (trip_id) REFERENCES trip(id)
);

CREATE TABLE booking (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id BIGINT, type VARCHAR(255), provider VARCHAR(255),
    booking_date VARCHAR(255), confirmation_number VARCHAR(255), cost DOUBLE,
    reference VARCHAR(255), origin VARCHAR(255), destination VARCHAR(255),
    end_date VARCHAR(255), start_time VARCHAR(255), end_time VARCHAR(255),
    quantity INT, status VARCHAR(255), currency VARCHAR(255),
    booking_link VARCHAR(2048), notes VARCHAR(255),
    FOREIGN KEY (trip_id) REFERENCES trip(id)
);
