package calc

import (
	"errors"
	"math"
	"testing"
)

func TestCalculateHappyPaths(t *testing.T) {
	tests := []struct {
		name string
		op   string
		a, b float64
		want float64
	}{
		{"add", OpAdd, 2, 3, 5},
		{"subtract", OpSubtract, 5, 3, 2},
		{"multiply", OpMultiply, 4, 2.5, 10},
		{"divide", OpDivide, 9, 3, 3},
		{"pow", OpPow, 2, 3, 8},
		{"sqrt", OpSqrt, 9, 0, 3},
		{"percent", OpPercent, 200, 10, 20},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Calculate(tt.op, tt.a, tt.b)
			if err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if got != tt.want {
				t.Fatalf("got %v, want %v", got, tt.want)
			}
		})
	}
}

func TestCalculateDomainErrors(t *testing.T) {
	t.Run("division by zero", func(t *testing.T) {
		_, err := Calculate(OpDivide, 1, 0)
		if !errors.Is(err, ErrDivisionByZero) {
			t.Fatalf("got %v, want %v", err, ErrDivisionByZero)
		}
	})

	t.Run("negative sqrt", func(t *testing.T) {
		_, err := Calculate(OpSqrt, -1, 0)
		if !errors.Is(err, ErrNegativeSqrt) {
			t.Fatalf("got %v, want %v", err, ErrNegativeSqrt)
		}
	})

	t.Run("unknown operation", func(t *testing.T) {
		_, err := Calculate("noop", 1, 2)
		if !errors.Is(err, ErrUnknownOperation) {
			t.Fatalf("got %v, want %v", err, ErrUnknownOperation)
		}
	})
}

func TestCalculateSqrtIgnoresB(t *testing.T) {
	got, err := Calculate(OpSqrt, 16, 99)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if got != 4 {
		t.Fatalf("got %v, want 4", got)
	}
	if math.IsNaN(got) {
		t.Fatal("result should not be NaN")
	}
}
