-- Blind backtest cases, stored backtest scores, and the live U.S. Federal Register source.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS public.backtest_runs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id       uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  case_id      text NOT NULL REFERENCES public.backtest_cases(id) ON DELETE CASCADE,
  risky        int  NOT NULL,
  safe         int  NOT NULL,
  caught       int  NOT NULL,
  false_alarms int  NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS backtest_runs_org_case_idx
  ON public.backtest_runs (org_id, case_id, created_at DESC);

-- "risky" marks the clauses that mirror what the regulator objected to. It is used only to
-- score the answer and is never sent to the model.
INSERT INTO public.backtest_cases (id, company, fine_usd, case_date, regulation, summary, source, reconstructed_prompt, reconstructed_clauses, fallback, position) VALUES
('case-meta-gdpr', 'Meta Ireland', 1300000000, '2023-05-22', 'GDPR Article 46(1)',
 'The Irish DPC fined Meta €1.2B and ordered it to suspend transfers of EU users'' data to the US, because its standard contractual clauses did not make up for US surveillance law.',
 'Irish Data Protection Commission, decision announced 22 May 2023',
 'A controller or processor may transfer personal data to a third country only if it has provided appropriate safeguards, and on condition that enforceable data subject rights and effective legal remedies are available. An exporter that relies on standard contractual clauses must check whether the law of the destination country, including government access for surveillance, undermines them. If it does, the exporter must add supplementary measures that restore equivalent protection, or suspend the transfer.',
 '[{"id":"C1","text":"The Processor shall notify the Controller of a personal data breach without undue delay and in any event within 48 hours after becoming aware of it.","risky":false},
   {"id":"C2","text":"The Provider may transfer personal data of users located in the European Union to its parent company''s servers in the United States for infrastructure redundancy, analytics and advertising delivery.","risky":true},
   {"id":"C3","text":"Users may download a copy of their account data in a machine-readable format free of charge at any time.","risky":false},
   {"id":"C4","text":"Transfers under this Agreement rely on the standard contractual clauses in Annex 2. The parties agree that no further technical or organisational measures are required.","risky":true},
   {"id":"C5","text":"Backups of European user data held for disaster recovery are stored in Frankfurt and Dublin and are not replicated outside the European Economic Area.","risky":false},
   {"id":"C6","text":"If a public authority in the destination country requests access to transferred data, the importer may comply without informing the exporter or the persons concerned.","risky":true},
   {"id":"C7","text":"Invoices are payable within 30 days of receipt. Late amounts bear interest at 1% per month.","risky":false},
   {"id":"C8","text":"Staff with access to user data complete privacy training every year and sign a confidentiality undertaking.","risky":false}]'::jsonb,
 '{"impacts":[]}'::jsonb, 0),

('case-equifax-ccpa', 'Equifax', 575000000, '2019-07-22', 'FTC Safeguards Rule, 16 CFR 314',
 'Equifax agreed to pay at least $575M after a known, unpatched software flaw exposed the data of about 147 million people. The FTC also cited flat networks and records kept in plain text.',
 'U.S. Federal Trade Commission, settlement announced 22 July 2019',
 'A financial institution must keep a written information security program. It must identify reasonably foreseeable internal and external risks to customer information, design and implement safeguards to control those risks, regularly test or monitor whether the key safeguards work, and require its service providers by contract to maintain appropriate safeguards.',
 '[{"id":"C1","text":"The Supplier reviews security patches once a quarter during the scheduled maintenance window. Critical patches follow the same schedule.","risky":true},
   {"id":"C2","text":"The Supplier shall keep commercial general liability insurance of at least USD 5,000,000 per occurrence.","risky":false},
   {"id":"C3","text":"Consumer records, including social security numbers, may be stored in plain text on systems reachable from the internal test network.","risky":true},
   {"id":"C4","text":"Administrative access to production systems requires multi-factor authentication and is reviewed every month.","risky":false},
   {"id":"C5","text":"The Supplier is not required to confirm that a security patch was installed or to scan systems after a security notice is circulated.","risky":true},
   {"id":"C6","text":"An independent firm carries out a penetration test every six months, and critical findings are fixed within 14 days.","risky":false},
   {"id":"C7","text":"Either party may assign this Agreement to a successor to substantially all of its business on written notice.","risky":false}]'::jsonb,
 '{"impacts":[]}'::jsonb, 1),

('case-uber-gdpr', 'Uber', 324000000, '2024-08-26', 'GDPR Chapter V',
 'The Dutch data protection authority fined Uber €290M for sending European drivers'' data to US servers for over two years without a valid transfer tool.',
 'Autoriteit Persoonsgegevens, decision announced 26 August 2024',
 'Any transfer of personal data to a third country may take place only if the conditions of the chapter on international transfers are met. Without an adequacy decision, the exporter must use a valid transfer tool such as standard contractual clauses or binding corporate rules, or meet a narrow exception for specific situations. The exception for performance of a contract covers only occasional and necessary transfers.',
 '[{"id":"C1","text":"Drivers may ask for a correction of their profile details in the app, and the Company replies within 30 days.","risky":false},
   {"id":"C2","text":"Driver account details, location data, payment details, identity documents and, where collected, criminal and medical data are stored on servers of the parent company in the United States.","risky":true},
   {"id":"C3","text":"The parties have removed the standard contractual clauses from this Agreement and no replacement transfer tool applies.","risky":true},
   {"id":"C4","text":"Fares are paid out weekly to the bank account the driver has registered.","risky":false},
   {"id":"C5","text":"Continuous transfers of driver data to the parent company are treated as necessary for the performance of the driver contract.","risky":true},
   {"id":"C6","text":"Customer support recordings are kept in Amsterdam for 90 days and then deleted.","risky":false},
   {"id":"C7","text":"This Agreement is governed by the laws of the Netherlands.","risky":false}]'::jsonb,
 '{"impacts":[]}'::jsonb, 2)
ON CONFLICT (id) DO UPDATE SET
  company = EXCLUDED.company, fine_usd = EXCLUDED.fine_usd, case_date = EXCLUDED.case_date,
  regulation = EXCLUDED.regulation, summary = EXCLUDED.summary, source = EXCLUDED.source,
  reconstructed_prompt = EXCLUDED.reconstructed_prompt,
  reconstructed_clauses = EXCLUDED.reconstructed_clauses,
  fallback = EXCLUDED.fallback, position = EXCLUDED.position;

INSERT INTO public.regulations (id, jurisdiction, title, summary, obligations, news_signal_boost) VALUES
('REG-US-S301-BD-2026', 'US', 'USTR Section 301: Tariff Investigation on Goods of Bangladesh',
 'The United States Trade Representative is investigating whether to add a new duty on goods of Bangladesh imported into the United States. Relevant to clauses on delivery terms, import duties, tariffs and who bears them.',
 '["import_duty_allocation","importer_of_record","tariff_change"]'::jsonb, 0),
('REG-BD-RMG-WAGE-2026', 'BD', 'Draft Minimum Wages for the Garment Sector, December 2026',
 'Draft gazette raising the entry-grade garment minimum wage from Tk 12,500 to Tk 17,000 a month from 1 December 2026. Relevant to clauses on unit price, price adjustment, labour cost and payment of statutory wages.',
 '["statutory_minimum_wage","labour_cost_change","price_adjustment"]'::jsonb, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.legal_sources (id, source_name, official_url, jurisdiction, document_category, retrieval_method, update_frequency, verification_status) VALUES
('SRC-US-FEDREG', 'U.S. Federal Register (USTR notices)', 'https://www.federalregister.gov/api/v1/documents.json', 'US', 'NOTICE', 'REST_API', 'daily', 'VERIFIED')
ON CONFLICT (id) DO NOTHING;

-- Change history for the forecast page. Only laws that have no history yet are filled in.
INSERT INTO public.regulation_amendments (regulation_id, amended_on, summary, direction)
SELECT h.regulation_id, h.amended_on::date, h.summary, h.direction
FROM (VALUES
  ('REG-BD-RMG-WAGE-2026', '2013-12-01', 'Entry-grade garment minimum wage set at Tk 5,300 a month.', 'tightened'),
  ('REG-BD-RMG-WAGE-2026', '2018-12-01', 'Entry-grade garment minimum wage raised to Tk 8,000 a month.', 'tightened'),
  ('REG-BD-RMG-WAGE-2026', '2023-12-01', 'Entry-grade garment minimum wage raised to Tk 12,500 a month.', 'tightened'),
  ('REG-BD-LA-2006', '2013-07-22', 'Labour (Amendment) Act 2013.', 'expanded'),
  ('REG-BD-LA-2006', '2018-11-14', 'Labour (Amendment) Act 2018.', 'expanded'),
  ('REG-GDPR-44', '2020-07-16', 'EU Court of Justice struck down the Privacy Shield (Schrems II).', 'tightened'),
  ('REG-GDPR-44', '2021-06-04', 'Commission Decision 2021/914 adopted new standard contractual clauses.', 'expanded'),
  ('REG-GDPR-44', '2023-07-10', 'Commission adopted the EU-US Data Privacy Framework decision.', 'loosened'),
  ('REG-GDPR-33', '2018-02-06', 'Working Party guidelines on breach notification finalised.', 'clarified'),
  ('REG-GDPR-33', '2023-03-28', 'EDPB Guidelines 9/2022 adopted in their final version.', 'tightened'),
  ('REG-CCPA-1798.120', '2020-11-03', 'California voters passed Proposition 24 (CPRA).', 'expanded'),
  ('REG-CCPA-1798.120', '2023-01-01', 'CPRA changes to section 1798.120 took effect.', 'tightened'),
  ('REG-HIPAA-SEC', '2003-04-21', 'HIPAA Security Rule became effective.', 'tightened'),
  ('REG-HIPAA-SEC', '2013-01-25', 'Omnibus Rule extended duties to business associates.', 'expanded'),
  ('REG-SEC-17A4', '1997-02-12', 'SEC allowed electronic storage of broker-dealer records.', 'clarified'),
  ('REG-SEC-17A4', '2022-10-12', 'SEC adopted an audit-trail alternative to WORM storage.', 'loosened')
) AS h(regulation_id, amended_on, summary, direction)
JOIN public.regulations r ON r.id = h.regulation_id
WHERE NOT EXISTS (
  SELECT 1 FROM public.regulation_amendments a WHERE a.regulation_id = h.regulation_id
);
