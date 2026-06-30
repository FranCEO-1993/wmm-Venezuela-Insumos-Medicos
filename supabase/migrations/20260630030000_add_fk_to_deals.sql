-- Add foreign key constraint from deals to contacts
ALTER TABLE public.deals
ADD CONSTRAINT fk_buyer_contact_id
FOREIGN KEY (buyer_contact_id)
REFERENCES public.contacts(id)
ON DELETE SET NULL;
