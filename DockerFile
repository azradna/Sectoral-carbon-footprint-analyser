FROM haskell:9.6

WORKDIR /app

COPY climate.cabal .
RUN cabal update && cabal build --only-dependencies

COPY . .
RUN cabal build

EXPOSE 3000

CMD cabal run
