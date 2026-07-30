package calc

import "math"

// Calculate dispatches a calculator operation.
// Binary ops use a and b. Sqrt is unary and ignores b.
func Calculate(operation string, a, b float64) (float64, error) {
	switch operation {
	case OpAdd:
		return a + b, nil
	case OpSubtract:
		return a - b, nil
	case OpMultiply:
		return a * b, nil
	case OpDivide:
		if b == 0 {
			return 0, ErrDivisionByZero
		}
		return a / b, nil
	case OpPow:
		return math.Pow(a, b), nil
	case OpSqrt:
		if a < 0 {
			return 0, ErrNegativeSqrt
		}
		return math.Sqrt(a), nil
	case OpPercent:
		return a * b / 100, nil
	default:
		return 0, ErrUnknownOperation
	}
}
