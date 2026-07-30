package calc

import "errors"

var (
	ErrDivisionByZero    = errors.New("division by zero")
	ErrNegativeSqrt      = errors.New("square root of negative number")
	ErrUnknownOperation  = errors.New("unknown operation")
)
