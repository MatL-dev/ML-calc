package httpapi

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/ml-calc/ML-calc/backend/internal/expr"
)

type EvaluateRequest struct {
	Expression string `json:"expression"`
}

type EvaluateSuccess struct {
	Result     float64 `json:"result"`
	Expression string  `json:"expression"`
}

func EvaluateHandler(w http.ResponseWriter, r *http.Request) {
	var req EvaluateRequest
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return
	}

	expression := strings.TrimSpace(req.Expression)
	if expression == "" {
		writeError(w, http.StatusBadRequest, "expression is required")
		return
	}

	result, err := expr.Evaluate(expression)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, EvaluateSuccess{
		Result:     result,
		Expression: expression,
	})
}
