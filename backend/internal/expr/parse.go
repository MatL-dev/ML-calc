package expr

import (
	"fmt"
	"math"
)

type parser struct {
	tokens []token
	pos    int
}

func (p *parser) peek() token {
	if p.pos >= len(p.tokens) {
		return token{kind: tokEOF}
	}
	return p.tokens[p.pos]
}

func (p *parser) next() token {
	tok := p.peek()
	if tok.kind != tokEOF {
		p.pos++
	}
	return tok
}

func (p *parser) expect(kind tokenKind) error {
	tok := p.next()
	if tok.kind != kind {
		if tok.kind == tokEOF {
			return ErrUnexpectedEnd
		}
		if kind == tokRParen {
			return ErrMismatchedParen
		}
		return fmt.Errorf("%w: got %q", ErrUnexpectedToken, tok.text)
	}
	return nil
}

func (p *parser) parseExpression() (float64, error) {
	left, err := p.parseTerm()
	if err != nil {
		return 0, err
	}
	for {
		switch p.peek().kind {
		case tokPlus:
			p.next()
			right, err := p.parseTerm()
			if err != nil {
				return 0, err
			}
			left += right
		case tokMinus:
			p.next()
			right, err := p.parseTerm()
			if err != nil {
				return 0, err
			}
			left -= right
		default:
			return left, nil
		}
	}
}

func (p *parser) parseTerm() (float64, error) {
	left, err := p.parsePower()
	if err != nil {
		return 0, err
	}
	for {
		switch p.peek().kind {
		case tokStar:
			p.next()
			right, err := p.parsePower()
			if err != nil {
				return 0, err
			}
			left *= right
		case tokSlash:
			p.next()
			right, err := p.parsePower()
			if err != nil {
				return 0, err
			}
			if right == 0 {
				return 0, ErrDivisionByZero
			}
			left /= right
		default:
			return left, nil
		}
	}
}

func (p *parser) parsePower() (float64, error) {
	base, err := p.parseUnary()
	if err != nil {
		return 0, err
	}
	if p.peek().kind == tokCaret {
		p.next()
		exp, err := p.parsePower() // right-associative
		if err != nil {
			return 0, err
		}
		return math.Pow(base, exp), nil
	}
	return base, nil
}

func (p *parser) parseUnary() (float64, error) {
	if p.peek().kind == tokMinus {
		p.next()
		v, err := p.parseUnary()
		if err != nil {
			return 0, err
		}
		return -v, nil
	}
	if p.peek().kind == tokPlus {
		p.next()
		return p.parseUnary()
	}
	return p.parsePrimary()
}

func (p *parser) parsePrimary() (float64, error) {
	tok := p.peek()
	switch tok.kind {
	case tokNumber:
		p.next()
		value := tok.value
		if p.peek().kind == tokPercent {
			p.next()
			value /= 100
		}
		return value, nil
	case tokSqrt:
		p.next()
		if err := p.expect(tokLParen); err != nil {
			return 0, err
		}
		inner, err := p.parseExpression()
		if err != nil {
			return 0, err
		}
		if err := p.expect(tokRParen); err != nil {
			return 0, err
		}
		if inner < 0 {
			return 0, ErrNegativeSqrt
		}
		value := math.Sqrt(inner)
		if p.peek().kind == tokPercent {
			p.next()
			value /= 100
		}
		return value, nil
	case tokLParen:
		p.next()
		inner, err := p.parseExpression()
		if err != nil {
			return 0, err
		}
		if err := p.expect(tokRParen); err != nil {
			return 0, err
		}
		if p.peek().kind == tokPercent {
			p.next()
			inner /= 100
		}
		return inner, nil
	case tokEOF:
		return 0, ErrUnexpectedEnd
	default:
		if tok.kind == tokRParen {
			return 0, ErrMismatchedParen
		}
		return 0, fmt.Errorf("%w: %q", ErrUnexpectedToken, tok.text)
	}
}
