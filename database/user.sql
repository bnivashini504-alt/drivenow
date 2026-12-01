-- =========================================
-- DRIVENOW CUSTOMER AUTHENTICATION TABLE
-- =========================================

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,

    full_name VARCHAR(120) NOT NULL,

    email VARCHAR(255) NOT NULL,

    phone VARCHAR(10) NOT NULL,

    password_hash TEXT NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'customer'
        CHECK (role IN ('customer', 'admin')),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT users_phone_format
        CHECK (phone ~ '^[0-9]{10}$')
);

-- Email must be unique, ignoring uppercase/lowercase.
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique
ON users (LOWER(email));

-- Phone number must be unique.
CREATE UNIQUE INDEX IF NOT EXISTS users_phone_unique
ON users (phone);