# ---------- dev ----------
FROM golang:1.25-alpine AS dev

WORKDIR /app

RUN apk add --no-cache sqlite

# Drop air's build/module caches so they do not get baked into the image.
RUN go install github.com/air-verse/air@v1.61.7 \
    && go clean -cache -modcache

COPY go.mod go.sum ./
RUN go mod download

COPY . .

EXPOSE 8080

CMD ["air"]

# ---------- build ----------
FROM golang:1.25-alpine AS build

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/server .

# ---------- prod ----------
FROM alpine:3.22 AS prod

RUN apk add --no-cache ca-certificates \
    && addgroup -S app \
    && adduser -S -G app app \
    && mkdir -p /data \
    && chown app:app /data

COPY --from=build /out/server /usr/local/bin/server

USER app

EXPOSE 8080

CMD ["server"]
