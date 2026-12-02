FROM golang:1.26-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/api .

FROM alpine:3.22
RUN addgroup -S app && adduser -S -G app app \
    && mkdir /data && chown app:app /data
COPY --from=build /out/api /usr/local/bin/api
USER app
WORKDIR /data
EXPOSE 8000
CMD ["api", "serve"]
