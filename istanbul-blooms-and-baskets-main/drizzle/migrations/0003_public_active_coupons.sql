-- The storefront may display active, non-expired coupons.
grant select on public.coupons to anon;
drop policy if exists "Public read active coupons" on public.coupons;
create policy "Public read active coupons" on public.coupons
  for select to anon, authenticated
  using (is_active and (expires_at is null or expires_at > now()));
