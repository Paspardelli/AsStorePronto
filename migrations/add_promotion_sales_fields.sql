-- Migration: Add promotion and sales fields to products table
-- Adds fields for promotions and sales tracking

ALTER TABLE products
ADD COLUMN IF NOT EXISTS is_promotion BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS original_price DECIMAL(10, 2),
ADD COLUMN IF NOT EXISTS sales_count INTEGER DEFAULT 0;

-- Update existing products to have sales_count = 0 if null
UPDATE products SET sales_count = 0 WHERE sales_count IS NULL;

-- Add index for sales_count for performance
CREATE INDEX IF NOT EXISTS idx_products_sales_count ON products(sales_count DESC);