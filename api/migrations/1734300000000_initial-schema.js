exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE organizations (
      id BIGSERIAL PRIMARY KEY, name VARCHAR(255) NOT NULL, comment TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ
    );
    CREATE TABLE departments (
      id BIGSERIAL PRIMARY KEY, organization_id BIGINT NOT NULL REFERENCES organizations(id),
      parent_id BIGINT REFERENCES departments(id), name VARCHAR(255) NOT NULL, comment TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ
    );
    CREATE TABLE positions (
      id BIGSERIAL PRIMARY KEY, name VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ
    );
    CREATE TABLE employees (
      id BIGSERIAL PRIMARY KEY, last_name VARCHAR(100) NOT NULL, first_name VARCHAR(100) NOT NULL,
      middle_name VARCHAR(100), birth_date DATE NOT NULL, passport_series VARCHAR(4) NOT NULL,
      passport_number VARCHAR(6) NOT NULL, passport_issued_date DATE, passport_division_code VARCHAR(7),
      passport_issued_by TEXT, address_region VARCHAR(255), address_locality VARCHAR(255),
      address_street VARCHAR(255), address_house VARCHAR(30), address_building VARCHAR(30), address_apartment VARCHAR(30),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ
    );
    CREATE TABLE files (
      id BIGSERIAL PRIMARY KEY, employee_id BIGINT NOT NULL REFERENCES employees(id),
      name VARCHAR(255) NOT NULL, file_path TEXT NOT NULL, mime_type VARCHAR(255), file_size BIGINT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ
    );
    CREATE TABLE users (
      id BIGSERIAL PRIMARY KEY, last_name VARCHAR(100) NOT NULL, first_name VARCHAR(100) NOT NULL,
      middle_name VARCHAR(100), login VARCHAR(100) NOT NULL UNIQUE, password_hash TEXT NOT NULL,
      role VARCHAR(30) NOT NULL CHECK (role IN ('admin', 'hr_manager')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ
    );
    CREATE TABLE hr_operations (
      id BIGSERIAL PRIMARY KEY, employee_id BIGINT NOT NULL REFERENCES employees(id),
      department_id BIGINT REFERENCES departments(id), position_id BIGINT REFERENCES positions(id),
      operation_type VARCHAR(30) NOT NULL CHECK (operation_type IN ('hire', 'salary_change', 'department_change', 'dismissal')),
      salary NUMERIC(12,2), operation_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_by BIGINT REFERENCES users(id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ
    );
    CREATE TABLE history (
      id BIGSERIAL PRIMARY KEY, entity_type VARCHAR(50) NOT NULL, entity_id BIGINT NOT NULL,
      user_id BIGINT REFERENCES users(id), changed_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
      changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ
    );
    CREATE INDEX departments_organization_idx ON departments(organization_id) WHERE deleted_at IS NULL;
    CREATE INDEX files_employee_idx ON files(employee_id) WHERE deleted_at IS NULL;
    CREATE INDEX operations_employee_idx ON hr_operations(employee_id) WHERE deleted_at IS NULL;
  `);
};

exports.down = (pgm) => pgm.sql(`
  DROP TABLE IF EXISTS history, hr_operations, files, users, employees, positions, departments, organizations CASCADE;
`);
