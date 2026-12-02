// Package inventory holds the read-only stock lookups.
package inventory

// Product is one stock row with a known quantity.
type Product struct {
	Name     string `json:"name"`
	Quantity int    `json:"quantity"`
}
