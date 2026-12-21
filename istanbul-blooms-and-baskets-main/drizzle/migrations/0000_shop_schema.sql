create type public.app_role as enum ('admin', 'user');
create type public.order_status as enum ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled');

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles" on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

create policy "Profiles readable by owner or admin" on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Profiles updatable by owner" on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

-- signup: profile + role (first account becomes admin)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), coalesce(new.email, ''))
  on conflict (id) do nothing;
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  else
    insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  end if;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  image_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.categories to anon;
grant select, insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Categories public read" on public.categories for select to anon, authenticated using (true);
create policy "Admins insert categories" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update categories" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete categories" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  code text not null unique,
  price numeric(10,2) not null check (price >= 0),
  discount_price numeric(10,2) check (discount_price is null or discount_price >= 0),
  stock int not null default 0 check (stock >= 0),
  category_id uuid references public.categories(id) on delete set null,
  rating numeric(2,1) not null default 5.0,
  review_count int not null default 0,
  images text[] not null default '{}',
  is_bestseller boolean not null default false,
  is_new boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_id_idx on public.products (category_id);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Active products public read" on public.products for select to anon using (is_active);
create policy "Products read for signed in" on public.products for select to authenticated using (is_active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert products" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update products" on public.products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();

-- addresses
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  full_name text not null,
  phone text not null,
  city text not null,
  district text not null,
  address_line text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index addresses_user_id_idx on public.addresses (user_id, created_at desc);
grant select, insert, update, delete on public.addresses to authenticated;
grant all on public.addresses to service_role;
alter table public.addresses enable row level security;
create policy "Addresses read by owner or admin" on public.addresses for select to authenticated using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Addresses insert by owner" on public.addresses for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Addresses update by owner" on public.addresses for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Addresses delete by owner" on public.addresses for delete to authenticated using (user_id = (select auth.uid()));

-- coupons
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  value numeric(10,2) not null check (value > 0),
  min_order_amount numeric(10,2) not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.coupons to authenticated;
grant select on public.coupons to anon;
grant all on public.coupons to service_role;
alter table public.coupons enable row level security;
create policy "Admins manage coupons" on public.coupons for all to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Public read active coupons" on public.coupons for select to anon, authenticated using (is_active and (expires_at is null or expires_at > now()));

-- store settings (single row)
create table public.store_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default '',
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  instagram_url text not null default '',
  facebook_url text not null default '',
  whatsapp text not null default '',
  shipping_fee numeric(10,2) not null default 79.90,
  free_shipping_threshold numeric(10,2) not null default 1000,
  bank_name text not null default '',
  bank_account_holder text not null default '',
  bank_iban text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.store_settings to anon;
grant select, update on public.store_settings to authenticated;
grant all on public.store_settings to service_role;
alter table public.store_settings enable row level security;
create policy "Settings public read" on public.store_settings for select to anon, authenticated using (true);
create policy "Admins update settings" on public.store_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger store_settings_updated_at before update on public.store_settings for each row execute function public.set_updated_at();
insert into public.store_settings (id) values (1);

-- orders
create sequence public.order_number_seq start 10001;
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null,
  customer_email text not null default '',
  status public.order_status not null default 'pending',
  payment_method text not null check (payment_method in ('bank_transfer', 'cash_on_delivery', 'card')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  subtotal numeric(10,2) not null default 0,
  discount_amount numeric(10,2) not null default 0,
  shipping_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  coupon_code text,
  recipient_name text not null,
  recipient_phone text not null,
  city text not null,
  district text not null,
  address_line text not null,
  delivery_date date,
  gift_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_id_idx on public.orders (user_id, created_at desc);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Orders read by owner or admin" on public.orders for select to authenticated using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update orders" on public.orders for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid,
  product_name text not null,
  product_code text not null default '',
  product_image text not null default '',
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  line_total numeric(10,2) not null
);
create index order_items_order_id_idx on public.order_items (order_id);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Order items read by owner or admin" on public.order_items for select to authenticated
using (order_id in (select id from public.orders where user_id = (select auth.uid())) or (select public.has_role((select auth.uid()), 'admin')));

-- newsletter
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);
grant insert on public.newsletter_subscribers to anon;
grant select, insert, delete on public.newsletter_subscribers to authenticated;
grant all on public.newsletter_subscribers to service_role;
alter table public.newsletter_subscribers enable row level security;
create policy "Anyone can subscribe" on public.newsletter_subscribers for insert to anon, authenticated
with check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 255);
create policy "Admins read subscribers" on public.newsletter_subscribers for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete subscribers" on public.newsletter_subscribers for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- coupon calculation (used by cart preview and by place_order)
create or replace function public.calculate_coupon_discount(_code text, _subtotal numeric)
returns numeric language plpgsql stable security definer set search_path = public as $$
declare _c public.coupons%rowtype; _d numeric(10,2);
begin
  select * into _c from public.coupons where upper(code) = upper(trim(_code));
  if not found or not _c.is_active then raise exception 'Kupon kodu geçersiz.'; end if;
  if _c.expires_at is not null and _c.expires_at < now() then raise exception 'Bu kuponun süresi dolmuş.'; end if;
  if _subtotal < _c.min_order_amount then
    raise exception 'Bu kupon en az % TL tutarındaki siparişlerde geçerlidir.', trim(to_char(_c.min_order_amount, 'FM999999990'));
  end if;
  if _c.discount_type = 'percent' then _d := round(_subtotal * least(_c.value, 100) / 100, 2);
  else _d := least(_c.value, _subtotal); end if;
  return _d;
end $$;
revoke execute on function public.calculate_coupon_discount(text, numeric) from public;
grant execute on function public.calculate_coupon_discount(text, numeric) to anon, authenticated, service_role;

-- order placement: prices, stock, coupon and delivery fee always come from the database
create or replace function public.place_order(
  _items jsonb, _recipient_name text, _recipient_phone text, _city text, _district text, _address_line text,
  _payment_method text, _coupon_code text default null, _delivery_date date default null, _gift_note text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  _uid uuid := auth.uid();
  _item jsonb; _p public.products%rowtype; _qty int; _price numeric(10,2);
  _subtotal numeric(10,2) := 0; _discount numeric(10,2) := 0; _shipping numeric(10,2) := 0;
  _order_id uuid; _s public.store_settings%rowtype; _email text; _coupon text := nullif(trim(coalesce(_coupon_code, '')), '');
begin
  if _uid is null then raise exception 'Sipariş vermek için giriş yapmalısınız.'; end if;
  if _payment_method is null or _payment_method not in ('bank_transfer', 'cash_on_delivery') then
    raise exception 'Bu ödeme yöntemi şu anda kullanılamıyor.';
  end if;
  if _items is null or jsonb_typeof(_items) <> 'array' or jsonb_array_length(_items) = 0 then raise exception 'Sepetiniz boş.'; end if;
  if jsonb_array_length(_items) > 100 then raise exception 'Sepetinizde çok fazla ürün var.'; end if;
  if length(trim(coalesce(_recipient_name, ''))) < 3 or length(_recipient_name) > 120 then raise exception 'Lütfen alıcı adını ve soyadını girin.'; end if;
  if length(regexp_replace(coalesce(_recipient_phone, ''), '\D', '', 'g')) < 10 or length(_recipient_phone) > 20 then raise exception 'Lütfen geçerli bir telefon numarası girin.'; end if;
  if translate(lower(trim(coalesce(_city, ''))), 'ıİ', 'iI') <> 'istanbul' then raise exception 'Yalnızca İstanbul iline teslimat yapılmaktadır.'; end if;
  if trim(coalesce(_district, '')) not in ('Adalar', 'Arnavutköy', 'Ataşehir', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir', 'Bayrampaşa', 'Beşiktaş', 'Beykoz', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca', 'Çekmeköy', 'Esenler', 'Esenyurt', 'Eyüpsultan', 'Fatih', 'Gaziosmanpaşa', 'Güngören', 'Kadıköy', 'Kağıthane', 'Kartal', 'Küçükçekmece', 'Maltepe', 'Pendik', 'Sancaktepe', 'Sarıyer', 'Silivri', 'Sultanbeyli', 'Sultangazi', 'Şile', 'Şişli', 'Tuzla', 'Ümraniye', 'Üsküdar', 'Zeytinburnu') then raise exception 'Lütfen İstanbul ilçelerinden birini seçin.'; end if;
  if length(trim(coalesce(_address_line, ''))) < 10 or length(_address_line) > 500 then raise exception 'Lütfen açık adresi eksiksiz girin.'; end if;
  if _delivery_date is not null and _delivery_date < (now() at time zone 'Europe/Istanbul')::date then raise exception 'Teslimat tarihi geçmiş bir gün olamaz.'; end if;
  if length(coalesce(_gift_note, '')) > 500 then raise exception 'Hediye notu en fazla 500 karakter olabilir.'; end if;

  select email into _email from auth.users where id = _uid;

  insert into public.orders (order_number, user_id, customer_email, payment_method, coupon_code, recipient_name, recipient_phone, city, district, address_line, delivery_date, gift_note)
  values ('SP' || nextval('public.order_number_seq'), _uid, coalesce(_email, ''), _payment_method, upper(_coupon), trim(_recipient_name), trim(_recipient_phone), trim(_city), trim(_district), trim(_address_line), _delivery_date, nullif(trim(coalesce(_gift_note, '')), ''))
  returning id into _order_id;

  for _item in select * from jsonb_array_elements(_items) loop
    _qty := (_item->>'quantity')::int;
    if _qty is null or _qty < 1 or _qty > 50 then raise exception 'Ürün adedi geçersiz.'; end if;
    select * into _p from public.products where id = (_item->>'product_id')::uuid and is_active for update;
    if not found then raise exception 'Sepetinizdeki bir ürün artık satışta değil.'; end if;
    if _p.stock < _qty then raise exception '"%" için yeterli stok bulunmuyor.', _p.name; end if;
    _price := coalesce(_p.discount_price, _p.price);
    insert into public.order_items (order_id, product_id, product_name, product_code, product_image, unit_price, quantity, line_total)
    values (_order_id, _p.id, _p.name, _p.code, coalesce(_p.images[1], ''), _price, _qty, _price * _qty);
    update public.products set stock = stock - _qty where id = _p.id;
    _subtotal := _subtotal + _price * _qty;
  end loop;

  if _coupon is not null then _discount := public.calculate_coupon_discount(_coupon, _subtotal); end if;
  select * into _s from public.store_settings where id = 1;
  if _subtotal - _discount < _s.free_shipping_threshold then _shipping := _s.shipping_fee; end if;

  update public.orders set subtotal = _subtotal, discount_amount = _discount, shipping_fee = _shipping, total = _subtotal - _discount + _shipping
  where id = _order_id;
  return _order_id;
end $$;
revoke execute on function public.place_order(jsonb, text, text, text, text, text, text, text, date, text) from public, anon;
grant execute on function public.place_order(jsonb, text, text, text, text, text, text, text, date, text) to authenticated, service_role;

-- public order tracking: order number + phone must both match
create or replace function public.track_order(_order_number text, _phone text)
returns table (order_number text, status public.order_status, payment_status text, created_at timestamptz, delivery_date date, total numeric, city text, district text)
language sql stable security definer set search_path = public as $$
  select o.order_number, o.status, o.payment_status, o.created_at, o.delivery_date, o.total, o.city, o.district
  from public.orders o
  where upper(o.order_number) = upper(trim(_order_number))
    and length(regexp_replace(coalesce(_phone, ''), '\D', '', 'g')) >= 10
    and right(regexp_replace(o.recipient_phone, '\D', '', 'g'), 10) = right(regexp_replace(_phone, '\D', '', 'g'), 10)
$$;
revoke execute on function public.track_order(text, text) from public;
grant execute on function public.track_order(text, text) to anon, authenticated, service_role;

-- product photo uploads: admins only (bucket: product-images)
create policy "Admins upload product images" on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update product images" on storage.objects for update to authenticated
using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete product images" on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));

insert into public.coupons (code, discount_type, value, min_order_amount) values ('HOSGELDIN10', 'percent', 10, 500);
