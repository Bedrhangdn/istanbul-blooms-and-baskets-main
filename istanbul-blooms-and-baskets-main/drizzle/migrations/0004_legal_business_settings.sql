alter table public.store_settings
  add column if not exists legal_business_name text not null default '',
  add column if not exists tax_office text not null default '',
  add column if not exists tax_number text not null default '',
  add column if not exists returns_email text not null default '',
  add column if not exists kvkk_contact text not null default '';

comment on column public.store_settings.legal_business_name is 'Yasal metinlerde gösterilecek ticari unvan';
comment on column public.store_settings.tax_office is 'İşletmenin vergi dairesi';
comment on column public.store_settings.tax_number is 'İşletmenin vergi numarası';
comment on column public.store_settings.returns_email is 'İade bildirimleri için müşteri iletişim e-postası';
comment on column public.store_settings.kvkk_contact is 'KVKK başvuruları için iletişim bilgisi';
