{-# LANGUAGE OverloadedStrings #-}

module Main where

import Web.Scotty
import Data.Aeson (Value, object, (.=))
import Network.Wai.Middleware.RequestLogger (logStdoutDev)
import Network.Wai.Middleware.Cors (simpleCors)

import Parser   (SectorData(..), parseCSV)
import Analysis

csvFilePath :: FilePath
csvFilePath = "data/sector_data.csv"

sectorDataToJSON :: SectorData -> Value
sectorDataToJSON sd = object
  [ "sector"          .= sectorName     sd
  , "activity"        .= activityType   sd
  , "quantity"        .= quantity       sd
  , "emission_factor" .= emissionFactor sd
  , "output"          .= output         sd
  ]

resultToJSON :: SectorResult -> Value
resultToJSON r = object
  [ "sector"      .= resultSector      r
  , "activity"    .= resultActivity    r
  , "emission"    .= totalEmission     r
  , "intensity"   .= emissionIntensity r
  , "share_pct"   .= shareOfTotal      r
  , "category"    .= category          r
  ]

rankedToJSON :: RankedSector -> Value
rankedToJSON r = object
  [ "rank"      .= rank         r
  , "sector"    .= rankedSector r
  , "emission"  .= emission     r
  , "intensity" .= intensity    r
  ]

main :: IO ()
main = do
  contents <- readFile csvFilePath
  let sectors  = parseCSV contents
      results  = analyseSectors sectors
      rankings = rankSectors results

  putStrLn "Sectoral Carbon Footprint API on http://localhost:3000"

  scotty 3000 $ do
    middleware simpleCors
    middleware logStdoutDev

    get "/sectors" $
      json (map sectorDataToJSON sectors)

    get "/analyze" $
      json (map resultToJSON results)

    get "/ranking" $
      json (map rankedToJSON rankings)