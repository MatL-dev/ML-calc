package expr

import "errors"

var (
	ErrEmptyExpression      = errors.New("expression is required")
	ErrInvalidToken         = errors.New("invalid token")
	ErrUnexpectedToken      = errors.New("unexpected token")
	ErrUnexpectedEnd        = errors.New("unexpected end of expression")
	ErrMismatchedParen      = errors.New("mismatched parentheses")
	ErrDivisionByZero       = errors.New("division by zero")
	ErrNegativeSqrt         = errors.New("square root of negative number")
	ErrNonFiniteResult      = errors.New("result is not a finite number")
	ErrInvalidExpression    = errors.New("invalid expression")
)
