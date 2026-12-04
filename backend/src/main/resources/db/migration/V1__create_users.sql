CREATE TABLE users (
    user_id        UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name     VARCHAR(128)  NOT NULL,
    last_name      VARCHAR(128)  NOT NULL,
    email          VARCHAR(128)  NOT NULL UNIQUE,
    password_hash  VARCHAR(255)  NOT NULL,
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT now()
);