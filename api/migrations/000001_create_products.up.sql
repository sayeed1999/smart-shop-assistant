CREATE TABLE products (
    id         TEXT PRIMARY KEY,
    name       TEXT NOT NULL
               CONSTRAINT products_name_length_check CHECK (length(name) BETWEEN 1 AND 120),
    quantity   INTEGER
               CONSTRAINT products_quantity_check CHECK (quantity IS NULL OR quantity >= 0),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE UNIQUE INDEX products_name_key ON products (name COLLATE NOCASE);
CREATE INDEX products_quantity_idx ON products (quantity);
