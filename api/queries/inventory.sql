-- name: ListOutOfStock :many
SELECT name, quantity FROM products
WHERE quantity = 0
ORDER BY name COLLATE NOCASE, name;

-- name: ListInStock :many
SELECT name, quantity FROM products
WHERE quantity > 0
ORDER BY name COLLATE NOCASE, name;

-- name: ListLowStock :many
SELECT name, quantity FROM products
WHERE quantity > 0 AND quantity <= sqlc.arg(threshold)
ORDER BY name COLLATE NOCASE, name;

-- name: CountProducts :one
SELECT COUNT(*) FROM products;
