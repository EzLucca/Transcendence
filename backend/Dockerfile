FROM golang:1.26-alpine

WORKDIR /app

RUN export PATH="$PATH:$(go env GOPATH)/bin"
RUN go install github.com/air-verse/air@v1.61.7
RUN apk add sqlite

COPY go.mod go.sum ./
RUN go mod download 2>/dev/null || true

COPY . .

EXPOSE 8080

CMD ["air"]
