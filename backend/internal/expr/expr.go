package expr

import (
	"math"
	"strings"
)

// Evaluate parses and evaluates an arithmetic expression.
func Evaluate(expression string) (float64, error) {
	trimmed := strings.TrimSpace(expression)
	if trimmed == "" {
		return 0, ErrEmptyExpression
	}

	tokens, err := tokenize(trimmed)
	if err != nil {
		return 0, err
	}

	p := &parser{tokens: tokens}
	result, err := p.parseExpression()
	if err != nil {
		return 0, err
	}

	if p.peek().kind != tokEOF {
		tok := p.peek()
		if tok.kind == tokRParen {
			return 0, ErrMismatchedParen
		}
		return 0, ErrInvalidExpression
	}

	if math.IsNaN(result) || math.IsInf(result, 0) {
		return 0, ErrNonFiniteResult
	}

	return result, nil
}
