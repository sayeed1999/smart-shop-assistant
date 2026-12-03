// Package seed fills the products table for local runs.
package seed

import (
	"context"
	"database/sql"
	"fmt"

	"github.com/google/uuid"
)

type product struct {
	name     string
	quantity any // int or nil
}

var demoProducts = []product{
	{"Basmati Rice 5kg", 0},
	{"Sunflower Oil 1L", 0},
	{"Sugar 1kg", 5},
	{"Red Lentils 1kg", 7},
	{"Whole Milk 1L", 9},
	{"Black Tea 250g", 10},
	{"Salt 1kg", 11},
	{"Wheat Flour 2kg", 30},
	{"Eggs (tray of 30)", 48},
	{"Green Chilli Powder 200g", nil},
}

// Run seeds by mode: demo | reference | off. Only demo inserts rows, and only
// when products is empty, so a second run adds nothing.
func Run(ctx context.Context, db *sql.DB, mode string) error {
	switch mode {
	case "reference", "off":
		return nil
	case "demo":
	default:
		return fmt.Errorf("unknown seed mode %q", mode)
	}

	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	var n int
	if err := tx.QueryRowContext(ctx, `SELECT COUNT(*) FROM products`).Scan(&n); err != nil {
		return err
	}
	if n > 0 {
		return nil
	}
	for _, p := range demoProducts {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		if _, err := tx.ExecContext(ctx,
			`INSERT INTO products (id, name, quantity) VALUES (?, ?, ?)`,
			id.String(), p.name, p.quantity); err != nil {
			return fmt.Errorf("seed %q: %w", p.name, err)
		}
	}
	return tx.Commit()
}
