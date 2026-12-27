create table profiles(id uuid primary key references auth.users on delete cascade, is_admin boolean not null default false);
create table properties(
 title text not null check(length(title)>1), location text not null, kind text not null,
 intent text not null check(intent in ('Buy','Resale','Rent')),
 price numeric(16,2) not null check(price>0), area numeric not null check(area>0),
 unit text not null check(unit in ('sq. yd.','sq. ft.','Acre','Gunta')),
 status text not null default 'Draft' check(status in ('Draft','Pending review','Available','Under negotiation','Reserved','Sold','Rented','Archived')),
 published boolean not null default false, featured boolean not null default false, is_demo boolean not null default false,
 check(not published or status in ('Available','Under negotiation','Reserved','Sold','Rented'))
);
create table completed_deals(published boolean not null default false,is_demo boolean not null default false);
create table testimonials(published boolean not null default false);
create table business_settings(singleton boolean unique default true check(singleton));
create table property_submissions(status text not null default 'Pending review');
create table enquiries(status text not null default 'New Enquiry');
create table loan_enquiries(status text not null default 'New');
create table site_visits(status text not null default 'Requested');
create table transactions(status text not null default 'Negotiation',is_demo boolean not null default false);
create table transaction_payments(status text not null default 'Pending');
create table commissions();
create table property_images(url text not null,position integer not null);
create table property_locations(lat numeric check(abs(lat)<=90),lng numeric check(abs(lng)<=180));
create table saved_properties(user_id uuid not null references profiles on delete cascade);
create table activity_logs(actor uuid, entity text, action text, record_id uuid);

alter table profiles enable row level security;
revoke all on profiles from public,anon,authenticated;
grant select on profiles to authenticated,service_role;
create policy own_profile on profiles for select to authenticated using (id=(select auth.uid()));

create function stamp() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end $$;

create function log_change() returns trigger language plpgsql set search_path='' as $$
begin
 insert into public.activity_logs(actor,entity,action,record_id)
 values(auth.uid(),tg_table_name,tg_op,coalesce(new.id,old.id));
 return null;
end $$;

do $$
declare t text;
begin
 foreach t in array array['profiles','properties','property_images','property_locations','property_submissions','enquiries','site_visits','saved_properties','transactions','transaction_payments','commissions','loan_enquiries','completed_deals','testimonials','business_settings','activity_logs'] loop
 if t <> 'profiles' then
 execute format('alter table %I add id uuid primary key default gen_random_uuid(), add data jsonb not null default ''{}'' check(jsonb_typeof(data)=''object'')',t);
 execute format('alter table %I enable row level security',t);
 execute format('revoke all on %I from anon,authenticated,public',t);
 execute format('grant select,insert,update,delete on %I to authenticated,service_role',t);
 execute format('create policy admin_access on %I to authenticated using ((select exists(select from public.profiles where id=(select auth.uid()) and is_admin))) with check ((select exists(select from public.profiles where id=(select auth.uid()) and is_admin)))',t);
 if t <> 'activity_logs' then
 execute format('create trigger audit after insert or update or delete on %I for each row execute function log_change()',t);
 end if;
 end if;
 execute format('alter table %I add created_at timestamptz not null default now(), add updated_at timestamptz not null default now()',t);
 execute format('create trigger updated before update on %I for each row execute function stamp()',t);
 execute format('create index on %I(created_at desc)',t);
 end loop;
 foreach t in array array['site_visits','enquiries','transactions','loan_enquiries','completed_deals'] loop
 execute format('alter table %I add property_id uuid references properties on delete set null',t);
 execute format('create index on %I(property_id)',t);
 end loop;
 foreach t in array array['property_images','property_locations','saved_properties'] loop
 execute format('alter table %I add property_id uuid not null references properties on delete cascade',t);
 execute format('create index on %I(property_id)',t);
 end loop;
end $$;
revoke update,delete on activity_logs from authenticated;
alter table saved_properties add unique(user_id,property_id);
alter table property_locations add unique(property_id);
alter table property_images add unique(property_id,position);
alter table site_visits add enquiry_id uuid unique references enquiries on delete cascade;
alter table transaction_payments add transaction_id uuid not null references transactions on delete cascade, add amount numeric(16,2) not null check(amount>0);
create index on transaction_payments(transaction_id);
alter table transactions add sale numeric(16,2) not null check(sale>0), add advance numeric(16,2) default 0 check(advance between 0 and sale);
alter table commissions add transaction_id uuid unique not null references transactions on delete cascade, add seller numeric not null check(seller>=0),add buyer numeric not null check(buyer>=0);
alter table testimonials add constraint publication_consent check(not published or data @> '{"consent":true,"genuine":true}');
create index on properties(published,location,price);
create index on enquiries(status);
grant select on properties,business_settings,testimonials,completed_deals,property_images,property_locations to anon;
create policy listings on properties for select using(published);
create policy portfolio on completed_deals for select using(published);
create policy reviews on testimonials for select using(published);
create policy settings on business_settings for select using(true);
create policy images on property_images for select using(exists(select from properties where id=property_id and published));
create policy locations on property_locations for select using(exists(select from properties where id=property_id and published));

create function sync_details() returns trigger language plpgsql set search_path=public,pg_temp as $$
begin
 if tg_table_name='properties' then
 delete from property_images where property_id=new.id;
 insert into property_images(property_id,url,position) select new.id,u,n from jsonb_array_elements_text(new.data->'images') with ordinality a(u,n);
 insert into property_locations(property_id,lat,lng) values(new.id,nullif(new.data->>'lat','')::numeric,nullif(new.data->>'lng','')::numeric)
 on conflict(property_id) do update set lat=excluded.lat,lng=excluded.lng;
 elsif tg_table_name='transactions' then
 insert into commissions(transaction_id,seller,buyer) values(new.id,coalesce(nullif(new.data->>'sellerFee','')::numeric,0),coalesce(nullif(new.data->>'buyerFee','')::numeric,0))
 on conflict(transaction_id) do update set seller=excluded.seller,buyer=excluded.buyer;
 elsif tg_table_name='enquiries' then
 if new.data->>'service'='Schedule Visit' or new.status='Site Visit Scheduled' then
 insert into site_visits(enquiry_id,property_id,status,data) values(new.id,new.property_id,case when new.status='Site Visit Scheduled' then 'Scheduled' else 'Requested' end,jsonb_build_object('name',new.data->>'name','phone',new.data->>'phone','visit',new.data->>'visit'))
 on conflict(enquiry_id) do update set status=excluded.status,data=site_visits.data||excluded.data where excluded.status='Scheduled';
 end if;
 end if;
 return new;
end $$;
create trigger details after insert or update on properties for each row execute function sync_details();
create trigger fees after insert or update on transactions for each row execute function sync_details();
create trigger visits after insert or update on enquiries for each row execute function sync_details();
insert into business_settings(data) values('{}');
create table request_limits(bucket text primary key,hits integer not null,expires timestamptz not null);
alter table request_limits enable row level security;
revoke all on request_limits from public,anon,authenticated;
grant all on request_limits to service_role;
create function rate_check(k text) returns integer language plpgsql set search_path='' as $$
declare total integer;
begin
 delete from public.request_limits where expires < now();
 insert into public.request_limits values(k,1,now()+interval '10 minutes')
 on conflict(bucket) do update set hits=request_limits.hits+1 returning hits into total;
 return total;
end $$;
revoke execute on function rate_check(text) from public,anon,authenticated;
grant execute on function rate_check(text) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('estate-review','estate-review',false,4000000,array['image/webp']),('estate-public','estate-public',true,4000000,array['image/webp']);
