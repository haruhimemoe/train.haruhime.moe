/**
 * @file src/constants/enslow.ts
 * @desc The enslow score DB (sv2db, MySQL): every multiplayer score a player set, read-only.
 *       Its server's TLS certificate is MySQL's auto-generated one, so train pins that CA
 *       instead of trusting the system store (the hostname check is off: the cert names no host).
 * @author David @dvhsh (https://dvh.sh)
 * @created Sat Dec 19, 2026
 * @modified Sat Dec 19, 2026
 */

/** Scores one step reads. */
export const ENSLOW_PAGE = 500;

/** Most scores one read takes from the DB. */
export const ENSLOW_MAX_SCORES = 5_000;

/** The DB server's CA (MySQL_Server_9.4.0_Auto_Generated_CA_Certificate, valid to Sep 2035). */
export const ENSLOW_CA = `-----BEGIN CERTIFICATE-----
MIIDBDCCAeygAwIBAgIBATANBgkqhkiG9w0BAQsFADA7MTkwNwYDVQQDDDBNeVNR
TF9TZXJ2ZXJfOS40LjBfQXV0b19HZW5lcmF0ZWRfQ0FfQ2VydGlmaWNhdGUwHhcN
MjUwOTE4MTg1MTMxWhcNMzUwOTE2MTg1MTMxWjA7MTkwNwYDVQQDDDBNeVNRTF9T
ZXJ2ZXJfOS40LjBfQXV0b19HZW5lcmF0ZWRfQ0FfQ2VydGlmaWNhdGUwggEiMA0G
CSqGSIb3DQEBAQUAA4IBDwAwggEKAoIBAQDYevsnv1TvMsgMeXMb2fEHfcivCiQZ
3wPAG4qWLZB3c0lPGUJDSPXfRa5vHT/4yxWDCxEniTmL/IXqIP35TQH8Cy4MXidW
GExBSdBjJ7pjcw4OmHaPhmw3sWwF5zO6M2ImfLiFb0V/JK/9D1ooPKn8Rh5QRB0m
fn9/ZZr7DsxtvC923TCqaXRlz5YjBoTpq4nqtvwlrzvPjFadwK0TFYxnfjSM3eaM
bIPQuDjUkXU1UHobfiF8/RIx+b5fQsG+BN6y0WGAXq5pdOu7l/He/93k+LStoOyX
ng2hHSea72vhZUINef0L/9/7rMbT+8Af1NG4T6EeOXd5jKVkl77fDHFlAgMBAAGj
EzARMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAGId8KOcZFdr
zuTcORgrq/HRP//HgaZuJkOlKxl1Sg9cautGMemFlZhBc1oFagxNnO+6TXCEVQKL
Cq32fW9TgMj+6jn6bEZAhHfu7OAW3bu7pk/MJC0Z0C2kUqoEsw9GpAxq8tkNboYU
cy9UGpKKUkwmMZHDDyEUmgqYicoVDuBKl0kOruDgUnS5rVq0rl6sQyTqMTv11ttT
IiSlKEvqdZRInYbVnKN7lsfgRBeasCGma7NE6zKPhH0fD5Dyc1ZuZJS1/OL5SzD7
PrfYuY4uVdnCyYTUOg7hjeJ32E18tZsA5eNWPxGCZxkc4ddcnz+dZcJ00At4dl4y
nhcPJRUNd3Q=
-----END CERTIFICATE-----
`;
