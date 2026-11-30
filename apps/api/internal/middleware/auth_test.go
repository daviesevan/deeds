package middleware

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"testing"
)

func sign(token, secret string) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(token))
	return token + "." + base64.StdEncoding.EncodeToString(mac.Sum(nil))
}

func TestVerifySessionCookie(t *testing.T) {
	const secret = "test-secret-at-least-32-characters-long"
	valid := sign("abc123", secret)

	tests := []struct {
		name   string
		value  string
		secret string
		ok     bool
	}{
		{"valid", valid, secret, true},
		{"tampered token", "abc124" + valid[len("abc123"):], secret, false},
		{"tampered signature", valid[:len(valid)-2] + "A=", secret, false},
		{"wrong secret", valid, "another-secret-at-least-32-characters", false},
		{"empty secret", valid, "", false},
		{"no signature", "abc123", secret, false},
		{"empty", "", secret, false},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			token, ok := VerifySessionCookie(tt.value, tt.secret)
			if ok != tt.ok {
				t.Fatalf("ok = %v, want %v", ok, tt.ok)
			}
			if ok && token != "abc123" {
				t.Fatalf("token = %q, want abc123", token)
			}
		})
	}
}
