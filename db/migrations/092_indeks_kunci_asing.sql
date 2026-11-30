-- 092: indeks pada kunci asing yang dipakai untuk gabung dan hapus berantai (hapus resi), agar tetap cepat saat data bertambah.
CREATE INDEX IF NOT EXISTS vendors_branch_fk_idx ON public.vendors (branch_id);
CREATE INDEX IF NOT EXISTS routes_services_dest_fk_idx ON public.routes_services (dest_id);
CREATE INDEX IF NOT EXISTS rate_card_lines_route_fk_idx ON public.rate_card_lines (route_service_id);
CREATE INDEX IF NOT EXISTS pickup_requests_shipment_fk_idx ON public.pickup_requests (shipment_id);
CREATE INDEX IF NOT EXISTS shipments_final_dest_fk_idx ON public.shipments (final_dest_id);
CREATE INDEX IF NOT EXISTS shipment_legs_from_fk_idx ON public.shipment_legs (from_id);
CREATE INDEX IF NOT EXISTS shipment_legs_to_fk_idx ON public.shipment_legs (to_id);
CREATE INDEX IF NOT EXISTS vendor_links_shipment_fk_idx ON public.vendor_links (shipment_id);
CREATE INDEX IF NOT EXISTS vendor_submissions_shipment_fk_idx ON public.vendor_submissions (shipment_id);
CREATE INDEX IF NOT EXISTS vendor_submissions_link_fk_idx ON public.vendor_submissions (link_id);
CREATE INDEX IF NOT EXISTS cod_collections_invoice_fk_idx ON public.cod_collections (invoice_id);
CREATE INDEX IF NOT EXISTS delivery_docs_alloc_fk_idx ON public.delivery_docs (allocation_id);
CREATE INDEX IF NOT EXISTS sj_returns_alloc_fk_idx ON public.sj_returns (allocation_id);
CREATE INDEX IF NOT EXISTS containers_manifest_fk_idx ON public.containers (manifest_id);
CREATE INDEX IF NOT EXISTS vessel_voyages_manifest_fk_idx ON public.vessel_voyages (manifest_id);
