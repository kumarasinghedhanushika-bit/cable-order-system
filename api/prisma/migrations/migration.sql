-- Product validation constraints
ALTER TABLE "Product"
ADD CONSTRAINT "Product_pricePerMetre_positive"
CHECK ("pricePerMetre" > 0);

ALTER TABLE "Product"
ADD CONSTRAINT "Product_minCutLength_positive"
CHECK ("minCutLength" > 0);

ALTER TABLE "Product"
ADD CONSTRAINT "Product_crossSection_positive"
CHECK ("crossSection" > 0);

-- Drum validation constraints
ALTER TABLE "Drum"
ADD CONSTRAINT "Drum_originalMetres_positive"
CHECK ("originalMetres" > 0);

ALTER TABLE "Drum"
ADD CONSTRAINT "Drum_remainingMetres_valid"
CHECK (
  "remainingMetres" >= 0
  AND "remainingMetres" <= "originalMetres"
);

-- Order line validation constraints
ALTER TABLE "OrderLine"
ADD CONSTRAINT "OrderLine_lengthMetres_positive"
CHECK ("lengthMetres" > 0);

ALTER TABLE "OrderLine"
ADD CONSTRAINT "OrderLine_pricePerMetre_positive"
CHECK ("pricePerMetre" > 0);

ALTER TABLE "OrderLine"
ADD CONSTRAINT "OrderLine_lineTotal_valid"
CHECK ("lineTotal" = "lengthMetres" * "pricePerMetre");

-- Allocation validation constraints
ALTER TABLE "Allocation"
ADD CONSTRAINT "Allocation_cutMetres_positive"
CHECK ("cutMetres" > 0);

ALTER TABLE "Allocation"
ADD CONSTRAINT "Allocation_leftoverMetres_nonnegative"
CHECK ("leftoverMetres" >= 0);

-- Scrap validation constraint
ALTER TABLE "ScrapRecord"
ADD CONSTRAINT "ScrapRecord_scrapMetres_positive"
CHECK ("scrapMetres" > 0);