package ai

import (
	"context"

	"smart-shop/api/inventory"
)

// Product is one stock row returned by the inventory lookups.
type Product = inventory.Product

// Inventory is the read-only lookup set the tools run. inventory.Service implements it.
type Inventory interface {
	OutOfStock(ctx context.Context) ([]Product, error)
	InStock(ctx context.Context) ([]Product, error)
	LowStock(ctx context.Context) ([]Product, error)
	Count(ctx context.Context) (int, error)
	Threshold() int
}

// Tool names from contracts/ai.md.
const (
	toolOutOfStock = "get_out_of_stock_products"
	toolInStock    = "get_in_stock_products"
	toolLowStock   = "get_low_stock_products"
)

func tools() []Tool {
	none := map[string]any{"type": "object", "properties": map[string]any{}}
	return []Tool{
		{Name: toolOutOfStock, Description: "Products whose quantity is exactly 0", Parameters: none},
		{Name: toolInStock, Description: "Products whose quantity is above 0, with quantities", Parameters: none},
		{
			Name:        toolLowStock,
			Description: "Products with quantity above 0 and at or below the low-stock level",
			Parameters: map[string]any{
				"type": "object",
				"properties": map[string]any{
					"asks_prediction": map[string]any{
						"type":        "boolean",
						"description": "true when the user asks when a product will run out",
						"default":     false,
					},
				},
			},
		},
	}
}
