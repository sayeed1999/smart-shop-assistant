package inventory

import (
	"context"
	"database/sql"
	"os"
	"testing"

	_ "modernc.org/sqlite"
)

func TestInStockOrderCaseInsensitive(t *testing.T) {
	db, err := sql.Open("sqlite", "file::memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = db.Close() }()
	db.SetMaxOpenConns(1)
	up, err := os.ReadFile("../migrations/000001_create_products.up.sql")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(string(up)); err != nil {
		t.Fatal(err)
	}
	for i, n := range []string{"cherry", "Banana", "apple"} {
		if _, err := db.Exec(`INSERT INTO products (id, name, quantity) VALUES (?, ?, ?)`, n, n, i+1); err != nil {
			t.Fatal(err)
		}
	}
	got, err := New(db, 10).InStock(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 3 || got[0].Name != "apple" || got[1].Name != "Banana" || got[2].Name != "cherry" {
		t.Errorf("order: %+v", got)
	}
	low, _ := New(db, 10).LowStock(context.Background())
	if len(low) != 3 || low[0].Name != "apple" || low[1].Name != "Banana" {
		t.Errorf("low order: %+v", low)
	}
}
