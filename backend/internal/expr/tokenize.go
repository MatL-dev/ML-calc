package expr

import (
	"fmt"
	"strings"
	"unicode"
)

type tokenKind int

const (
	tokEOF tokenKind = iota
	tokNumber
	tokPlus
	tokMinus
	tokStar
	tokSlash
	tokCaret
	tokLParen
	tokRParen
	tokPercent
	tokSqrt
)

type token struct {
	kind  tokenKind
	value float64
	text  string
}

func tokenize(input string) ([]token, error) {
	var tokens []token
	i := 0
	runes := []rune(input)

	for i < len(runes) {
		ch := runes[i]
		if unicode.IsSpace(ch) {
			i++
			continue
		}

		switch ch {
		case '+':
			tokens = append(tokens, token{kind: tokPlus, text: "+"})
			i++
		case '-':
			tokens = append(tokens, token{kind: tokMinus, text: "-"})
			i++
		case '*':
			tokens = append(tokens, token{kind: tokStar, text: "*"})
			i++
		case '/':
			tokens = append(tokens, token{kind: tokSlash, text: "/"})
			i++
		case '^':
			tokens = append(tokens, token{kind: tokCaret, text: "^"})
			i++
		case '(':
			tokens = append(tokens, token{kind: tokLParen, text: "("})
			i++
		case ')':
			tokens = append(tokens, token{kind: tokRParen, text: ")"})
			i++
		case '%':
			tokens = append(tokens, token{kind: tokPercent, text: "%"})
			i++
		default:
			if unicode.IsDigit(ch) || ch == '.' {
				start := i
				dotSeen := ch == '.'
				i++
				for i < len(runes) {
					c := runes[i]
					if unicode.IsDigit(c) {
						i++
						continue
					}
					if c == '.' && !dotSeen {
						dotSeen = true
						i++
						continue
					}
					break
				}
				raw := string(runes[start:i])
				if raw == "." {
					return nil, fmt.Errorf("%w: %q", ErrInvalidToken, raw)
				}
				var num float64
				if _, err := fmt.Sscanf(raw, "%f", &num); err != nil {
					return nil, fmt.Errorf("%w: %q", ErrInvalidToken, raw)
				}
				tokens = append(tokens, token{kind: tokNumber, value: num, text: raw})
				continue
			}

			if unicode.IsLetter(ch) {
				start := i
				i++
				for i < len(runes) && unicode.IsLetter(runes[i]) {
					i++
				}
				word := strings.ToLower(string(runes[start:i]))
				if word == "sqrt" {
					tokens = append(tokens, token{kind: tokSqrt, text: "sqrt"})
					continue
				}
				return nil, fmt.Errorf("%w: %q", ErrInvalidToken, word)
			}

			return nil, fmt.Errorf("%w: %q", ErrInvalidToken, string(ch))
		}
	}

	tokens = append(tokens, token{kind: tokEOF, text: ""})
	return tokens, nil
}
