DO $migration$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'tenants'
      AND column_name = 'is_sandbox' AND data_type = 'boolean'
  ) THEN
    ALTER TABLE tenants ALTER COLUMN is_sandbox DROP DEFAULT;
    ALTER TABLE tenants ALTER COLUMN is_sandbox TYPE INTEGER USING CASE WHEN is_sandbox THEN 1 ELSE 0 END;
    ALTER TABLE tenants ALTER COLUMN is_sandbox SET DEFAULT 0;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'products'
      AND column_name = 'is_active' AND data_type = 'boolean'
  ) THEN
    ALTER TABLE products ALTER COLUMN is_active DROP DEFAULT;
    ALTER TABLE products ALTER COLUMN is_active TYPE INTEGER USING CASE WHEN is_active THEN 1 ELSE 0 END;
    ALTER TABLE products ALTER COLUMN is_active SET DEFAULT 1;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'department_kpis'
      AND column_name = 'lower_is_better' AND data_type = 'boolean'
  ) THEN
    ALTER TABLE department_kpis ALTER COLUMN lower_is_better DROP DEFAULT;
    ALTER TABLE department_kpis ALTER COLUMN lower_is_better TYPE INTEGER USING CASE WHEN lower_is_better THEN 1 ELSE 0 END;
    ALTER TABLE department_kpis ALTER COLUMN lower_is_better SET DEFAULT 0;
  END IF;
END;
$migration$;
