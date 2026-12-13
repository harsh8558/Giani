-- Run with psql -v ON_ERROR_STOP=1 after migrating a scratch database.
BEGIN;
DO $test$
DECLARE
    a uuid := gen_random_uuid();
    b uuid := gen_random_uuid();
    owner_key uuid := gen_random_uuid();
    cashier uuid := gen_random_uuid();
    manager uuid := gen_random_uuid();
    other_cashier uuid := gen_random_uuid();
    device_a uuid := gen_random_uuid();
    device_b uuid := gen_random_uuid();
BEGIN
    INSERT INTO outlets (id, name) VALUES (a, 'Outlet A'), (b, 'Outlet B');
    INSERT INTO owners (id, name, email, password_hash)
        VALUES (owner_key, 'Owner', owner_key || '@example.invalid', 'fixture-hash');
    INSERT INTO owner_outlets VALUES (a, owner_key), (b, owner_key);
    INSERT INTO counters VALUES (a), (b);
    INSERT INTO devices (id, outlet_id, bound_by, credential_hash)
        VALUES (device_a, a, owner_key, 'fixture-a'), (device_b, b, owner_key, 'fixture-b');
    INSERT INTO staff_members (id, outlet_id, role, name, pin_hash, pin_lookup)
        VALUES (cashier, a, 'CASHIER', 'Cashier A', 'hash-a', 'lookup-1'),
               (manager, a, 'MANAGER', 'Manager A', 'hash-b', 'lookup-2'),
               (other_cashier, b, 'CASHIER', 'Cashier B', 'hash-c', 'lookup-1');
    INSERT INTO staff_members (outlet_id, owner_id, role, name, pin_hash, pin_lookup)
        VALUES (a, owner_key, 'OWNER', 'Owner A', 'hash-d', 'lookup-3');

    BEGIN
        INSERT INTO devices (outlet_id, bound_by, credential_hash) VALUES (a, owner_key, 'fixture-c');
        RAISE EXCEPTION 'Two devices bound to one outlet';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO pos_operator_sessions (outlet_id, staff_id, device_id) VALUES (a, other_cashier, device_a);
        RAISE EXCEPTION 'Cross-outlet operator accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL;
    END;
    INSERT INTO pos_operator_sessions (outlet_id, staff_id, device_id)
        VALUES (a, cashier, device_a), (b, other_cashier, device_b);
    BEGIN
        INSERT INTO pos_operator_sessions (outlet_id, staff_id, device_id) VALUES (a, manager, device_a);
        RAISE EXCEPTION 'Two active operators accepted';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    UPDATE pos_operator_sessions SET ended_at = now() WHERE outlet_id = a;
    INSERT INTO pos_operator_sessions (outlet_id, staff_id, device_id) VALUES (a, manager, device_a);
    INSERT INTO audit_logs (outlet_id, actor_type, actor_id, action, entity, entity_id)
        VALUES (a, 'staff', cashier, 'login', 'outlet', a);
    BEGIN
        UPDATE audit_logs SET action = 'changed' WHERE outlet_id = a;
        RAISE EXCEPTION 'Audit edit accepted';
    EXCEPTION WHEN object_not_in_prerequisite_state THEN NULL;
    END;
END;
$test$;
ROLLBACK;
