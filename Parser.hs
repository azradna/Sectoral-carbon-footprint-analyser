module Parser where

import Data.Maybe (mapMaybe)

data SectorData = SectorData
  { sectorName     :: String
  , activityType   :: String
  , quantity       :: Double   -- Mt of activity
  , emissionFactor :: Double   -- kg CO2e per unit
  , output         :: Double   -- Mt of output/activity scale
  } deriving (Show, Eq)

parseCSV :: String -> [SectorData]
parseCSV contents =
  case lines contents of
    []       -> []
    (_:rows) -> mapMaybe parseRow rows

parseRow :: String -> Maybe SectorData
parseRow row =
  case splitOn ',' row of
    [s, a, q, ef, o] ->
      case (safeRead q, safeRead ef, safeRead o) of
        (Just q', Just ef', Just o') ->
          Just SectorData
            { sectorName     = trim s
            , activityType   = trim a
            , quantity       = q'
            , emissionFactor = ef'
            , output         = o'
            }
        _ -> Nothing
    _ -> Nothing

splitOn :: Char -> String -> [String]
splitOn _ "" = [""]
splitOn delim str = foldr f [""] str
  where
    f c (x:xs)
      | c == delim = "" : x : xs
      | otherwise  = (c : x) : xs
    f _ [] = []

trim :: String -> String
trim = reverse . dropWhile (== ' ') . reverse . dropWhile (== ' ')

safeRead :: Read a => String -> Maybe a
safeRead s =
  case reads (trim s) of
    [(x, "")] -> Just x
    _         -> Nothing