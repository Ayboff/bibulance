-- Véhicule TPMR de démo (après ajout de l’enum dans la migration précédente)
insert into public.vehicles (company_id, code, vehicle_type)
select c.id, 'TPMR 1', 'TPMR'::public.vehicle_type
from public.companies c
where c.slug = 'ambulance-demo-paris'
on conflict (company_id, code) do nothing;
