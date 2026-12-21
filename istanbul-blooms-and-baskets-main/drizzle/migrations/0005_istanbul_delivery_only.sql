-- Enforce the delivery area at the database boundary. NOT VALID preserves any
-- historical rows while applying the rule to every new or updated address.
alter table public.addresses
  add constraint addresses_istanbul_only
  check (translate(lower(trim(city)), 'ıİ', 'iI') = 'istanbul') not valid;

create or replace function public.enforce_istanbul_order_delivery()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if translate(lower(trim(coalesce(new.city, ''))), 'ıİ', 'iI') <> 'istanbul' then
    raise exception 'Yalnızca İstanbul iline teslimat yapılmaktadır.';
  end if;
  if trim(coalesce(new.district, '')) not in (
    'Adalar', 'Arnavutköy', 'Ataşehir', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir', 'Bayrampaşa', 'Beşiktaş',
    'Beykoz', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca', 'Çekmeköy', 'Esenler', 'Esenyurt', 'Eyüpsultan', 'Fatih',
    'Gaziosmanpaşa', 'Güngören', 'Kadıköy', 'Kağıthane', 'Kartal', 'Küçükçekmece', 'Maltepe', 'Pendik', 'Sancaktepe', 'Sarıyer',
    'Silivri', 'Sultanbeyli', 'Sultangazi', 'Şile', 'Şişli', 'Tuzla', 'Ümraniye', 'Üsküdar', 'Zeytinburnu'
  ) then
    raise exception 'Lütfen İstanbul ilçelerinden birini seçin.';
  end if;
  new.city := 'İstanbul';
  return new;
end;
$$;

drop trigger if exists orders_istanbul_delivery on public.orders;
create trigger orders_istanbul_delivery
before insert or update of city, district on public.orders
for each row execute function public.enforce_istanbul_order_delivery();
