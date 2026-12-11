CREATE OR REPLACE FUNCTION public.place_customer_order(
    p_order_id TEXT,
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_customer_address TEXT,
    p_total NUMERIC,
    p_items JSONB
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    order_item JSONB;
BEGIN
    IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN
        RAISE EXCEPTION 'Order items must be a JSON array';
    END IF;

    IF NULLIF(TRIM(p_customer_name), '') IS NULL
        OR NULLIF(TRIM(p_customer_phone), '') IS NULL
        OR NULLIF(TRIM(p_customer_address), '') IS NULL
        OR p_total IS NULL
        OR p_total < 0
        OR jsonb_array_length(p_items) = 0
    THEN
        RAISE EXCEPTION 'Invalid order details';
    END IF;

    INSERT INTO public.orders (
        id,
        customer_name,
        customer_phone,
        customer_address,
        total
    )
    VALUES (
        p_order_id,
        TRIM(p_customer_name),
        TRIM(p_customer_phone),
        TRIM(p_customer_address),
        p_total
    );

    FOR order_item IN SELECT value FROM jsonb_array_elements(p_items)
    LOOP
        IF NULLIF(order_item->>'name', '') IS NULL
            OR NULLIF(order_item->>'price', '') IS NULL
            OR NULLIF(order_item->>'qty', '') IS NULL
            OR (order_item->>'price')::NUMERIC < 0
            OR (order_item->>'qty')::INTEGER < 1
        THEN
            RAISE EXCEPTION 'Invalid order item';
        END IF;

        INSERT INTO public.order_items (
            order_id,
            product_id,
            name,
            price,
            color,
            size,
            qty
        )
        VALUES (
            p_order_id,
            NULLIF(order_item->>'productId', ''),
            order_item->>'name',
            (order_item->>'price')::NUMERIC,
            NULLIF(order_item->>'color', ''),
            NULLIF(order_item->>'size', ''),
            (order_item->>'qty')::INTEGER
        );
    END LOOP;

    RETURN p_order_id;
END;
$$;

REVOKE ALL ON FUNCTION public.place_customer_order(
    TEXT, TEXT, TEXT, TEXT, NUMERIC, JSONB
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.place_customer_order(
    TEXT, TEXT, TEXT, TEXT, NUMERIC, JSONB
) TO anon, authenticated;
