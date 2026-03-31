-- ==========================================
-- MANTTO — Seed Data: Marcas, Modelos, Motores, Lubricantes
-- ==========================================

-- ==========================================
-- MARCAS (mercado argentino + internacionales)
-- ==========================================
INSERT INTO public.vehicle_makes (name, country) VALUES
  ('Toyota', 'Japón'),
  ('Volkswagen', 'Alemania'),
  ('Ford', 'Estados Unidos'),
  ('Chevrolet', 'Estados Unidos'),
  ('Fiat', 'Italia'),
  ('Renault', 'Francia'),
  ('Peugeot', 'Francia'),
  ('Citroën', 'Francia'),
  ('Honda', 'Japón'),
  ('Hyundai', 'Corea del Sur'),
  ('Kia', 'Corea del Sur'),
  ('Nissan', 'Japón'),
  ('Jeep', 'Estados Unidos'),
  ('RAM', 'Estados Unidos'),
  ('Mercedes-Benz', 'Alemania'),
  ('BMW', 'Alemania'),
  ('Audi', 'Alemania'),
  ('Suzuki', 'Japón'),
  ('Mitsubishi', 'Japón'),
  ('Chery', 'China'),
  ('GWM', 'China'),
  ('Dodge', 'Estados Unidos'),
  ('Alfa Romeo', 'Italia'),
  ('Volvo', 'Suecia'),
  ('Land Rover', 'Reino Unido');

-- ==========================================
-- MODELOS TOYOTA
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Hilux', 'pickup'), ('Corolla', 'sedan'), ('Corolla Cross', 'suv'),
  ('Yaris', 'hatchback'), ('Etios', 'sedan'), ('SW4', 'suv'),
  ('RAV4', 'suv'), ('Camry', 'sedan'), ('Land Cruiser', 'suv'),
  ('GR86', 'coupe'), ('C-HR', 'suv'), ('Highlander', 'suv')
) AS v(name, category) WHERE m.name = 'Toyota';

-- ==========================================
-- MODELOS VOLKSWAGEN
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Gol', 'hatchback'), ('Polo', 'hatchback'), ('Virtus', 'sedan'),
  ('T-Cross', 'suv'), ('Taos', 'suv'), ('Amarok', 'pickup'),
  ('Vento', 'sedan'), ('Tiguan', 'suv'), ('Nivus', 'suv'),
  ('Saveiro', 'pickup'), ('Golf', 'hatchback'), ('Touareg', 'suv')
) AS v(name, category) WHERE m.name = 'Volkswagen';

-- ==========================================
-- MODELOS FORD
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Ranger', 'pickup'), ('EcoSport', 'suv'), ('Ka', 'hatchback'),
  ('Focus', 'hatchback'), ('Territory', 'suv'), ('Maverick', 'pickup'),
  ('Bronco Sport', 'suv'), ('F-150', 'pickup'), ('Puma', 'suv'),
  ('Explorer', 'suv'), ('Escape', 'suv')
) AS v(name, category) WHERE m.name = 'Ford';

-- ==========================================
-- MODELOS CHEVROLET
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Cruze', 'sedan'), ('Onix', 'hatchback'), ('Tracker', 'suv'),
  ('S10', 'pickup'), ('Equinox', 'suv'), ('Spin', 'van'),
  ('Montana', 'pickup'), ('Trailblazer', 'suv'), ('Captiva', 'suv')
) AS v(name, category) WHERE m.name = 'Chevrolet';

-- ==========================================
-- MODELOS FIAT
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Cronos', 'sedan'), ('Argo', 'hatchback'), ('Pulse', 'suv'),
  ('Fastback', 'suv'), ('Toro', 'pickup'), ('Mobi', 'hatchback'),
  ('Strada', 'pickup'), ('500', 'hatchback'), ('Fiorino', 'van'),
  ('Tipo', 'hatchback')
) AS v(name, category) WHERE m.name = 'Fiat';

-- ==========================================
-- MODELOS RENAULT
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Sandero', 'hatchback'), ('Logan', 'sedan'), ('Duster', 'suv'),
  ('Kangoo', 'van'), ('Stepway', 'hatchback'), ('Koleos', 'suv'),
  ('Captur', 'suv'), ('Kwid', 'hatchback'), ('Arkana', 'suv')
) AS v(name, category) WHERE m.name = 'Renault';

-- ==========================================
-- MODELOS PEUGEOT
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('208', 'hatchback'), ('2008', 'suv'), ('308', 'hatchback'),
  ('3008', 'suv'), ('Partner', 'van'), ('408', 'sedan'),
  ('5008', 'suv'), ('508', 'sedan')
) AS v(name, category) WHERE m.name = 'Peugeot';

-- ==========================================
-- MODELOS HONDA
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Civic', 'sedan'), ('HR-V', 'suv'), ('CR-V', 'suv'),
  ('City', 'sedan'), ('WR-V', 'suv'), ('Fit', 'hatchback'),
  ('Accord', 'sedan'), ('Pilot', 'suv')
) AS v(name, category) WHERE m.name = 'Honda';

-- ==========================================
-- MODELOS HYUNDAI
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Tucson', 'suv'), ('Santa Fe', 'suv'), ('Accent', 'sedan'),
  ('Elantra', 'sedan'), ('Creta', 'suv'), ('Ioniq 5', 'suv'),
  ('Venue', 'suv'), ('i30', 'hatchback')
) AS v(name, category) WHERE m.name = 'Hyundai';

-- ==========================================
-- MODELOS KIA
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Sportage', 'suv'), ('Sorento', 'suv'), ('Rio', 'hatchback'),
  ('Cerato', 'sedan'), ('Seltos', 'suv'), ('Stonic', 'suv'),
  ('EV6', 'suv'), ('Picanto', 'hatchback')
) AS v(name, category) WHERE m.name = 'Kia';

-- ==========================================
-- MODELOS NISSAN
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Frontier', 'pickup'), ('Kicks', 'suv'), ('Sentra', 'sedan'),
  ('Note', 'hatchback'), ('X-Trail', 'suv'), ('March', 'hatchback'),
  ('Versa', 'sedan'), ('Murano', 'suv')
) AS v(name, category) WHERE m.name = 'Nissan';

-- ==========================================
-- MODELOS JEEP
-- ==========================================
INSERT INTO public.vehicle_models (make_id, name, category)
SELECT m.id, v.name, v.category FROM public.vehicle_makes m
CROSS JOIN (VALUES
  ('Renegade', 'suv'), ('Compass', 'suv'), ('Cherokee', 'suv'),
  ('Grand Cherokee', 'suv'), ('Wrangler', 'suv')
) AS v(name, category) WHERE m.name = 'Jeep';

-- ==========================================
-- VARIANTES DE MOTOR — Toyota Hilux
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('2.8 TDI SR 4x4', 'diesel', 2755, 2016, NULL),
  ('2.8 TDI SRX 4x4', 'diesel', 2755, 2016, NULL),
  ('2.8 TDI SRV 4x4', 'diesel', 2755, 2020, NULL),
  ('2.4 DX 4x2', 'diesel', 2393, 2016, NULL),
  ('2.4 SR 4x2', 'diesel', 2393, 2016, NULL),
  ('4.0 V6 SR5 4x4', 'gasoline', 3956, 2005, 2015)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Hilux';

-- ==========================================
-- VARIANTES DE MOTOR — Toyota Corolla
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('2.0 XLi CVT', 'gasoline', 1987, 2020, NULL),
  ('2.0 SEG CVT', 'gasoline', 1987, 2020, NULL),
  ('2.0 XEI CVT', 'gasoline', 1987, 2020, NULL),
  ('2.0 SEG Hybrid CVT', 'hybrid', 1987, 2022, NULL),
  ('1.8 XLi MT', 'gasoline', 1798, 2014, 2019),
  ('1.8 XEI CVT', 'gasoline', 1798, 2014, 2019)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Corolla';

-- ==========================================
-- VARIANTES DE MOTOR — Toyota Yaris
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.5 XLS MT', 'gasoline', 1496, 2019, NULL),
  ('1.5 XLS CVT', 'gasoline', 1496, 2019, NULL),
  ('1.5 XS MT', 'gasoline', 1496, 2019, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Yaris';

-- ==========================================
-- VARIANTES DE MOTOR — VW Amarok
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('2.0 TDI Comfortline 4x2', 'diesel', 1968, 2016, 2022),
  ('2.0 TDI Highline 4x4', 'diesel', 1968, 2016, 2022),
  ('2.0 TDI Trendline 4x2', 'diesel', 1968, 2016, 2022),
  ('3.0 V6 TDI Extreme 4x4', 'diesel', 2967, 2018, NULL),
  ('3.0 V6 TDI Highline 4x4', 'diesel', 2967, 2023, NULL),
  ('2.0 TSI Style', 'gasoline', 1984, 2023, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Amarok';

-- ==========================================
-- VARIANTES DE MOTOR — VW Polo
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.6 MSI Comfortline MT', 'gasoline', 1598, 2018, NULL),
  ('1.6 MSI Highline AT', 'gasoline', 1598, 2018, NULL),
  ('1.6 MSI Trendline MT', 'gasoline', 1598, 2018, NULL),
  ('1.4 TSI GTS AT', 'gasoline', 1395, 2020, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Polo';

-- ==========================================
-- VARIANTES DE MOTOR — VW Virtus
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.6 MSI Comfortline MT', 'gasoline', 1598, 2018, NULL),
  ('1.6 MSI Highline AT', 'gasoline', 1598, 2018, NULL),
  ('1.4 TSI GTS AT', 'gasoline', 1395, 2020, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Virtus';

-- ==========================================
-- VARIANTES DE MOTOR — Fiat Cronos
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.3 Drive MT', 'gasoline', 1332, 2018, NULL),
  ('1.3 Drive Pack Conectividad MT', 'gasoline', 1332, 2020, NULL),
  ('1.8 Precision AT', 'gasoline', 1747, 2018, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Cronos';

-- ==========================================
-- VARIANTES DE MOTOR — Fiat Argo
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.3 Drive MT', 'gasoline', 1332, 2017, NULL),
  ('1.8 Sporting AT', 'gasoline', 1747, 2017, NULL),
  ('1.8 Trekking AT', 'gasoline', 1747, 2019, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Argo';

-- ==========================================
-- VARIANTES DE MOTOR — Fiat Toro
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.8 Freedom AT 4x2', 'gasoline', 1747, 2016, NULL),
  ('2.0 Volcano AT 4x4', 'diesel', 1956, 2016, NULL),
  ('2.0 Ultra AT 4x4', 'diesel', 1956, 2021, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Toro';

-- ==========================================
-- VARIANTES DE MOTOR — Chevrolet Cruze
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.4 Turbo LT AT', 'gasoline', 1399, 2017, NULL),
  ('1.4 Turbo LTZ AT', 'gasoline', 1399, 2017, NULL),
  ('1.4 Turbo Premier AT', 'gasoline', 1399, 2020, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Cruze';

-- ==========================================
-- VARIANTES DE MOTOR — Chevrolet Onix
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.4 LT MT', 'gasoline', 1368, 2012, 2022),
  ('1.0 Turbo LTZ AT', 'gasoline', 999, 2020, NULL),
  ('1.0 Turbo Premier AT', 'gasoline', 999, 2020, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Onix';

-- ==========================================
-- VARIANTES DE MOTOR — Chevrolet Tracker
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.2 Turbo LT AT', 'gasoline', 1199, 2020, NULL),
  ('1.2 Turbo LTZ AT', 'gasoline', 1199, 2020, NULL),
  ('1.2 Turbo Premier AT', 'gasoline', 1199, 2020, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Tracker';

-- ==========================================
-- VARIANTES DE MOTOR — Ford Ranger
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('3.2 TDCi XLT AT 4x4', 'diesel', 3198, 2016, 2023),
  ('3.2 TDCi Limited AT 4x4', 'diesel', 3198, 2016, 2023),
  ('2.0 Biturbo Wildtrak AT 4x4', 'diesel', 1996, 2023, NULL),
  ('2.0 Turbo XLT AT 4x2', 'diesel', 1996, 2023, NULL),
  ('3.0 V6 Diesel Wildtrak AT 4x4', 'diesel', 2993, 2023, NULL),
  ('3.0 V6 Diesel Raptor AT 4x4', 'diesel', 2993, 2024, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Ranger';

-- ==========================================
-- VARIANTES DE MOTOR — Renault Duster
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.6 Zen MT 4x2', 'gasoline', 1598, 2012, NULL),
  ('1.6 Intens CVT 4x2', 'gasoline', 1598, 2020, NULL),
  ('2.0 4x4 MT', 'gasoline', 1998, 2012, 2020)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Duster';

-- ==========================================
-- VARIANTES DE MOTOR — Honda Civic
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.5 Turbo EX CVT', 'gasoline', 1498, 2016, NULL),
  ('1.5 Turbo EXL CVT', 'gasoline', 1498, 2016, NULL),
  ('1.5 Turbo Touring CVT', 'gasoline', 1498, 2022, NULL),
  ('2.0 LX AT', 'gasoline', 1997, 2016, 2022)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Civic';

-- ==========================================
-- VARIANTES DE MOTOR — Jeep Renegade
-- ==========================================
INSERT INTO public.vehicle_engine_variants (model_id, name, fuel_type, displacement_cc, year_from, year_to)
SELECT m.id, v.name, v.fuel_type, v.cc, v.yf, v.yt FROM public.vehicle_models m
CROSS JOIN (VALUES
  ('1.8 Sport MT 4x2', 'gasoline', 1747, 2015, NULL),
  ('1.8 Longitude AT 4x2', 'gasoline', 1747, 2015, NULL),
  ('1.3 Turbo Longitude AT 4x2', 'gasoline', 1332, 2022, NULL),
  ('1.3 Turbo Limited AT 4x4', 'gasoline', 1332, 2022, NULL)
) AS v(name, fuel_type, cc, yf, yt) WHERE m.name = 'Renegade';

-- ==========================================
-- CATÁLOGO DE LUBRICANTES
-- ==========================================
INSERT INTO public.lubricant_catalog (brand, product_name, type, viscosity_grade, specification, is_synthetic) VALUES
-- YPF
('YPF', 'Elaion F50 e', 'engine_oil', '5W-30', 'API SN Plus / ILSAC GF-5', TRUE),
('YPF', 'Elaion F50 d2', 'engine_oil', '5W-30', 'ACEA C3 / VW 504.00-507.00', TRUE),
('YPF', 'Elaion F30', 'engine_oil', '10W-40', 'API SN / ACEA A3/B4', TRUE),
('YPF', 'Elaion F10', 'engine_oil', '15W-40', 'API SL/CF', FALSE),
('YPF', 'Elaion Moto 4T', 'engine_oil', '10W-40', 'API SN / JASO MA2', TRUE),
('YPF', 'Elaion Gear LS', 'gear_oil', '75W-90', 'API GL-5', TRUE),
('YPF', 'Elaion ATF DIII', 'atf', NULL, 'Dexron III', FALSE),
('YPF', 'Elaion Coolant Bio', 'coolant', NULL, 'ASTM D3306', FALSE),

-- Shell
('Shell', 'Helix Ultra Professional AF', 'engine_oil', '5W-30', 'ACEA A5/B5 / Ford WSS-M2C913-D', TRUE),
('Shell', 'Helix Ultra ECT C3', 'engine_oil', '5W-30', 'ACEA C3 / MB 229.51', TRUE),
('Shell', 'Helix Ultra Racing', 'engine_oil', '10W-60', 'API SN / ACEA A3', TRUE),
('Shell', 'Helix HX7', 'engine_oil', '10W-40', 'API SN Plus / ACEA A3/B4', TRUE),
('Shell', 'Helix HX5', 'engine_oil', '15W-40', 'API SN / ACEA A3/B3', FALSE),
('Shell', 'Spirax S5 ATE', 'atf', NULL, 'Dexron VI / Toyota WS', TRUE),
('Shell', 'Spirax S4 G', 'gear_oil', '75W-90', 'API GL-4', TRUE),
('Shell', 'Glycoshell Organic', 'coolant', NULL, 'ASTM D3306 / VW TL 774-D', FALSE),

-- Mobil
('Mobil', 'Mobil 1 ESP Formula', 'engine_oil', '5W-30', 'ACEA C2/C3 / VW 504.00-507.00', TRUE),
('Mobil', 'Mobil 1 FS X2', 'engine_oil', '5W-50', 'API SN / ACEA A3/B4', TRUE),
('Mobil', 'Mobil Super 3000 X1', 'engine_oil', '5W-40', 'ACEA A3/B4 / API SN', TRUE),
('Mobil', 'Mobil Super 2000 X1', 'engine_oil', '10W-40', 'API SN / ACEA A3/B3', TRUE),
('Mobil', 'Mobilube HD', 'gear_oil', '80W-90', 'API GL-5', FALSE),
('Mobil', 'ATF 3309', 'atf', NULL, 'Toyota Type T-IV / Aisin Warner', FALSE),

-- Castrol
('Castrol', 'EDGE 5W-30', 'engine_oil', '5W-30', 'ACEA C3 / VW 504.00-507.00', TRUE),
('Castrol', 'EDGE 5W-40', 'engine_oil', '5W-40', 'ACEA A3/B4 / API SN', TRUE),
('Castrol', 'Magnatec Stop-Start A5', 'engine_oil', '5W-30', 'ACEA A5/B5 / Ford WSS-M2C913-D', TRUE),
('Castrol', 'GTX Ultraclean', 'engine_oil', '10W-40', 'API SN / ACEA A3/B4', TRUE),
('Castrol', 'Transmax ATF Z', 'atf', NULL, 'Dexron VI', TRUE),
('Castrol', 'Syntrax Limited Slip', 'gear_oil', '75W-140', 'API GL-5', TRUE),

-- TotalEnergies
('TotalEnergies', 'Quartz INEO ECS 5W-30', 'engine_oil', '5W-30', 'ACEA C2 / PSA B71 2290', TRUE),
('TotalEnergies', 'Quartz 9000 NFC 5W-40', 'engine_oil', '5W-40', 'ACEA A3/B4 / API SN', TRUE),
('TotalEnergies', 'Quartz 7000 10W-40', 'engine_oil', '10W-40', 'API SN / ACEA A3/B4', TRUE),
('TotalEnergies', 'Transmission Gear 8 75W-80', 'gear_oil', '75W-80', 'API GL-4+', TRUE),

-- Refrigerantes
('Prestone', 'Refrigerante Extended Life', 'coolant', NULL, 'All makes / ASTM D3306', FALSE),
('Shell', 'Glycoshell Organic G30', 'coolant', NULL, 'ASTM D3306 / VW TL 774-G', FALSE),
('TotalEnergies', 'Coolelf Auto Supra -37°C', 'coolant', NULL, 'ASTM D3306 / BS 6580', FALSE),

-- Líquido de frenos
('Wagner', 'Lockheed DOT 4', 'brake_fluid', NULL, 'FMVSS 116 DOT 4', FALSE),
('Castrol', 'React Performance DOT 4', 'brake_fluid', NULL, 'FMVSS 116 DOT 4 / ISO 4925', FALSE),
('TotalEnergies', 'HBF 4', 'brake_fluid', NULL, 'FMVSS 116 DOT 4 / ISO 4925', FALSE),
('Brembo', 'DOT 4 Racing', 'brake_fluid', NULL, 'FMVSS 116 DOT 4 Racing', TRUE),

-- Dirección hidráulica
('YPF', 'Elaion ATF D3 (dirección)', 'power_steering', NULL, 'Dexron III', FALSE),
('Pentosin', 'CHF 11S', 'power_steering', NULL, 'VW / BMW / MB Spec', TRUE),
('Febi Bilstein', 'Power Steering Fluid', 'power_steering', NULL, 'ZH-M', FALSE);
