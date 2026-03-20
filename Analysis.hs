module Analysis where

import Parser (SectorData(..))

data SectorResult = SectorResult
  { resultSector      :: String
  , resultActivity    :: String
  , totalEmission     :: Double
  , emissionIntensity :: Double
  , shareOfTotal      :: Double
  , category          :: String
  } deriving (Show, Eq)

data RankedSector = RankedSector
  { rank         :: Int
  , rankedSector :: String
  , emission     :: Double
  , intensity    :: Double
  } deriving (Show, Eq)

-- Emission (Mt CO2e) = Quantity * EmissionFactor / 1000
calcEmission :: SectorData -> Double
calcEmission sd = (quantity sd * emissionFactor sd) / 1000.0

-- Intensity = Emission / Output
calcIntensity :: Double -> SectorData -> Double
calcIntensity em sd = em / output sd

classifyIntensity :: Double -> String
classifyIntensity intensity
  | intensity < 1.0 = "Low"
  | intensity < 2.0 = "Medium"
  | otherwise       = "High"

analyseSector :: Double -> SectorData -> SectorResult
analyseSector total sd =
  let em  = roundTo3 (calcEmission sd)
      i   = roundTo6 (calcIntensity em sd)
      pct = roundTo2 ((em / total) * 100)
      cat = classifyIntensity i
  in SectorResult
       { resultSector      = sectorName sd
       , resultActivity    = activityType sd
       , totalEmission     = em
       , emissionIntensity = i
       , shareOfTotal      = pct
       , category          = cat
       }

analyseSectors :: [SectorData] -> [SectorResult]
analyseSectors sds =
  let total = sum (map calcEmission sds)
  in map (analyseSector total) sds

rankSectors :: [SectorResult] -> [RankedSector]
rankSectors results =
  zipWith toRanked [1..] (sortByEmission results)
  where
    toRanked i r = RankedSector
      { rank         = i
      , rankedSector = resultSector r
      , emission     = totalEmission r
      , intensity    = emissionIntensity r
      }

sortByEmission :: [SectorResult] -> [SectorResult]
sortByEmission [] = []
sortByEmission (x:xs) =
  sortByEmission larger ++ [x] ++ sortByEmission smaller
  where
    larger  = filter (\a -> totalEmission a >  totalEmission x) xs
    smaller = filter (\a -> totalEmission a <= totalEmission x) xs

roundTo3 :: Double -> Double
roundTo3 x = fromIntegral (round (x * 1000) :: Int) / 1000.0

roundTo6 :: Double -> Double
roundTo6 x = fromIntegral (round (x * 1000000) :: Int) / 1000000.0

roundTo2 :: Double -> Double
roundTo2 x = fromIntegral (round (x * 100) :: Int) / 100.0