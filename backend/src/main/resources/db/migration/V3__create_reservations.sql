CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE reservations (
    reservation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(user_id),
    charger_id UUID NOT NULL REFERENCES chargers(charger_id),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT chk_reservation_status
        CHECK (status IN ('ACTIVE', 'CANCELLED')),

    CONSTRAINT chk_reservation_time_order
        CHECK (ends_at > starts_at),

    CONSTRAINT chk_reservation_duration
        CHECK (ends_at - starts_at BETWEEN INTERVAL '1 hour' AND INTERVAL '6 hours'),

    CONSTRAINT no_overlapping_active_reservations
        EXCLUDE USING gist (
            charger_id WITH =,
            tstzrange(starts_at, ends_at, '[)') WITH &&
        ) WHERE (status = 'ACTIVE')
);

CREATE INDEX idx_reservations_user_id ON reservations (user_id);