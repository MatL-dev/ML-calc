# Dev image: bind-mounted source + go run
FROM golang:1.22 AS dev
WORKDIR /app
EXPOSE 8081
CMD ["go", "run", "./cmd/server"]

# Compile static binary
FROM golang:1.22 AS build
WORKDIR /src
COPY go.mod ./
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/server ./cmd/server

# Minimal runtime
FROM alpine:3.20 AS prod
RUN apk add --no-cache ca-certificates wget
WORKDIR /
COPY --from=build /out/server /server
ENV PORT=8081
EXPOSE 8081
USER nobody
ENTRYPOINT ["/server"]
