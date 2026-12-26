CREATE TABLE IF NOT EXISTS users (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(10)  NOT NULL CHECK (role IN ('ADMIN', 'USER')),
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS work_entries (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT       NOT NULL REFERENCES users(id),
    work_date   DATE         NOT NULL,
    title       VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
    id   BIGSERIAL PRIMARY KEY,
    type VARCHAR(7)  NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    name VARCHAR(50) NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS categories_type_name ON categories (type, lower(name));

CREATE TABLE IF NOT EXISTS transactions (
    id          BIGSERIAL PRIMARY KEY,
    category_id BIGINT        NOT NULL REFERENCES categories(id),
    amount      NUMERIC(10,2) NOT NULL CHECK (amount > 0),
    txn_date    DATE          NOT NULL,
    note        VARCHAR(255),
    created_by  BIGINT        NOT NULL REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS bills (
    id            BIGSERIAL PRIMARY KEY,
    bill_no       VARCHAR(30)   NOT NULL UNIQUE,
    bill_date     DATE          NOT NULL,
    client_name   VARCHAR(150)  NOT NULL,
    description   VARCHAR(500)  NOT NULL,
    details_title VARCHAR(100),
    total         NUMERIC(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS bill_items (
    bill_id  BIGINT        NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
    position INT           NOT NULL,
    name     VARCHAR(100)  NOT NULL,
    amount   NUMERIC(10,2) NOT NULL,
    PRIMARY KEY (bill_id, position)
);

CREATE SEQUENCE IF NOT EXISTS bill_no_seq;