package inventory

import (
	"context"
	"database/sql"
	"fmt"

	"smart-shop/api/gen"
)

// Service runs the fixed SELECT lookups. It never writes.
type Service struct {
	q         *gen.Queries
	threshold int
}

// New builds the service. threshold is the low-stock level (LOW_STOCK_THRESHOLD).
func New(db *sql.DB, threshold int) *Service {
	return &Service{q: gen.New(db), threshold: threshold}
}

// Threshold returns the low-stock level.
func (s *Service) Threshold() int { return s.threshold }

// OutOfStock returns products with quantity 0, ordered by name.
func (s *Service) OutOfStock(ctx context.Context) ([]Product, error) {
	rows, err := s.q.ListOutOfStock(ctx)
	if err != nil {
		return nil, fmt.Errorf("list out of stock: %w", err)
	}
	out := make([]Product, 0, len(rows))
	for _, r := range rows {
		if r.Quantity.Valid {
			out = append(out, Product{Name: r.Name, Quantity: int(r.Quantity.Int64)})
		}
	}
	return out, nil
}

// InStock returns products with quantity above 0, ordered by name.
func (s *Service) InStock(ctx context.Context) ([]Product, error) {
	rows, err := s.q.ListInStock(ctx)
	if err != nil {
		return nil, fmt.Errorf("list in stock: %w", err)
	}
	out := make([]Product, 0, len(rows))
	for _, r := range rows {
		if r.Quantity.Valid {
			out = append(out, Product{Name: r.Name, Quantity: int(r.Quantity.Int64)})
		}
	}
	return out, nil
}

// LowStock returns products with 0 < quantity <= threshold, ordered by name.
func (s *Service) LowStock(ctx context.Context) ([]Product, error) {
	rows, err := s.q.ListLowStock(ctx, sql.NullInt64{Int64: int64(s.threshold), Valid: true})
	if err != nil {
		return nil, fmt.Errorf("list low stock: %w", err)
	}
	out := make([]Product, 0, len(rows))
	for _, r := range rows {
		if r.Quantity.Valid {
			out = append(out, Product{Name: r.Name, Quantity: int(r.Quantity.Int64)})
		}
	}
	return out, nil
}

// Count returns the number of products, including rows with NULL quantity.
func (s *Service) Count(ctx context.Context) (int, error) {
	n, err := s.q.CountProducts(ctx)
	if err != nil {
		return 0, fmt.Errorf("count products: %w", err)
	}
	return int(n), nil
}
