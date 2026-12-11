INSERT INTO public.products (
    id, name, category, price, original_price, discount, rating, review_count,
    stock, image, sub_images, description, colors, sizes
)
VALUES
(
    '1', 'تونيك كتان مطرز', 'clothes', 145, 180, 20, 4.8, 24, 14,
    '/images/prod_linen_tunic.jpg',
    '["/images/prod_tunic_detail_1.jpg","/images/prod_tunic_detail_2.jpg","/images/prod_tunic_detail_3.jpg"]'::jsonb,
    'تونيك صيفي من الكتان التونسي الطبيعي بتطريز تقليدي خفيف على الياقة، مناسب للإطلالات اليومية المريحة.',
    '[{"name":"أبيض عاجي","hex":"#F8F6F2","image":"/images/prod_linen_tunic.jpg"},{"name":"رملي","hex":"#D8C3A5","image":"/images/prod_tunic_detail_2.jpg"},{"name":"فيروزي","hex":"#006A63","image":"/images/prod_tunic_detail_3.jpg"}]'::jsonb,
    '["S","M","L","XL"]'::jsonb
),
(
    '2', 'سترة كتان رملي', 'clothes', 220, NULL, 0, 4.9, 18, 8,
    '/images/prod_blazer_sand.jpg',
    '["/images/prod_blazer_sand.jpg","/images/prod_tunic_detail_2.jpg","/images/prod_tunic_detail_3.jpg"]'::jsonb,
    'سترة أنيقة من الكتان التونسي الفاخر بلون رملي دافئ وقصّة عصرية مريحة تناسب العمل والمناسبات.',
    '[{"name":"رملي","hex":"#D8C3A5","image":"/images/prod_blazer_sand.jpg"},{"name":"أبيض عاجي","hex":"#F8F6F2","image":"/images/prod_tunic_detail_2.jpg"}]'::jsonb,
    '["S","M","L","XL"]'::jsonb
),
(
    '3', 'قفطان قطني فيروزي', 'clothes', 185, 218, 15, 4.7, 15, 11,
    '/images/prod_kaftan_teal.jpg',
    '["/images/prod_kaftan_teal.jpg","/images/prod_tunic_detail_1.jpg","/images/prod_tunic_detail_3.jpg"]'::jsonb,
    'قفطان من القطن التونسي الناعم بلون فيروزي مستوحى من الساحل المتوسطي مع لمسات تطريز يدوية.',
    '[{"name":"فيروزي","hex":"#006A63","image":"/images/prod_kaftan_teal.jpg"},{"name":"أبيض عاجي","hex":"#F8F6F2","image":"/images/prod_tunic_detail_1.jpg"}]'::jsonb,
    '["S","M","L","XL"]'::jsonb
),
(
    '4', 'سوار نحاسي مطروق', 'bijoux', 75, NULL, 0, 4.6, 31, 20,
    '/images/prod_cuff_gold.jpg',
    '["/images/prod_cuff_gold.jpg","/images/prod_earrings_pearl.jpg","/images/prod_necklace_coin.jpg"]'::jsonb,
    'سوار يدوي الصنع من النحاس المطروق بلمسة ذهبية دافئة، قابل للتعديل ليناسب مختلف المقاسات.',
    '[{"name":"رملي","hex":"#D8C3A5","image":"/images/prod_cuff_gold.jpg"}]'::jsonb,
    '["مقاس موحد"]'::jsonb
),
(
    '5', 'أقراط لؤلؤ متوسطي', 'bijoux', 60, 68, 12, 4.9, 27, 16,
    '/images/prod_earrings_pearl.jpg',
    '["/images/prod_earrings_pearl.jpg","/images/prod_cuff_gold.jpg","/images/prod_necklace_coin.jpg"]'::jsonb,
    'أقراط أنيقة مرصعة بلؤلؤ متوسطي طبيعي مع إطار نحاسي مطلي بالذهب الخفيف لإطلالة متألقة.',
    '[{"name":"أبيض عاجي","hex":"#F8F6F2","image":"/images/prod_earrings_pearl.jpg"}]'::jsonb,
    '["مقاس موحد"]'::jsonb
),
(
    '6', 'قلادة قرطاج الذهبية', 'bijoux', 95, NULL, 0, 4.8, 19, 9,
    '/images/prod_necklace_coin.jpg',
    '["/images/prod_necklace_coin.jpg","/images/prod_cuff_gold.jpg","/images/prod_earrings_pearl.jpg"]'::jsonb,
    'قلادة مستوحاة من القطع الأثرية القرطاجية، مصاغة يدوياً بدقة عالية لإطلالة راقية.',
    '[{"name":"رملي","hex":"#D8C3A5","image":"/images/prod_necklace_coin.jpg"}]'::jsonb,
    '["مقاس موحد"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

UPDATE public.hero_settings
SET badge = 'صنع في تونس',
    title = 'أزياء ومجوهرات تونسية بلمسة عصرية',
    subtitle = 'تشكيلة مختارة من الكتان التونسي الطبيعي والحلي المصنوعة يدوياً لتناسب إطلالتك اليومية.',
    image = '/images/hero_tunisian_boutique.jpg'
WHERE id = 1
  AND title IS NULL;
