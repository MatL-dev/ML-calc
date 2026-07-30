package httpapi

import "net/http"

func NewRouter() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", HealthHandler)
	mux.HandleFunc("POST /api/v1/calculate", CalculateHandler)
	mux.HandleFunc("POST /api/v1/evaluate", EvaluateHandler)
	return withCORS(mux)
}
