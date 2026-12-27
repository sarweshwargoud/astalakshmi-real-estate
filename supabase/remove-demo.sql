begin;
delete from completed_deals where is_demo;
delete from transactions where is_demo;
delete from properties where is_demo;
commit;
