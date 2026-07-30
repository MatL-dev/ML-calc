package httpapi

import (
	"encoding/json"
	"net/http"

	"github.com/ml-calc/ML-calc/backend/internal/calc"
)

type CalculateRequest struct {
	Operation string   `json:"operation"`
	A         *float64 `json:"a"`
	B         *float64 `json:"b"`
}

type CalculateSuccess struct {
	Result float64 `json:"result"`
}

type ErrorResponse struct {
	Error string `json:"error"`
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, ErrorResponse{Error: message})
}

func CalculateHandler(w http.ResponseWriter, r *http.Request) {
	var req CalculateRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}

	if req.Operation == "" {
		writeError(w, http.StatusBadRequest, "operation is required")
		return
	}
	if req.A == nil {
		writeError(w, http.StatusBadRequest, "a is required")
		return
	}

	var b float64
	if req.Operation != calc.OpSqrt {
		if req.B == nil {
			writeError(w, http.StatusBadRequest, "b is required")
			return
		}
		b = *req.B
	} else if req.B != nil {
		b = *req.B
	}

	result, err := calc.Calculate(req.Operation, *req.A, b)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, CalculateSuccess{Result: result})
}
