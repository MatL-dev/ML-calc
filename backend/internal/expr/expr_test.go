package expr

import (
	"errors"
	"math"
	"testing"
)

func TestEvaluateHappyPaths(t *testing.T) {
	tests := []struct {
		name string
		expr string
		want float64
	}{
		{"add mul precedence", "2+3*4", 14},
		{"parens", "(2+3)*4", 20},
		{"power", "2^8", 256},
		{"power right assoc", "2^3^2", 512},
		{"unary minus", "2*-3", -6},
		{"nested unary", "-(1+2)", -3},
		{"sqrt", "sqrt(16)", 4},
		{"percent", "200*50%", 100},
		{"whitespace", " 1 + 2 ", 3},
		{"decimal", "0.5*4", 2},
		{"complex", "(2+3)*4^2", 80},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Evaluate(tt.expr)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if math.Abs(got-tt.want) > 1e-9 {
				t.Fatalf("got %v, want %v", got, tt.want)
			}
		})
	}
}

func TestEvaluateErrors(t *testing.T) {
	tests := []struct {
		name string
		expr string
		want error
	}{
		{"empty", "", ErrEmptyExpression},
		{"div zero", "1/0", ErrDivisionByZero},
		{"neg sqrt", "sqrt(-1)", ErrNegativeSqrt},
		{"mismatch open", "(((1+2)", ErrUnexpectedEnd},
		{"mismatch close", "1+2)", ErrMismatchedParen},
		{"invalid token", "2&3", ErrInvalidToken},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := Evaluate(tt.expr)
			if err == nil {
				t.Fatal("expected error")
			}
			if !errors.Is(err, tt.want) {
				t.Fatalf("got %v, want %v", err, tt.want)
			}
		})
	}
}
