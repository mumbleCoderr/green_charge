CREATE TABLE chargers (
    charger_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(128) NOT NULL,
    code VARCHAR(32) NOT NULL UNIQUE,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(128) NOT NULL,
    latitude decimal(9,6) NOT NULL,
    longitude decimal(9,6) NOT NULL

    CONSTRAINT chk_charger_latitude
        CHECK (latitude BETWEEN -90 AND 90),

    CONSTRAINT chk_charger_longitude
        CHECK (longitude BETWEEN -180 AND 180)
);