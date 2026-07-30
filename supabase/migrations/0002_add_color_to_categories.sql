-- ============================================================
-- Add color column to categories (if missing)
-- Run this ONLY if 0002_products_inventory.sql was partially executed
-- ============================================================

-- Step 1: Add color column to categories (if it doesn't exist)
ALTER TABLE categories
ADD COLUMN IF NOT EXISTS color text;

-- Step 2: Verify column exists
-- (Just for safety - you'll see this in the results)
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'categories'
ORDER BY ordinal_position;
